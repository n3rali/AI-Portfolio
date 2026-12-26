"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured, createClient } from "@/lib/supabase/server";
import { DEMO_COOKIE } from "@/lib/demo/cookie";
import { GITHUB_OAUTH_SCOPES } from "@/lib/github/account";
import { safeInternalPath } from "@/lib/auth/safe-redirect";

async function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured && process.env.NODE_ENV === "production") return configured;

  const store = await headers();
  const host = store.get("x-forwarded-host") ?? store.get("host");
  if (host) {
    const local = host.startsWith("localhost") || host.startsWith("127.");
    const proto = store.get("x-forwarded-proto") ?? (local ? "http" : "https");
    return `${proto}://${host}`;
  }
  return configured ?? "http://localhost:3000";
}

/**
 * Returns the Supabase GitHub authorize URL (or an error code). The client
 * navigates to it, so OAuth goes straight from the browser to Supabase.
 */
export async function getGithubOAuthUrl(
  nextPath = "/dashboard",
): Promise<{ url?: string; error?: "oauth_unavailable" | "oauth" }> {
  if (!isSupabaseConfigured()) return { error: "oauth_unavailable" };

  const safeNext = safeInternalPath(nextPath);
  const supabase = await createClient();
  const redirectTo = `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(safeNext)}`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      scopes: GITHUB_OAUTH_SCOPES,
    },
  });

  if (error || !data.url) return { error: "oauth" };
  return { url: data.url };
}

/** Signs the current user out and returns to the login page. */
export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const store = await cookies();
  store.set(DEMO_COOKIE, "", { path: "/", maxAge: 0 });
  redirect("/login");
}
