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

export type GitHubCommitDetail = GitHubCommit & {
  files?: { filename: string; status?: string }[];
};

export type GitHubPullRequest = {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
  merged_at: string | null;
  created_at: string;
  updated_at: string;
  html_url: string;
};

export type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
};

export class GitHubRateLimitError extends Error {
  constructor(public resetAt: number) {
    super("GitHub rate limit reached");
  }
}

export class GitHubApiError extends Error {
  constructor(
    public status: number,
    message = `GitHub API error ${status}`,
  ) {
    super(message);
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
    signal: AbortSignal.timeout(20_000),
  });

  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get("x-ratelimit-reset") ?? "0");
    const remaining = res.headers.get("x-ratelimit-remaining");
    const retryAfter = Number(res.headers.get("retry-after") ?? "0");
    if (remaining === "0" || res.status === 429 || retryAfter > 0) {
      const resetAt =
        retryAfter > 0
          ? Date.now() + retryAfter * 1000
          : reset * 1000 || Date.now() + 60_000;
      throw new GitHubRateLimitError(resetAt);
    }
  }
  if (!res.ok) throw new GitHubApiError(res.status);
  return (await res.json()) as T;
}

export async function listRepositories(token: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  // Cap the initial import at 10 pages (1,000 repositories) to bound sync cost.
  for (let page = 1; page <= 10; page++) {
    const batch = await ghFetch<GitHubRepo[]>(
      `/user/repos?affiliation=owner,collaborator&per_page=100&sort=updated&page=${page}`,
      token,
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

/** Incremental sync: only commits newer than `since` (last successful cursor). */
export async function listCommits(
  token: string,
  fullName: string,
  since?: string,
): Promise<GitHubCommit[]> {
  const commits: GitHubCommit[] = [];
  const seen = new Set<string>();
  // Incremental syncs normally fetch one page; a first sync imports the most
  // recent 1,000 commits per tracked repository.
  for (let page = 1; page <= 10; page++) {
    const query = new URLSearchParams({ per_page: "100", page: String(page) });
    if (since) query.set("since", since);
    let batch: GitHubCommit[];
    try {
      batch = await ghFetch<GitHubCommit[]>(
        `/repos/${fullName}/commits?${query.toString()}`,
        token,
      );
    } catch (error) {
      // GitHub returns 409 for a repository with no commits yet.
      if (error instanceof GitHubApiError && error.status === 409) break;
      throw error;
    }
    for (const commit of batch) {
      if (seen.has(commit.sha)) continue;
      seen.add(commit.sha);
      commits.push(commit);
    }
    if (batch.length < 100) break;
  }
  return commits;
}

export async function getCommitDetail(
  token: string,
  fullName: string,
  sha: string,
): Promise<GitHubCommitDetail> {
  return ghFetch<GitHubCommitDetail>(
    `/repos/${fullName}/commits/${sha}`,
    token,
  );
}

export async function listPullRequests(
  token: string,
  fullName: string,
): Promise<GitHubPullRequest[]> {
  const pulls: GitHubPullRequest[] = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await ghFetch<GitHubPullRequest[]>(
      `/repos/${fullName}/pulls?state=all&sort=updated&direction=desc&per_page=100&page=${page}`,
      token,
    );
    pulls.push(...batch);
    if (batch.length < 100) break;
  }
  return pulls;
}

export async function listLanguages(
  token: string,
  fullName: string,
): Promise<Record<string, number>> {
  return ghFetch<Record<string, number>>(
    `/repos/${fullName}/languages`,
    token,
  );
}

export async function getGithubUser(token: string): Promise<GitHubUser> {
  return ghFetch<GitHubUser>("/user", token);
}

export async function getReadme(token: string, fullName: string): Promise<string> {
  try {
    const res = await fetch(`${API}/repos/${fullName}/readme`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw",
      },
      signal: AbortSignal.timeout(20_000),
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
