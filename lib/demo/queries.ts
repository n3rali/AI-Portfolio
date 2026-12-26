import { DEMO_NOW } from "./dataset";
import type { DemoAnalysis, DemoState } from "./types";

export function weeklyActivity(
  commits: { date: string }[],
  now = DEMO_NOW,
) {
  // Last 7 days including now, oldest first.
  const days: { label: string; date: string; count: number }[] = [];
  const end = new Date(now);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - i);
    days.push({
      label: d.toUTCString().slice(0, 3),
      date: d.toISOString().slice(0, 10),
      count: 0,
    });
  }
  for (const c of commits) {
    const key = c.date.slice(0, 10);
    const day = days.find((x) => x.date === key);
    if (day) day.count++;
  }
  return days;
}

export function monthlyActivity(commits: { date: string }[], now = DEMO_NOW) {
  // Last 6 buckets of 7 days.
  const buckets: { label: string; count: number }[] = [];
  const end = new Date(now);
  for (let w = 5; w >= 0; w--) {
    const bucketEnd = new Date(end);
    bucketEnd.setUTCDate(end.getUTCDate() - w * 7);
    const bucketStart = new Date(bucketEnd);
    bucketStart.setUTCDate(bucketEnd.getUTCDate() - 6);
    const count = commits.filter((c) => {
      const d = new Date(c.date);
      return d >= bucketStart && d <= bucketEnd;
    }).length;
    buckets.push({ label: `W${6 - w}`, count });
  }
  return buckets;
}

export function contributionByRepo(state: DemoState) {
  return state.repositories.map((r) => ({
    name: r.name,
    language: r.language,
    value: state.commits.filter((c) => c.repoId === r.id).length,
  }));
}

export function skillsFromState(state: DemoState) {
  const skills = new Set<string>();
  state.repositories.forEach((r) => skills.add(r.language));
  state.analyses.forEach((a) => a.skills.forEach((s) => skills.add(s)));
  return [...skills].slice(0, 8);
}

export function latestAchievements(state: DemoState) {
  if (state.reports[0]) return state.reports[0].achievements;
  return state.analyses[state.analyses.length - 1]?.achievements ?? [];
}

export function getAnalysis(state: DemoState, repoId: string): DemoAnalysis | undefined {
  return state.analyses.find((a) => a.repoId === repoId);
}
