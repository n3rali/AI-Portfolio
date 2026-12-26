import type { AiProvider, RepoEvidence } from "./provider";
import type { AnalysisPayload, ReportPayload } from "./schemas";
import type { Locale } from "@/lib/i18n/locale";

/**
 * Deterministic, evidence-only provider. It derives every line from the given
 * repository metadata — no invention, no network. Used when no API key is set.
 */
export const demoProvider: AiProvider = {
  name: "demo",

  async analyzeRepository(evidence: RepoEvidence, locale: Locale): Promise<AnalysisPayload> {
    void locale;
    const features: string[] = [];
    const contributions: string[] = [];
    const objectives: string[] = [];

    for (const c of evidence.commits) {
      const msg = c.message.trim();
      if (/^(add|create|build|implement)/i.test(msg)) {
        features.push(msg);
        contributions.push(msg);
      } else if (/^(fix|resolve)/i.test(msg)) {
        contributions.push(msg);
      } else if (/^(improve|refactor)/i.test(msg)) {
        contributions.push(msg);
      }
    }

    if (evidence.description) {
      objectives.push(evidence.description);
    }

    const technologies = Array.from(
      new Set([evidence.language, ...evidence.languages]),
    ).filter(Boolean);

    const merged = [...new Set([...features, ...contributions])];
    const bullets = merged.slice(0, 3).map((m) => `${capitalize(m)}.`);
    const achievements = merged.slice(0, 2).map((m) => `${capitalize(m)}.`);

    return {
      summary: evidence.description
        ? `${evidence.description} Built with ${technologies.slice(0, 3).join(", ")}.`
        : `A ${evidence.language} project.`,
      objectives: objectives.length ? objectives : ["Project purpose not stated in repository metadata."],
      technologies,
      features: features.length ? features : merged.slice(0, 3),
      contributions: contributions.length ? contributions : merged.slice(0, 3),
      milestones: merged.slice(0, 3),
      achievements: achievements.length ? achievements : bullets,
      resumeBullets: bullets,
      skills: technologies.slice(0, 6),
    };
  },

  async generateWeeklyReport(input): Promise<ReportPayload> {
    const { commits, repos } = input;
    if (commits.length === 0) {
      return {
        summary: "No development activity was recorded this week. Rest and study breaks are part of the process.",
        importantCommits: [],
        completedFeatures: [],
        fixedIssues: [],
        newTech: [],
        achievements: [],
        motivation: "Take the break — your progress is waiting when you return.",
      };
    }

    const features = commits
      .map((c) => c.message)
      .filter((m) => /^(add|create|build|implement)/i.test(m));
    const fixes = commits
      .map((c) => c.message)
      .filter((m) => /^(fix|resolve)/i.test(m));

    return {
      summary: `This week you worked on ${repos.length} project${repos.length === 1 ? "" : "s"} across ${commits.length} commits.`,
      importantCommits: commits.slice(0, 5).map((c) => c.message),
      completedFeatures: features,
      fixedIssues: fixes,
      newTech: [],
      achievements: commits.slice(0, 3).map((c) => `${capitalize(c.message)}.`),
      motivation: "Your progress is documented — you can now focus on the next milestone.",
    };
  },

  async generateResume(input) {
    const projects = input.evidenceProjects.slice(0, 6).map((project) => ({
      name: project.name,
      technologies: [...new Set(project.technologies)].filter(Boolean).slice(0, 8),
      startDate: project.startDate ?? "",
      endDate: project.endDate ?? "",
      bullets: [...new Set(project.bullets)]
        .filter(Boolean)
        .map((bullet) => {
          const cleaned = bullet.trim().replace(/\.+$/, "");
          return cleaned ? `${capitalize(cleaned)}.` : "";
        })
        .filter(Boolean)
        .slice(0, 4),
    }));

    const technologies = [
      ...new Set([
        ...projects.flatMap((p) => p.technologies),
        ...input.skills,
      ]),
    ].filter(Boolean);
    const skills = technologies.slice(0, 12);
    const techText = projects
      .flatMap((p) => p.technologies)
      .slice(0, 5)
      .join(", ");

    const summary =
      input.locale === "kk"
        ? `${input.targetRole ? `${input.targetRole} бағытына бағытталған` : "Бағдарламалық жасақтама"} әзірлеушісі.${techText ? ` Тәжірибеде қолданылған технологиялар: ${techText}.` : ""}`
        : input.locale === "ru"
          ? `${input.targetRole ? `Разработчик, ориентированный на роль «${input.targetRole}»` : "Разработчик программного обеспечения"}.${techText ? ` Используемые технологии: ${techText}.` : ""}`
          : `${input.targetRole ? `Developer targeting ${input.targetRole} roles` : "Software developer"}.${techText ? ` Hands-on experience with ${techText}.` : ""}`;

    return { summary, projects, skills };
  },
};

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
