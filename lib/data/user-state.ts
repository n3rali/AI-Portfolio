import "server-only";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { DemoState } from "@/lib/demo/types";
import { emptyResume } from "@/lib/resume/model";
import {
  mapAnalysis,
  mapCommit,
  mapPortfolio,
  mapProfile,
  mapPullRequest,
  mapReport,
  mapRepository,
  mapResume,
  type AnalysisRow,
  type CommitRow,
  type PortfolioRow,
  type ProfileRow,
  type PullRequestRow,
  type ReportRow,
  type RepositoryRow,
  type ResumeRow,
  type SettingsRow,
} from "./mappers";

type QueryError = { message: string } | null;

function assertOk(error: QueryError, label: string) {
  if (error) {
    throw new Error(`Failed to load ${label}: ${error.message}`);
  }
}

/**
 * Loads the authenticated user's persisted state. All queries are scoped by
 * user_id in addition to RLS as defense in depth.
 */
export async function loadUserState(user: User): Promise<DemoState> {
  const supabase = await createClient();
  const userId = user.id;

  const [
    profileRes,
    settingsRes,
    githubRes,
    reposRes,
    commitsRes,
    pullRequestsRes,
    analysesRes,
    reportsRes,
    portfolioRes,
    resumeRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("github_accounts")
      .select("login")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle(),
    supabase
      .from("repositories")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("commits")
      .select("*")
      .eq("user_id", userId)
      .order("committed_at", { ascending: false }),
    supabase
      .from("pull_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("ai_analyses")
      .select("repository_id, language, provider, payload, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("weekly_reports")
      .select("id, week_start, language, payload")
      .eq("user_id", userId)
      .order("week_start", { ascending: false }),
    supabase
      .from("portfolio_projects")
      .select("*")
      .eq("user_id", userId)
      .order("position", { ascending: true }),
    supabase
      .from("resume_documents")
      .select("language, target_role, summary, experience, bullets, skills, payload")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  assertOk(profileRes.error, "profile");
  assertOk(settingsRes.error, "settings");
  assertOk(githubRes.error, "GitHub account");
  assertOk(reposRes.error, "repositories");
  assertOk(commitsRes.error, "commits");
  assertOk(pullRequestsRes.error, "pull requests");
  assertOk(analysesRes.error, "analyses");
  assertOk(reportsRes.error, "reports");
  assertOk(portfolioRes.error, "portfolio");
  assertOk(resumeRes.error, "resume");

  const profile = (profileRes.data ?? null) as ProfileRow | null;
  const fallbackUsername = `user-${user.id.slice(0, 8)}`;
  const metadataUsername =
    (user.user_metadata?.user_name as string | undefined) ??
    (user.user_metadata?.preferred_username as string | undefined) ??
    user.email?.split("@")[0] ??
    null;
  const meta = {
    username: profile?.username ?? metadataUsername ?? fallbackUsername,
    fullName:
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      null,
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
  };

  // Keep only the newest analysis per repository.
  const analysesByRepo = new Map<string, ReturnType<typeof mapAnalysis>>();
  for (const row of (analysesRes.data ?? []) as AnalysisRow[]) {
    const mapped = mapAnalysis(row);
    if (!analysesByRepo.has(mapped.repoId)) analysesByRepo.set(mapped.repoId, mapped);
  }

  const resumeRow = (resumeRes.data ?? null) as ResumeRow | null;
  const mappedProfile = mapProfile(
    profile,
    meta,
    (settingsRes.data ?? null) as SettingsRow | null,
    Boolean(githubRes.data),
  );
  const resume = resumeRow
    ? mapResume(resumeRow)
    : emptyResume(
        profile?.locale === "kk" || profile?.locale === "ru"
          ? profile.locale
          : "en",
      );
  const githubLogin = (githubRes.data as { login?: string } | null)?.login;
  if (!resume.contact.name) resume.contact.name = mappedProfile.fullName;
  if (!resume.contact.email && user.email) resume.contact.email = user.email;
  if (!resume.contact.github && githubLogin) {
    resume.contact.github = `https://github.com/${githubLogin}`;
  }

  return {
    profile: mappedProfile,
    repositories: ((reposRes.data ?? []) as RepositoryRow[]).map(mapRepository),
    commits: ((commitsRes.data ?? []) as CommitRow[]).map(mapCommit),
    pullRequests: ((pullRequestsRes.data ?? []) as PullRequestRow[]).map(mapPullRequest),
    analyses: [...analysesByRepo.values()],
    reports: ((reportsRes.data ?? []) as ReportRow[]).map(mapReport),
    portfolio: ((portfolioRes.data ?? []) as PortfolioRow[]).map(mapPortfolio),
    resume,
  };
}
