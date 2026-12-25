"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getStateForUser } from "@/lib/demo/store";
import { demoProvider } from "@/lib/ai/demo";
import { openAiProvider } from "@/lib/ai/openai";
import type { AiProvider } from "@/lib/ai/provider";
import type { Locale } from "@/lib/i18n/locale";

function weekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  d.setDate(d.getDate() - ((day + 6) % 7));
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function generateWeeklyReport() {
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const provider: AiProvider = process.env.AI_API_KEY
    ? openAiProvider
    : demoProvider;

  const start = weekStart();
  const end = new Date(start);
  end.setDate(end.getDate() + 7);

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
    state.reports.unshift(report);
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

    state.reports.unshift({
      id: `r-${start.toISOString()}`,
      weekStart: start.toISOString(),
      locale,
      active: true,
      activity: commitsInRange.length,
      repos,
      ...payload,
      provider: provider.name,
    });

    revalidatePath("/dashboard/reports");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch {
    return { ok: false, error: "Report generation failed." };
  }
}
