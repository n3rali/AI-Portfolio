"use server";

import { revalidatePath } from "next/cache";
import { isDemoMode } from "@/lib/demo/store";
import { getSessionUser } from "@/lib/supabase/server";
import { syncGithubForUser } from "@/lib/github/sync";

export type SyncGithubResult =
  | {
      ok: true;
      repositories: number;
      trackedRepositories: number;
      commits: number;
      pullRequests: number;
      failedRepositories: number;
    }
  | {
      ok: false;
      error:
        | "demo"
        | "unauthorized"
        | "github_not_connected"
        | "rate_limited"
        | "github_error";
    };

/** Syncs repo metadata plus commits/PRs for tracked repos (real accounts only). */
export async function syncGithub(): Promise<SyncGithubResult> {
  if (await isDemoMode()) return { ok: false, error: "demo" };

  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const result = await syncGithubForUser(user);
  if (result.ok) {
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/projects");
    revalidatePath("/dashboard/activity");
    revalidatePath("/settings");
  }
  return result.ok
    ? {
        ok: true,
        repositories: result.repositories,
        trackedRepositories: result.trackedRepositories,
        commits: result.commits,
        pullRequests: result.pullRequests,
        failedRepositories: result.failedRepositories,
      }
    : { ok: false, error: result.error };
}
