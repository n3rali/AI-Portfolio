import { afterEach, describe, expect, it, vi } from "vitest";
import {
  mapAnalysis,
  mapProfile,
  mapReport,
  mapRepository,
} from "@/lib/data/mappers";
import { decryptToken, encryptToken } from "@/lib/github/token";
import { isDemoCookieValue, newDemoSessionId } from "@/lib/demo/cookie";

describe("Supabase row mappers", () => {
  it("maps repository metadata into the UI shape", () => {
    const repo = mapRepository({
      id: "r1",
      name: "taskflow",
      full_name: "octocat/taskflow",
      description: "Task manager",
      language: "TypeScript",
      languages: { TypeScript: 80, CSS: 20 },
      html_url: "https://github.com/octocat/taskflow",
      is_private: false,
      tracked: true,
      stargazers: 12,
    });
    expect(repo.description.en).toBe("Task manager");
    expect(repo.description.kk).toBe("Task manager");
    expect(repo.languages.TypeScript).toBe(80);
    expect(repo.stars).toBe(12);
    expect(repo.tracked).toBe(true);
  });

  it("maps a report with stored activity fields", () => {
    const report = mapReport({
      id: "rep-1",
      week_start: "2026-12-21",
      language: "en",
      payload: {
        provider: "ai",
        active: true,
        activity: 4,
        repos: ["taskflow"],
        summary: "Shipped auth.",
        importantCommits: ["Add JWT authentication"],
        completedFeatures: ["Auth"],
        fixedIssues: [],
        newTech: ["JWT"],
        achievements: ["Secured API"],
        motivation: "Keep going.",
      },
    });
    expect(report.active).toBe(true);
    expect(report.activity).toBe(4);
    expect(report.provider).toBe("ai");
    expect(report.locale).toBe("en");
    expect(report.repos).toEqual(["taskflow"]);
  });

  it("maps analysis payload and provider", () => {
    const analysis = mapAnalysis({
      repository_id: "r1",
      language: "kk",
      provider: "demo",
      payload: {
        summary: "Summary",
        objectives: ["o"],
        technologies: ["TypeScript"],
        features: ["f"],
        contributions: ["c"],
        milestones: ["m"],
        achievements: ["a"],
        resumeBullets: ["b"],
        skills: ["TypeScript"],
      },
    });
    expect(analysis.repoId).toBe("r1");
    expect(analysis.locale).toBe("kk");
    expect(analysis.skills).toEqual(["TypeScript"]);
    expect(analysis.provider).toBe("demo");
  });

  it("falls back to auth metadata when no profile row exists", () => {
    const profile = mapProfile(
      null,
      { username: "Octo_Cat!", fullName: null, avatarUrl: null },
      null,
      true,
    );
    expect(profile.username).toBe("octo_cat");
    expect(profile.fullName).toBe("Developer");
    expect(profile.githubConnected).toBe(true);
    expect(profile.publicVisible).toBe(false);
    expect(profile.notifications).toBe(true);
  });
});

describe("GitHub token encryption", () => {
  const original = process.env.TOKEN_ENCRYPTION_KEY;
  afterEach(() => {
    vi.unstubAllEnvs();
    if (original === undefined) delete process.env.TOKEN_ENCRYPTION_KEY;
    else process.env.TOKEN_ENCRYPTION_KEY = original;
  });

  it("round-trips through AES-256-GCM when a key is configured", () => {
    process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
    const encrypted = encryptToken("ghp_secret-token");
    expect(encrypted.startsWith("enc:v1:")).toBe(true);
    expect(encrypted).not.toContain("ghp_secret-token");
    expect(decryptToken(encrypted)).toBe("ghp_secret-token");
  });

  it("keeps legacy plaintext readable", () => {
    expect(decryptToken("ghp_plain")).toBe("ghp_plain");
  });

  it("refuses to store a token in production without a key", () => {
    delete process.env.TOKEN_ENCRYPTION_KEY;
    vi.stubEnv("NODE_ENV", "production");
    expect(() => encryptToken("ghp_secret")).toThrow(
      /TOKEN_ENCRYPTION_KEY is required/,
    );
  });
});

describe("demo session cookie", () => {
  it("only accepts a per-visitor session id", () => {
    expect(isDemoCookieValue(newDemoSessionId())).toBe(true);
    expect(isDemoCookieValue("1")).toBe(false);
    expect(isDemoCookieValue(undefined)).toBe(false);
    expect(isDemoCookieValue("true")).toBe(false);
  });
});
