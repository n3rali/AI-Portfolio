import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GitHubRateLimitError,
  listCommits,
  listRepositories,
} from "@/lib/github/client";

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json" },
    ...init,
  });
}

function commit(index: number) {
  return {
    sha: `sha-${index}`,
    commit: {
      message: `commit ${index}`,
      author: { date: "2026-12-20T10:00:00Z", name: "Octo" },
    },
    author: { login: "octo" },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GitHub client", () => {
  it("paginates repositories until a short page", async () => {
    const page1 = Array.from({ length: 100 }, (_, i) => ({ id: i, name: `r${i}` }));
    const page2 = [{ id: 100, name: "r100" }];
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      return url.includes("page=2") ? jsonResponse(page2) : jsonResponse(page1);
    });
    vi.stubGlobal("fetch", fetchMock);

    const repos = await listRepositories("token");
    expect(repos).toHaveLength(101);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0][0])).toContain("page=1");
    expect(String(fetchMock.mock.calls[1][0])).toContain("page=2");
  });

  it("passes the incremental cursor and deduplicates commits", async () => {
    const firstPage = Array.from({ length: 100 }, (_, i) => commit(i));
    // A second page repeats the newest commit and adds one new commit.
    const secondPage = [commit(99), commit(100)];
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      return url.includes("page=2")
        ? jsonResponse(secondPage)
        : jsonResponse(firstPage);
    });
    vi.stubGlobal("fetch", fetchMock);

    const commits = await listCommits(
      "token",
      "octo/devfolio",
      "2026-12-01T00:00:00Z",
    );
    expect(commits).toHaveLength(101);
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      "since=2026-12-01T00%3A00%3A00Z",
    );
    expect(new Set(commits.map((c) => c.sha)).size).toBe(101);
  });

  it("raises a rate-limit error when GitHub reports exhausted quota", async () => {
    const fetchMock = vi.fn(async () =>
      new Response("{}", {
        status: 403,
        headers: {
          "x-ratelimit-remaining": "0",
          "x-ratelimit-reset": "1790000000",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(listRepositories("token")).rejects.toBeInstanceOf(
      GitHubRateLimitError,
    );
  });

  it("treats an empty repository response as zero commits", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ message: "Git Repository is empty." }), {
        status: 409,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(listCommits("token", "octo/empty")).resolves.toEqual([]);
  });
});
