import { describe, expect, it } from "vitest";
import { demoProvider } from "@/lib/ai/demo";
import { createDemoState } from "@/lib/demo/dataset";
import { buildResumeEvidence } from "@/lib/resume/evidence";
import { normalizeResume, resumeSchema } from "@/lib/resume/model";
import { resumeDateRange, resumeToText } from "@/lib/resume/text";

describe("resume model", () => {
  it("normalizes the old flat resume shape", () => {
    const resume = normalizeResume(
      {
        locale: "en",
        targetRole: "Frontend Developer",
        summary: "Summary",
        experience: ["Built a task manager", "Fixed synchronization"],
        bullets: ["Improved charts"],
        skills: ["TypeScript"],
      },
      "en",
    );
    expect(resume.projects).toHaveLength(1);
    expect(resume.projects[0].bullets).toEqual([
      "Built a task manager",
      "Fixed synchronization",
      "Improved charts",
    ]);
    expect(resume.skills).toEqual(["TypeScript"]);
  });

  it("accepts the structured demo resume", () => {
    expect(resumeSchema.safeParse(createDemoState().resume).success).toBe(true);
  });
});

describe("resume evidence and generation", () => {
  it("builds grounded evidence from the demo portfolio", () => {
    const evidence = buildResumeEvidence(createDemoState(), "en");
    expect(evidence.length).toBeGreaterThan(0);
    expect(evidence.some((project) => project.name === "TaskFlow")).toBe(true);
    expect(new Set(evidence.flatMap((project) => project.technologies)).size).toBeGreaterThan(3);
  });

  it("uses the demo provider to create project content", async () => {
    const state = createDemoState();
    const output = await demoProvider.generateResume({
      locale: "en",
      targetRole: "Full-stack Developer",
      profile: {
        name: state.profile.fullName,
        headline: state.profile.headline,
        bio: state.profile.bio,
      },
      education: state.resume.education,
      experience: state.resume.experience,
      projects: state.resume.projects,
      skills: state.resume.skills,
      evidenceProjects: buildResumeEvidence(state, "en"),
    });
    expect(output.projects[0].name).toBe("TaskFlow");
    expect(output.projects.length).toBeGreaterThan(0);
    expect(
      output.projects.every((project) =>
        project.bullets.every((bullet) => !bullet.endsWith("..")),
      ),
    ).toBe(true);
    expect(output.summary.toLowerCase()).toContain("full-stack");
  });

  it("renders a plain-text copy with section headings", () => {
    const text = resumeToText(createDemoState().resume, {
      summary: "Summary",
      education: "Education",
      experience: "Experience",
      projects: "Projects",
      skills: "Skills",
    });
    expect(text).toContain("SUMMARY");
    expect(text).toContain("EDUCATION");
    expect(text).toContain("EXPERIENCE");
    expect(text).toContain("PROJECTS");
    expect(text).toContain("taskflow");
  });

  it("formats month dates and collapses a single-month range", () => {
    expect(resumeDateRange("2026-12", "2026-12", "en")).toBe("Dec 2026");
    expect(resumeDateRange("2025-01", "2025-06", "en")).toBe(
      "Jan 2025 – Jun 2025",
    );
    expect(resumeDateRange("2024", "Present", "en")).toBe("2024 – Present");
  });
});
