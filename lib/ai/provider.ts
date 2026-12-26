import type {
  AnalysisPayload,
  ReportPayload,
  ResumeGenerationPayload,
} from "./schemas";
import type { Locale } from "@/lib/i18n/locale";
import type {
  ResumeEducationEntry,
  ResumeExperienceEntry,
  ResumeProjectEntry,
} from "@/lib/demo/types";

export type RepoEvidence = {
  name: string;
  description: string;
  language: string;
  languages: string[];
  commits: { message: string; date: string; files: string[] }[];
  pullRequests: { title: string; state: string }[];
  readme?: string;
};

export type ResumeEvidenceProject = {
  name: string;
  description: string;
  technologies: string[];
  bullets: string[];
  startDate?: string;
  endDate?: string;
  url?: string;
};

export type ResumeGenerationInput = {
  locale: Locale;
  targetRole: string;
  profile: {
    name: string;
    headline: string;
    bio: string;
  };
  education: ResumeEducationEntry[];
  experience: ResumeExperienceEntry[];
  projects: ResumeProjectEntry[];
  skills: string[];
  evidenceProjects: ResumeEvidenceProject[];
};

/**
 * Provider-agnostic AI service. Implementations must return structured data
 * grounded only in the supplied evidence; they must never invent facts.
 */
export interface AiProvider {
  readonly name: "demo" | "ai";
  analyzeRepository(
    evidence: RepoEvidence,
    locale: Locale,
  ): Promise<AnalysisPayload>;
  generateWeeklyReport(
    input: { commits: { message: string; repo: string; date: string }[]; repos: string[]; locale: Locale },
  ): Promise<ReportPayload>;
  generateResume(input: ResumeGenerationInput): Promise<ResumeGenerationPayload>;
}
