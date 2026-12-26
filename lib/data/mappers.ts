import type { AnalysisPayload, ReportPayload } from "@/lib/ai/schemas";
import type {
  DemoAnalysis,
  DemoCommit,
  DemoPortfolioProject,
  DemoProfile,
  DemoPullRequest,
  DemoReport,
  DemoRepository,
  DemoResume,
  LocalizedText,
} from "@/lib/demo/types";
import { isLocale, type Locale } from "@/lib/i18n/locale";
import { normalizeResume, resumeSchema } from "@/lib/resume/model";

/** Database row shapes for the tables the app reads. Kept loose on purpose. */
export type ProfileRow = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  headline: string | null;
  bio: string | null;
  locale: string | null;
  public_visibility: boolean;
};

export type SettingsRow = { notifications: boolean | null };

export type RepositoryRow = {
  id: string;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  languages: Record<string, number> | null;
  html_url: string | null;
  is_private: boolean;
  tracked: boolean;
  stargazers: number | null;
};

export type CommitRow = {
  id: string;
  repository_id: string;
  message: string;
  author_login: string | null;
  committed_at: string;
  changed_files: string[] | null;
};

export type PullRequestRow = {
  id: string;
  repository_id: string;
  number: number;
  title: string;
  state: string;
  merged_at: string | null;
  created_at: string;
};

export type AnalysisRow = {
  repository_id: string;
  language: string;
  provider: string;
  payload: AnalysisPayload;
  created_at?: string;
};

export type ReportRow = {
  id: string;
  week_start: string;
  language: string;
  payload: ReportPayload & {
    active?: boolean;
    activity?: number;
    repos?: string[];
    provider?: string;
  };
};

export type PortfolioRow = {
  id: string;
  repository_id: string | null;
  title: string;
  description: string | null;
  goals: unknown;
  features: unknown;
  contribution: string | null;
  achievements: unknown;
  technologies: unknown;
  github_url: string | null;
  demo_url: string | null;
  is_public: boolean;
};

export type ResumeRow = {
  language: string;
  target_role: string | null;
  summary: string | null;
  experience: unknown;
  bullets: unknown;
  skills: unknown;
  payload?: unknown | null;
};

export type ProfileMeta = {
  username?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
};

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
}

function localeOf(value: string | null | undefined): Locale {
  return isLocale(value) ? value : "en";
}

function localized(value: string | null | undefined): LocalizedText {
  const text = value ?? "";
  return { kk: text, en: text, ru: text };
}

/** Builds the profile shown in the UI, falling back to auth metadata. */
export function mapProfile(
  row: ProfileRow | null,
  meta: ProfileMeta,
  settings: SettingsRow | null,
  githubConnected: boolean,
): DemoProfile {
  return {
    username:
      row?.username ??
      meta.username?.toLowerCase().replace(/[^a-z0-9-_]/g, "") ??
      "",
    fullName: row?.full_name || meta.fullName || "Developer",
    headline: row?.headline ?? "",
    avatarUrl: row?.avatar_url || meta.avatarUrl || "",
    publicVisible: row?.public_visibility ?? false,
    notifications: settings?.notifications ?? true,
    githubConnected,
    bio: row?.bio ?? "",
  };
}

export function mapRepository(row: RepositoryRow): DemoRepository {
  return {
    id: row.id,
    name: row.name,
    fullName: row.full_name,
    description: localized(row.description),
    language: row.language || "Unknown",
    languages: row.languages ?? {},
    htmlUrl: row.html_url ?? "",
    isPrivate: row.is_private,
    tracked: row.tracked,
    stars: row.stargazers ?? 0,
  };
}

export function mapCommit(row: CommitRow): DemoCommit {
  return {
    id: row.id,
    repoId: row.repository_id,
    message: row.message,
    author: row.author_login ?? "",
    date: row.committed_at,
    files: strings(row.changed_files),
  };
}

export function mapPullRequest(row: PullRequestRow): DemoPullRequest {
  const state =
    row.state === "merged" || row.state === "closed" ? row.state : "open";
  return {
    id: row.id,
    repoId: row.repository_id,
    number: row.number,
    title: row.title,
    state,
    date: row.merged_at ?? row.created_at,
  };
}

export function mapAnalysis(row: AnalysisRow): DemoAnalysis {
  return {
    repoId: row.repository_id,
    locale: localeOf(row.language),
    provider: row.provider === "ai" ? "ai" : "demo",
    summary: row.payload.summary ?? "",
    objectives: strings(row.payload.objectives),
    technologies: strings(row.payload.technologies),
    features: strings(row.payload.features),
    contributions: strings(row.payload.contributions),
    milestones: strings(row.payload.milestones),
    achievements: strings(row.payload.achievements),
    resumeBullets: strings(row.payload.resumeBullets),
    skills: strings(row.payload.skills),
  };
}

export function mapReport(row: ReportRow): DemoReport {
  const payload = row.payload ?? {};
  return {
    id: row.id,
    weekStart: row.week_start,
    locale: localeOf(row.language),
    active: Boolean(payload.active),
    activity: typeof payload.activity === "number" ? payload.activity : 0,
    repos: strings(payload.repos),
    importantCommits: strings(payload.importantCommits),
    completedFeatures: strings(payload.completedFeatures),
    fixedIssues: strings(payload.fixedIssues),
    newTech: strings(payload.newTech),
    summary: payload.summary ?? "",
    achievements: strings(payload.achievements),
    motivation: payload.motivation ?? "",
    provider: payload.provider === "ai" ? "ai" : "demo",
  };
}

export function mapPortfolio(row: PortfolioRow): DemoPortfolioProject {
  return {
    id: row.id,
    repoId: row.repository_id ?? "",
    title: row.title,
    description: row.description ?? "",
    goals: strings(row.goals),
    features: strings(row.features),
    contribution: row.contribution ?? "",
    achievements: strings(row.achievements),
    technologies: strings(row.technologies),
    githubUrl: row.github_url ?? "",
    demoUrl: row.demo_url ?? "",
    isPublic: row.is_public,
  };
}

export function mapResume(row: ResumeRow): DemoResume {
  const locale = localeOf(row.language);
  if (row.payload != null) {
    const structured = resumeSchema.safeParse(row.payload);
    if (structured.success) return structured.data;
  }
  return normalizeResume(
    {
      locale,
      targetRole: row.target_role ?? "",
      summary: row.summary ?? "",
      experience: row.experience,
      bullets: row.bullets,
      skills: row.skills,
    },
    locale,
  );
}
