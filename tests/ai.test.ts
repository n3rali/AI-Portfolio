import { describe, expect, it } from "vitest";
import { demoProvider } from "@/lib/ai/demo";
import { analysisSchema } from "@/lib/ai/schemas";

const evidence = {
  name: "taskflow",
  description: "A team task manager.",
  language: "TypeScript",
  languages: ["TypeScript", "PostgreSQL"],
  commits: [
    { message: "Add JWT authentication", date: "2026-01-01", files: ["auth.ts"] },
    { message: "Fix token validation", date: "2026-01-02", files: ["auth.ts"] },
  ],
  pullRequests: [{ title: "Auth", state: "merged" }],
};

describe("demo AI provider", () => {
  it("returns schema-valid analysis grounded in commits", async () => {
    const out = await demoProvider.analyzeRepository(evidence, "en");
    expect(analysisSchema.safeParse(out).success).toBe(true);
    expect(out.features.join(" ")).toContain("JWT authentication");
    expect(out.technologies).toContain("TypeScript");
  });

  it("never invents features when there are no commits", async () => {
    const out = await demoProvider.analyzeRepository(
      { ...evidence, commits: [] },
      "en",
    );
    expect(out.features).toEqual([]);
    expect(out.resumeBullets).toEqual([]);
  });

  it("marks a zero-activity week as a rest break", async () => {
    const out = await demoProvider.generateWeeklyReport({
      commits: [],
      repos: [],
      locale: "en",
    });
    expect(out.summary.toLowerCase()).toContain("rest");
    expect(out.achievements).toEqual([]);
  });
});
