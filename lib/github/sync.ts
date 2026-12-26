import "server-only";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getGithubAccount } from "./account";
import {
  GitHubRateLimitError,
  getCommitDetail,
  listCommits,
  listLanguages,
  listPullRequests,
  listRepositories,
} from "./client";

export type SyncResult =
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
      error: "github_not_connected" | "rate_limited" | "github_error";
      message?: string;
    };

const FILE_DETAIL_LIMIT = 15;

/**
 * Fetches the repository list, then incrementally syncs commits and pull
 * requests for every tracked repository. Only metadata is stored.
 */
export async function syncGithubForUser(user: User): Promise<SyncResult> {
  let account;
  try {
    account = await getGithubAccount(user.id);
  } catch (error) {
    return {
      ok: false,
      error: "github_error",
      message: error instanceof Error ? error.message : undefined,
    };
  }
  if (!account) return { ok: false, error: "github_not_connected" };

  const supabase = await createClient();
  const startedAt = new Date().toISOString();

  try {
    const repos = await listRepositories(account.token);

    if (repos.length > 0) {
      const rows = repos.map((repo) => ({
        user_id: user.id,
        github_id: String(repo.id),
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        language: repo.language,
        html_url: repo.html_url,
        is_private: repo.private,
        default_branch: repo.default_branch,
        stargazers: repo.stargazers_count,
        updated_at: repo.updated_at,
      }));
      const { error } = await supabase
        .from("repositories")
        .upsert(rows, { onConflict: "user_id,github_id" });
      if (error) throw new Error(`Repository sync failed: ${error.message}`);
    }

    const { data: trackedRows, error: trackedError } = await supabase
      .from("repositories")
      .select("id, full_name")
      .eq("user_id", user.id)
      .eq("tracked", true);
    if (trackedError) {
      throw new Error(`Could not load tracked repositories: ${trackedError.message}`);
    }
    const tracked = (trackedRows ?? []) as { id: string; full_name: string }[];

    let commitsSynced = 0;
    let pullRequestsSynced = 0;
    let failedRepositories = 0;

    for (const repo of tracked) {
      const repoStartedAt = new Date().toISOString();
      let repoCommits = 0;
      let repoPullRequests = 0;

      try {
        // Languages power the repo cards and AI evidence.
        try {
          const languages = await listLanguages(account.token, repo.full_name);
          await supabase
            .from("repositories")
            .update({ languages })
            .eq("id", repo.id)
            .eq("user_id", user.id);
        } catch (error) {
          if (error instanceof GitHubRateLimitError) throw error;
          // Language detection is optional; never fail the whole sync for it.
        }

        const { data: lastCommit } = await supabase
          .from("commits")
          .select("committed_at")
          .eq("repository_id", repo.id)
          .eq("user_id", user.id)
          .order("committed_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        const since =
          (lastCommit as { committed_at?: string } | null)?.committed_at ?? undefined;

        const commits = await listCommits(account.token, repo.full_name, since);
        const commitRows = [];
        for (let i = 0; i < commits.length; i++) {
          const commit = commits[i];
          let files: string[] = [];
          if (i < FILE_DETAIL_LIMIT) {
            try {
              const detail = await getCommitDetail(
                account.token,
                repo.full_name,
                commit.sha,
              );
              files = (detail.files ?? []).map((f) => f.filename).slice(0, 50);
            } catch (error) {
              if (error instanceof GitHubRateLimitError) throw error;
            }
          }
          commitRows.push({
            repository_id: repo.id,
            user_id: user.id,
            sha: commit.sha,
            message: commit.commit.message.split("\n")[0].slice(0, 500),
            author_login: commit.author?.login ?? commit.commit.author.name,
            committed_at: commit.commit.author.date,
            changed_files: files,
          });
        }
        if (commitRows.length > 0) {
          const { error } = await supabase
            .from("commits")
            .upsert(commitRows, { onConflict: "repository_id,sha" });
          if (error) throw new Error(`Commit sync failed: ${error.message}`);
        }
        repoCommits = commitRows.length;

        const pullRequests = await listPullRequests(account.token, repo.full_name);
        const pullRequestRows = pullRequests.map((pr) => ({
          repository_id: repo.id,
          user_id: user.id,
          number: pr.number,
          title: pr.title.slice(0, 500),
          body: pr.body ? pr.body.slice(0, 5000) : null,
          state: pr.merged_at ? "merged" : pr.state,
          merged_at: pr.merged_at,
          created_at: pr.created_at,
          url: pr.html_url,
        }));
        if (pullRequestRows.length > 0) {
          const { error } = await supabase
            .from("pull_requests")
            .upsert(pullRequestRows, { onConflict: "repository_id,number" });
          if (error) throw new Error(`Pull request sync failed: ${error.message}`);
        }
        repoPullRequests = pullRequestRows.length;

        await supabase.from("sync_history").insert({
          user_id: user.id,
          repository_id: repo.id,
          started_at: repoStartedAt,
          finished_at: new Date().toISOString(),
          status: "ok",
          items_synced: repoCommits + repoPullRequests,
          cursor: since ?? null,
        });
      } catch (error) {
        if (error instanceof GitHubRateLimitError) throw error;
        failedRepositories++;
        await supabase.from("sync_history").insert({
          user_id: user.id,
          repository_id: repo.id,
          started_at: repoStartedAt,
          finished_at: new Date().toISOString(),
          status: "error",
          items_synced: repoCommits + repoPullRequests,
          cursor: null,
        });
        commitsSynced += repoCommits;
        pullRequestsSynced += repoPullRequests;
        continue;
      }

      commitsSynced += repoCommits;
      pullRequestsSynced += repoPullRequests;
    }

    return {
      ok: true,
      repositories: repos.length,
      trackedRepositories: tracked.length,
      commits: commitsSynced,
      pullRequests: pullRequestsSynced,
      failedRepositories,
    };
  } catch (error) {
    await supabase.from("sync_history").insert({
      user_id: user.id,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: "error",
      items_synced: 0,
      cursor: null,
    });
    if (error instanceof GitHubRateLimitError) {
      return { ok: false, error: "rate_limited" };
    }
    return {
      ok: false,
      error: "github_error",
      message: error instanceof Error ? error.message : undefined,
    };
  }
}
