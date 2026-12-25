"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getStateForUser } from "@/lib/demo/store";
import { getAiProvider } from "@/lib/ai/openai";
import type { RepoEvidence } from "@/lib/ai/provider";
import type { Locale } from "@/lib/i18n/locale";

export async function analyzeRepo(repoId: string) {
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

    revalidatePath("/dashboard/insights");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch {
    return { ok: false, error: "Analysis failed. Check the AI provider configuration." };
  }
}
