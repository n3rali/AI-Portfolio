"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getStateForUser } from "@/lib/demo/store";

export async function togglePortfolioVisibility(id: string) {
  const state = await getStateForUser();
  const item = state.portfolio.find((p) => p.id === id);
  if (!item) return;
  item.isPublic = !item.isPublic;
  revalidatePath("/portfolio");
  revalidatePath(`/u/${state.profile.username}`);
}

export async function savePortfolioProject(
  id: string,
  input: {
    title: string;
    description: string;
    contribution: string;
    githubUrl: string;
    demoUrl: string;
  },
) {
  const state = await getStateForUser();
  const item = state.portfolio.find((p) => p.id === id);
  if (!item) return { ok: false };
  item.title = input.title.slice(0, 120);
  item.description = input.description.slice(0, 2000);
  item.contribution = input.contribution.slice(0, 1000);
  item.githubUrl = input.githubUrl.slice(0, 500);
  item.demoUrl = input.demoUrl.slice(0, 500);
  revalidatePath("/portfolio");
  revalidatePath(`/u/${state.profile.username}`);
  return { ok: true };
}

export async function generatePortfolio() {
  const state = await getStateForUser();
  const locale = await getLocale();

  const analyzed = state.analyses;
  for (const analysis of analyzed) {
    if (state.portfolio.some((p) => p.repoId === analysis.repoId)) continue;
    const repo = state.repositories.find((r) => r.id === analysis.repoId);
    if (!repo) continue;
    state.portfolio.push({
      id: `p-${repo.id}`,
      repoId: repo.id,
      title: repo.name,
      description: analysis.summary,
      goals: analysis.objectives,
      features: analysis.features,
      contribution: analysis.contributions.join(" "),
      achievements: analysis.achievements,
      technologies: analysis.technologies,
      githubUrl: repo.htmlUrl,
      demoUrl: "",
      isPublic: false,
    });
  }
  void locale;

  revalidatePath("/portfolio");
  revalidatePath(`/u/${state.profile.username}`);
  return { ok: true };
}
