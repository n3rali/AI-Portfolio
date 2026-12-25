import type { AnalysisPayload, ReportPayload } from "./schemas";
import type { Locale } from "@/lib/i18n/locale";

export type RepoEvidence = {
  name: string;
  description: string;
  language: string;
  languages: string[];
  commits: { message: string; date: string; files: string[] }[];
  pullRequests: { title: string; state: string }[];
  readme?: string;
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
}
