"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  getStateForUser,
  isDemoMode,
  resetStateForUser,
  saveDemoState,
} from "@/lib/demo/store";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { signOut } from "./auth";

const profileSchema = z.object({
  fullName: z.string().max(200),
  username: z.string().max(64),
  headline: z.string().max(500),
  avatarUrl: z
    .string()
    .max(2000)
    .refine((v) => v === "" || /^https?:\/\//i.test(v)),
  publicVisible: z.boolean(),
  notifications: z.boolean(),
});

export async function saveProfile(input: {
  fullName: string;
  username: string;
  headline: string;
  avatarUrl: string;
  publicVisible: boolean;
  notifications: boolean;
}) {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_input" };
  const data = parsed.data;

  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };

    const supabase = await createClient();
    const { data: previous } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .maybeSingle();

    const username =
      data.username.toLowerCase().replace(/[^a-z0-9-_]/g, "").slice(0, 32) ||
      `user-${user.id.slice(0, 8)}`;

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        username,
        full_name: data.fullName.slice(0, 80),
        headline: data.headline.slice(0, 120),
        avatar_url: data.avatarUrl.slice(0, 500),
        public_visibility: data.publicVisible,
      },
      { onConflict: "id" },
    );
    if (profileError) {
      return {
        ok: false,
        error: profileError.code === "23505" ? "username_taken" : "save_failed",
      };
    }

    const { error: settingsError } = await supabase
      .from("user_settings")
      .upsert(
        { user_id: user.id, notifications: data.notifications },
        { onConflict: "user_id" },
      );
    if (settingsError) return { ok: false, error: "save_failed" };

    const previousUsername = (previous as { username?: string } | null)?.username;
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    revalidatePath("/", "layout");
    if (previousUsername) revalidatePath(`/u/${previousUsername}`);
    revalidatePath(`/u/${username}`);
    return { ok: true };
  }

  const state = await getStateForUser();
  state.profile.fullName = data.fullName.slice(0, 80) || state.profile.fullName;
  state.profile.username =
    data.username.toLowerCase().replace(/[^a-z0-9-_]/g, "").slice(0, 32) ||
    state.profile.username;
  state.profile.headline = data.headline.slice(0, 120);
  state.profile.avatarUrl = data.avatarUrl.slice(0, 500);
  state.profile.publicVisible = data.publicVisible;
  state.profile.notifications = data.notifications;
  await saveDemoState(state);

  revalidatePath("/settings");
  revalidatePath(`/u/${state.profile.username}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteDemoAccount() {
  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const supabase = await createClient();

    // Delete app data; the Supabase login itself stays. RLS limits every
    // delete to the current user.
    await supabase.from("user_activity").delete().eq("user_id", user.id);
    await supabase.from("achievements").delete().eq("user_id", user.id);
    await supabase.from("ai_analyses").delete().eq("user_id", user.id);
    await supabase.from("weekly_reports").delete().eq("user_id", user.id);
    await supabase.from("portfolio_projects").delete().eq("user_id", user.id);
    await supabase.from("resume_documents").delete().eq("user_id", user.id);
    await supabase.from("sync_history").delete().eq("user_id", user.id);
    await supabase.from("commits").delete().eq("user_id", user.id);
    await supabase.from("pull_requests").delete().eq("user_id", user.id);
    await supabase.from("repositories").delete().eq("user_id", user.id);
    await supabase.from("github_accounts").delete().eq("user_id", user.id);
    await supabase.from("user_settings").delete().eq("user_id", user.id);
    await supabase.from("profiles").delete().eq("id", user.id);

    revalidatePath("/", "layout");
    await signOut();
    return { ok: true };
  }

  await resetStateForUser();
  revalidatePath("/", "layout");
  return { ok: true };
}
