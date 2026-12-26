"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { getStateForUser, isDemoMode, saveDemoState } from "@/lib/demo/store";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type {
  AnalysisRow,
  RepositoryRow,
} from "@/lib/data/mappers";
import { mapAnalysis } from "@/lib/data/mappers";

const idSchema = z.string().max(100);
function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (trimmed === "" || /^https?:\/\//i.test(trimmed)) return trimmed;
  // Accept bare domains like "github.com/me/project" and normalize them.
  if (/^[\w.-]+\.[a-z]{2,}([/?#].*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

const portfolioSchema = z.object({
  title: z.string().max(300),
  description: z.string().max(5000),
  contribution: z.string().max(3000),
  githubUrl: z.string().max(1000).refine((v) => v === "" || /^https?:\/\//i.test(v)),
  demoUrl: z.string().max(1000).refine((v) => v === "" || /^https?:\/\//i.test(v)),
});

async function revalidatePublicUsername(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const { data } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", userId)
    .maybeSingle();
  const username = (data as { username?: string } | null)?.username;
  if (username) revalidatePath(`/u/${username}`);
}

export async function togglePortfolioVisibility(id: string) {
  if (!idSchema.safeParse(id).success) return { ok: false, error: "invalid_input" };
  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const supabase = await createClient();
    const { data: item, error: readError } = await supabase
      .from("portfolio_projects")
      .select("is_public")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (readError || !item) return { ok: false, error: "not_found" };
    const { error } = await supabase
      .from("portfolio_projects")
      .update({ is_public: !(item as { is_public: boolean }).is_public })
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) return { ok: false, error: "update_failed" };
    revalidatePath("/portfolio");
    await revalidatePublicUsername(supabase, user.id);
    return { ok: true };
  }

  const state = await getStateForUser();
  const item = state.portfolio.find((p) => p.id === id);
  if (!item) return { ok: false, error: "not_found" };
  item.isPublic = !item.isPublic;
  await saveDemoState(state);
  revalidatePath("/portfolio");
  revalidatePath(`/u/${state.profile.username}`);
  return { ok: true };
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
  if (!idSchema.safeParse(id).success) return { ok: false, error: "invalid_input" };
  const parsed = portfolioSchema.safeParse({
    ...input,
    githubUrl: normalizeUrl(input.githubUrl),
    demoUrl: normalizeUrl(input.demoUrl),
  });
  if (!parsed.success) return { ok: false, error: "invalid_input" };
  const inputData = parsed.data;

  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const supabase = await createClient();
    const { data: updated, error } = await supabase
      .from("portfolio_projects")
      .update({
        title: inputData.title.slice(0, 120),
        description: inputData.description.slice(0, 2000),
        contribution: inputData.contribution.slice(0, 1000),
        github_url: inputData.githubUrl.slice(0, 500),
        demo_url: inputData.demoUrl.slice(0, 500),
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) return { ok: false, error: "update_failed" };
    if (!updated) return { ok: false, error: "not_found" };
    revalidatePath("/portfolio");
    await revalidatePublicUsername(supabase, user.id);
    return { ok: true };
  }

  const state = await getStateForUser();
  const item = state.portfolio.find((p) => p.id === id);
  if (!item) return { ok: false };
  item.title = inputData.title.slice(0, 120);
  item.description = inputData.description.slice(0, 2000);
  item.contribution = inputData.contribution.slice(0, 1000);
  item.githubUrl = inputData.githubUrl.slice(0, 500);
  item.demoUrl = inputData.demoUrl.slice(0, 500);
  await saveDemoState(state);
  revalidatePath("/portfolio");
  revalidatePath(`/u/${state.profile.username}`);
  return { ok: true };
}

export async function generatePortfolio() {
  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const supabase = await createClient();

    const [
      { data: analysisData },
      { data: portfolioData },
      { data: repoData },
    ] = await Promise.all([
      supabase
        .from("ai_analyses")
        .select("repository_id, language, provider, payload, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("portfolio_projects")
        .select("repository_id, position")
        .eq("user_id", user.id),
      supabase.from("repositories").select("*").eq("user_id", user.id),
    ]);

    const latest = new Map<string, ReturnType<typeof mapAnalysis>>();
    for (const row of (analysisData ?? []) as AnalysisRow[]) {
      const mapped = mapAnalysis(row);
      if (!latest.has(mapped.repoId)) latest.set(mapped.repoId, mapped);
    }
    const existing = new Set(
      ((portfolioData ?? []) as { repository_id: string | null }[])
        .map((p) => p.repository_id)
        .filter((id): id is string => Boolean(id)),
    );
    const repos = new Map(
      ((repoData ?? []) as RepositoryRow[]).map((r) => [r.id, r]),
    );
    let position =
      ((portfolioData ?? []) as { position?: number }[]).reduce(
        (max, p) => Math.max(max, p.position ?? 0),
        -1,
      ) + 1;

    const rows = [];
    for (const analysis of latest.values()) {
      if (existing.has(analysis.repoId)) continue;
      const repo = repos.get(analysis.repoId);
      if (!repo) continue;
      rows.push({
        user_id: user.id,
        repository_id: repo.id,
        title: repo.name,
        description: analysis.summary,
        goals: analysis.objectives,
        features: analysis.features,
        contribution: analysis.contributions.join(" "),
        achievements: analysis.achievements,
        technologies: analysis.technologies,
        github_url: repo.html_url,
        demo_url: "",
        is_public: false,
        position: position++,
      });
    }
    if (rows.length > 0) {
      const { error } = await supabase.from("portfolio_projects").insert(rows);
      if (error) return { ok: false, error: "insert_failed" };
    }

    revalidatePath("/portfolio");
    await revalidatePublicUsername(supabase, user.id);
    return { ok: true };
  }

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
  await saveDemoState(state);

  revalidatePath("/portfolio");
  revalidatePath(`/u/${state.profile.username}`);
  return { ok: true };
}
