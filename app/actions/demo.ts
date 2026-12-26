"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getStateForUser, isDemoMode, saveDemoState } from "@/lib/demo/store";
import { DEMO_COOKIE, isDemoCookieValue, newDemoSessionId } from "@/lib/demo/cookie";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/auth/safe-redirect";

/** Opt into the clearly labeled demo dataset and open the dashboard. */
export async function enterDemoMode(formData?: FormData) {
  const store = await cookies();
  const current = store.get(DEMO_COOKIE)?.value;
  store.set(DEMO_COOKIE, isDemoCookieValue(current) ? current : newDemoSessionId(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(safeInternalPath(formData?.get("next")?.toString()));
}

/** Leave the demo dataset and return to the real account (or to login). */
export async function exitDemoMode() {
  const store = await cookies();
  store.set(DEMO_COOKIE, "", { path: "/", maxAge: 0 });
  redirect("/login");
}

export async function toggleTracked(repoId: string) {
  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const supabase = await createClient();
    const { data: repo, error: readError } = await supabase
      .from("repositories")
      .select("tracked")
      .eq("id", repoId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (readError || !repo) return { ok: false, error: "not_found" };
    const { error } = await supabase
      .from("repositories")
      .update({ tracked: !(repo as { tracked: boolean }).tracked })
      .eq("id", repoId)
      .eq("user_id", user.id);
    if (error) return { ok: false, error: "update_failed" };
    revalidatePath("/dashboard/projects");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/insights");
    return { ok: true };
  }

  const state = await getStateForUser();
  const repo = state.repositories.find((r) => r.id === repoId);
  if (!repo) return { ok: false, error: "not_found" };
  repo.tracked = !repo.tracked;
  await saveDemoState(state);
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/insights");
  return { ok: true };
}
