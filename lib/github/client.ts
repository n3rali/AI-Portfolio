import type { RepoEvidence } from "@/lib/ai/provider";

const API = "https://api.github.com";

export type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  private: boolean;
  default_branch: string;
  stargazers_count: number;
  updated_at: string;
};

export type GitHubCommit = {
  sha: string;
  commit: { message: string; author: { date: string; name: string } };
  author: { login: string } | null;
};

export class GitHubRateLimitError extends Error {
  constructor(public resetAt: number) {
    super("GitHub rate limit reached");
  }
}

async function ghFetch<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    next: { revalidate: 0 },
  });

  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get("x-ratelimit-reset") ?? "0");
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining === "0" || res.status === 429) {
      throw new GitHubRateLimitError(reset * 1000 || Date.now() + 60_000);
    }
  }
  if (!res.ok) throw new Error(`GitHub API error ${res.status}`);
  return (await res.json()) as T;
}

export async function listRepositories(token: string): Promise<GitHubRepo[]> {
  return ghFetch<GitHubRepo[]>(
    "/user/repos?affiliation=owner,collaborator&per_page=100&sort=updated",
    token,
  );
}

/** Incremental sync: only commits newer than `since` (last successful cursor). */
export async function listCommits(
  token: string,
  fullName: string,
  since?: string,
): Promise<GitHubCommit[]> {
  const query = new URLSearchParams({ per_page: "100" });
  if (since) query.set("since", since);
  return ghFetch<GitHubCommit[]>(
    `/repos/${fullName}/commits?${query.toString()}`,
    token,
  );
}

export async function getReadme(token: string, fullName: string): Promise<string> {
  try {
    const res = await fetch(`${API}/repos/${fullName}/readme`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw",
      },
    });
    if (!res.ok) return "";
    // Truncate: never feed whole documents to the model.
    return (await res.text()).slice(0, 4000);
  } catch {
    return "";
  }
}

/** Collects metadata only — commit messages, file names, README. No source code. */
export async function collectEvidence(
  token: string,
  repo: GitHubRepo,
  since?: string,
): Promise<RepoEvidence> {
  const commits = await listCommits(token, repo.full_name, since);
  const readme = await getReadme(token, repo.full_name);
  return {
    name: repo.name,
    description: repo.description ?? "",
    language: repo.language ?? "Unknown",
    languages: repo.language ? [repo.language] : [],
    commits: commits.map((c) => ({
      message: c.commit.message.split("\n")[0].slice(0, 200),
      date: c.commit.author.date,
      files: [],
    })),
    pullRequests: [],
    readme,
  };
}
