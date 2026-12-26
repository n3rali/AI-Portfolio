"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getStateForUser, isDemoMode, saveDemoState } from "@/lib/demo/store";
import { demoProvider } from "@/lib/ai/demo";
import { openAiProvider } from "@/lib/ai/openai";
import type { AiProvider } from "@/lib/ai/provider";
import type { Locale } from "@/lib/i18n/locale";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { CommitRow } from "@/lib/data/mappers";
import { utcWeekStart } from "@/lib/date/week";

export async function generateWeeklyReport() {
  if (!(await isDemoMode())) {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const supabase = await createClient();
    const locale = (await getLocale()) as Locale;
    const provider: AiProvider = process.env.AI_API_KEY
      ? openAiProvider
      : demoProvider;

    const start = utcWeekStart();
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 7);
    const weekStartDate = start.toISOString().slice(0, 10);

    const [{ data: commitData }, { data: repoData }] = await Promise.all([
      supabase
        .from("commits")
        .select("*")
        .eq("user_id", user.id)
        .gte("committed_at", start.toISOString())
        .lt("committed_at", end.toISOString())
        .order("committed_at", { ascending: false }),
      supabase.from("repositories").select("id, name").eq("user_id", user.id),
    ]);
    const commits = (commitData ?? []) as CommitRow[];
    const repoName = new Map(
      ((repoData ?? []) as { id: string; name: string }[]).map((r) => [
        r.id,
        r.name,
      ]),
    );
    const repos = [
      ...new Set(
        commits.map(
          (c) => repoName.get(c.repository_id) ?? c.repository_id,
        ),
      ),
    ];

    let row:
      | {
          user_id: string;
          week_start: string;
          language: Locale;
          payload: Record<string, unknown>;
          status: string;
        }
      | undefined;

    if (commits.length === 0) {
      const payload = {
        active: false,
        activity: 0,
        repos: [],
        importantCommits: [],
        completedFeatures: [],
        fixedIssues: [],
        newTech: [],
        summary:
          locale === "kk"
            ? "Бұл аптада белсенділік болмады. Демалыс — даму процесінің бір бөлігі."
            : locale === "ru"
              ? "На этой неделе активности не было. Отдых — часть процесса."
              : "No activity this week. Rest is part of the process.",
        achievements: [],
        motivation:
          locale === "kk"
            ? "Демалысты пайдаланыңыз — прогресс қайта оралғанда сізді күтіп тұр."
            : locale === "ru"
              ? "Отдохните — прогресс ждёт возвращения."
              : "Take the break — your progress is waiting when you return.",
        provider: provider.name,
      };
      row = {
        user_id: user.id,
        week_start: weekStartDate,
        language: locale,
        payload,
        status: "ready",
      };
    } else {
      try {
        const payload = await provider.generateWeeklyReport({
          locale,
          repos,
          commits: commits.map((c) => ({
            message: c.message,
            repo: repoName.get(c.repository_id) ?? c.repository_id,
            date: c.committed_at,
          })),
        });
        row = {
          user_id: user.id,
          week_start: weekStartDate,
          language: locale,
          payload: {
            ...payload,
            active: true,
            activity: commits.length,
            repos,
            provider: provider.name,
          },
          status: "ready",
        };
      } catch {
        return { ok: false, error: "Report generation failed." };
      }
    }

    const { error } = await supabase.from("weekly_reports").upsert(row, {
      onConflict: "user_id,week_start,language",
    });
    if (error) return { ok: false, error: "Report could not be saved." };
    revalidatePath("/dashboard/reports");
    revalidatePath("/dashboard");
    return { ok: true };
  }

  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const provider: AiProvider = process.env.AI_API_KEY
    ? openAiProvider
    : demoProvider;

  const start = utcWeekStart();
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);

  const commitsInRange = state.commits.filter((c) => {
    const d = new Date(c.date);
    return d >= start && d < end;
  });

  if (commitsInRange.length === 0) {
    const report = {
      id: `r-${start.toISOString()}`,
      weekStart: start.toISOString(),
      locale,
      active: false,
      activity: 0,
      repos: [],
      importantCommits: [],
      completedFeatures: [],
      fixedIssues: [],
      newTech: [],
      summary:
        locale === "kk"
          ? "Бұл аптада белсенділік болмады. Демалыс — даму процесінің бір бөлігі."
          : locale === "ru"
            ? "На этой неделе активности не было. Отдых — часть процесса."
            : "No activity this week. Rest is part of the process.",
      achievements: [],
      motivation:
        locale === "kk"
          ? "Демалысты пайдаланыңыз — прогресс қайта оралғанда сізді күтіп тұр."
          : locale === "ru"
            ? "Отдохните — прогресс ждёт возвращения."
            : "Take the break — your progress is waiting when you return.",
      provider: provider.name,
    };
    state.reports = [
      report,
      ...state.reports.filter(
        (r) => r.weekStart.slice(0, 10) !== report.weekStart.slice(0, 10),
      ),
    ];
    await saveDemoState(state);
    revalidatePath("/dashboard/reports");
    revalidatePath("/dashboard");
    return { ok: true };
  }

  const repos = [...new Set(
    commitsInRange.map(
      (c) => state.repositories.find((r) => r.id === c.repoId)?.name ?? c.repoId,
    ),
  )];

  try {
    const payload = await provider.generateWeeklyReport({
      locale,
      repos,
      commits: commitsInRange.map((c) => ({
        message: c.message,
        repo:
          state.repositories.find((r) => r.id === c.repoId)?.name ?? c.repoId,
        date: c.date,
      })),
    });

    const report = {
      id: `r-${start.toISOString()}`,
      weekStart: start.toISOString(),
      locale,
      active: true,
      activity: commitsInRange.length,
      repos,
      ...payload,
      provider: provider.name,
    };
    state.reports = [
      report,
      ...state.reports.filter(
        (r) => r.weekStart.slice(0, 10) !== report.weekStart.slice(0, 10),
      ),
    ];
    await saveDemoState(state);

    revalidatePath("/dashboard/reports");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch {
    return { ok: false, error: "Report generation failed." };
  }
}
