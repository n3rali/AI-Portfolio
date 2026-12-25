"use server";

import { redirect } from "next/navigation";
import { isSupabaseConfigured, createClient } from "@/lib/supabase/server";

function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/**
 * Returns the Supabase GitHub authorize URL (or an error code). The client
 * navigates to it, so OAuth goes straight from the browser to Supabase.
 */
export async function getGithubOAuthUrl(
  nextPath = "/dashboard",
): Promise<{ url?: string; error?: "oauth_unavailable" | "oauth" }> {
  if (!isSupabaseConfigured()) return { error: "oauth_unavailable" };

  const supabase = await createClient();
  const redirectTo = `${siteOrigin()}/auth/callback?next=${encodeURIComponent(nextPath)}`;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo, skipBrowserRedirect: true },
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
  redirect("/login");
}
