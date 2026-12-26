"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getStateForUser, isDemoMode, saveDemoState } from "@/lib/demo/store";
import { getAiProvider } from "@/lib/ai/openai";
import type { RepoEvidence } from "@/lib/ai/provider";
import type { Locale } from "@/lib/i18n/locale";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getGithubAccount } from "@/lib/github/account";
import { getReadme } from "@/lib/github/client";
import type {
  CommitRow,
  PullRequestRow,
  RepositoryRow,
} from "@/lib/data/mappers";

export async function analyzeRepo(repoId: string) {
  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "Unauthorized" };
    const supabase = await createClient();
    const locale = (await getLocale()) as Locale;

    const { data: repoData, error: repoError } = await supabase
      .from("repositories")
      .select("*")
      .eq("id", repoId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (repoError || !repoData) {
      return { ok: false, error: "Repository not found" };
    }
    const repo = repoData as RepositoryRow & { full_name: string };

    const [{ data: commitData }, { data: prData }] = await Promise.all([
      supabase
        .from("commits")
        .select("*")
        .eq("repository_id", repoId)
        .eq("user_id", user.id)
        .order("committed_at", { ascending: false }),
      supabase
        .from("pull_requests")
        .select("*")
        .eq("repository_id", repoId)
        .eq("user_id", user.id),
    ]);

    let readme: string | undefined;
    try {
      const account = await getGithubAccount(user.id);
      if (account) readme = await getReadme(account.token, repo.full_name);
    } catch {
      // README is optional evidence; analysis works without it.
    }

    const evidence: RepoEvidence = {
      name: repo.name,
      description: repo.description ?? "",
      language: repo.language ?? "Unknown",
      languages: Object.keys(repo.languages ?? {}),
      commits: ((commitData ?? []) as CommitRow[]).map((c) => ({
        message: c.message,
        date: c.committed_at,
        files: c.changed_files ?? [],
      })),
      pullRequests: ((prData ?? []) as PullRequestRow[]).map((p) => ({
        title: p.title,
        state: p.state,
      })),
      readme,
    };

    try {
      const provider = getAiProvider();
      const payload = await provider.analyzeRepository(evidence, locale);
      const { error } = await supabase.from("ai_analyses").insert({
        user_id: user.id,
        repository_id: repoId,
        language: locale,
        payload,
        status: "ready",
        provider: provider.name,
      });
      if (error) {
        return { ok: false, error: "Analysis could not be saved." };
      }
      revalidatePath("/dashboard/insights");
      revalidatePath("/dashboard");
      return { ok: true };
    } catch {
      return { ok: false, error: "Analysis failed. Check the AI provider configuration." };
    }
  }

  const state = await getStateForUser();
  const repo = state.repositories.find((r) => r.id === repoId);
  if (!repo) return { ok: false, error: "Repository not found" };

  const locale = (await getLocale()) as Locale;
  const evidence: RepoEvidence = {
    name: repo.name,
    description: repo.description[locale] ?? repo.description.en,
    language: repo.language,
    languages: Object.keys(repo.languages),
    commits: state.commits
      .filter((c) => c.repoId === repoId)
      .map((c) => ({ message: c.message, date: c.date, files: c.files })),
    pullRequests: state.pullRequests
      .filter((p) => p.repoId === repoId)
      .map((p) => ({ title: p.title, state: p.state })),
  };

  try {
    const provider = getAiProvider();
    const payload = await provider.analyzeRepository(evidence, locale);
    const analysis = { repoId, locale, provider: provider.name, ...payload };

    const existing = state.analyses.findIndex((a) => a.repoId === repoId);
    if (existing >= 0) state.analyses[existing] = analysis;
    else state.analyses.push(analysis);
    await saveDemoState(state);

    revalidatePath("/dashboard/insights");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch {
    return { ok: false, error: "Analysis failed. Check the AI provider configuration." };
  }
}
