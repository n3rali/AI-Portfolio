import type { ResumeEvidenceProject } from "@/lib/ai/provider";
import type { DemoState } from "@/lib/demo/types";
import type { Locale } from "@/lib/i18n/locale";

function unique(values: string[], limit: number): string[] {
  return [...new Set(values.map((v) => v.trim()).filter(Boolean))].slice(0, limit);
}

function datesFor(state: DemoState, repoId: string) {
  const dates = state.commits
    .filter((commit) => commit.repoId === repoId)
    .map((commit) => commit.date)
    .sort();
  return {
    startDate: dates[0]?.slice(0, 7) ?? "",
    endDate: dates[dates.length - 1]?.slice(0, 7) ?? "",
  };
}

function technologiesFor(
  state: DemoState,
  repoId: string,
  extra: string[] = [],
): string[] {
  const repo = state.repositories.find((r) => r.id === repoId);
  const analysis = state.analyses.find((a) => a.repoId === repoId);
  return unique(
    [
      ...extra,
      ...(analysis?.technologies ?? []),
      ...(repo ? Object.keys(repo.languages) : []),
      ...(repo?.language ? [repo.language] : []),
    ],
    14,
  );
}

/** Turns the user's analyzed/portfolio/tracked projects into resume evidence. */
export function buildResumeEvidence(
  state: DemoState,
  locale: Locale,
): ResumeEvidenceProject[] {
  const evidence: ResumeEvidenceProject[] = [];
  const used = new Set<string>();

  for (const project of state.portfolio) {
    const analysis = state.analyses.find((a) => a.repoId === project.repoId);
    const repo = state.repositories.find((r) => r.id === project.repoId);
    const bullets = unique(
      [
        ...project.achievements,
        ...(analysis?.resumeBullets ?? []),
        ...(analysis?.achievements ?? []),
        ...(analysis?.features ?? []),
        ...(analysis?.contributions ?? []),
      ],
      8,
    );
    if (!project.title && bullets.length === 0) continue;
    evidence.push({
      name: project.title || repo?.name || "Project",
      description: project.description || analysis?.summary || "",
      technologies: technologiesFor(state, project.repoId, project.technologies),
      bullets,
      ...datesFor(state, project.repoId),
      url: project.githubUrl || repo?.htmlUrl,
    });
    used.add(project.repoId);
  }

  for (const analysis of state.analyses) {
    if (used.has(analysis.repoId)) continue;
    const repo = state.repositories.find((r) => r.id === analysis.repoId);
    evidence.push({
      name: repo?.name ?? "Project",
      description:
        analysis.summary ||
        (repo ? repo.description[locale] || repo.description.en : ""),
      technologies: technologiesFor(state, analysis.repoId),
      bullets: unique(
        [
          ...analysis.resumeBullets,
          ...analysis.achievements,
          ...analysis.features,
          ...analysis.contributions,
        ],
        8,
      ),
      ...datesFor(state, analysis.repoId),
      url: repo?.htmlUrl,
    });
    used.add(analysis.repoId);
  }

  // Tracked repositories without analyses still provide useful metadata and
  // recent commit messages as evidence.
  for (const repo of state.repositories) {
    if (!repo.tracked || used.has(repo.id)) continue;
    const commits = state.commits
      .filter((commit) => commit.repoId === repo.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4)
      .map((commit) => commit.message);
    evidence.push({
      name: repo.name,
      description: repo.description[locale] || repo.description.en,
      technologies: technologiesFor(state, repo.id),
      bullets: unique(commits, 4),
      ...datesFor(state, repo.id),
      url: repo.htmlUrl,
    });
  }

  return evidence.slice(0, 10);
}
