import "server-only";
import { createClient } from "@/lib/supabase/server";
import { decryptToken, encryptToken } from "./token";
import { getGithubUser } from "./client";

export const GITHUB_OAUTH_SCOPES = "read:user repo";

export async function saveGithubAccount(
  userId: string,
  providerToken: string,
): Promise<{ login: string } | null> {
  // GitHub login + numeric id come from the API, not from user-editable metadata.
  const githubUser = await getGithubUser(providerToken);
  const supabase = await createClient();
  const { error } = await supabase.from("github_accounts").upsert(
    {
      user_id: userId,
      github_user_id: String(githubUser.id),
      login: githubUser.login,
      token: encryptToken(providerToken),
      scopes: GITHUB_OAUTH_SCOPES,
      connected_at: new Date().toISOString(),
    },
    { onConflict: "user_id,github_user_id" },
  );
  if (error) throw new Error(`Could not store GitHub account: ${error.message}`);
  return { login: githubUser.login };
}

export async function getGithubAccount(userId: string): Promise<{
  login: string;
  token: string;
} | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("github_accounts")
    .select("login, token")
    .eq("user_id", userId)
    .order("connected_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Could not read GitHub account: ${error.message}`);
  if (!data) return null;
  return {
    login: (data as { login: string }).login,
    token: decryptToken((data as { token: string }).token),
  };
}
