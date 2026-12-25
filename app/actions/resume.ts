"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { getStateForUser } from "@/lib/demo/store";
import type { Locale } from "@/lib/i18n/locale";

type ResumeInput = {
  summary: string;
  experience: string[];
  bullets: string[];
  skills: string[];
  targetRole: string;
};

export async function generateResume(targetRole: string) {
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const role = targetRole.trim().slice(0, 120);

  const analyses = state.analyses;
  const projects = state.portfolio;

  const bullets = analyses.flatMap((a) => a.resumeBullets).slice(0, 6);
  const skills = [...new Set(analyses.flatMap((a) => a.skills))].slice(0, 10);
  const experience = projects.map(
    (p) => `${p.title} — ${p.contribution}`,
  );

  const summaryByLocale: Record<Locale, string> = {
    kk: `${role ? `${role} лауазымына` : "Full-stack әзірлеуші"} бағытталған, React, Next.js және PostgreSQL негізінде веб-қосымшалар құратын әзірлеуші.`,
    ru: `Разработчик${role ? `, целящийся на позицию «${role}»` : " full-stack"} — строю веб-приложения на React, Next.js и PostgreSQL.`,
    en: `Developer${role ? ` targeting ${role} roles` : " focused on full-stack"} — building web applications with React, Next.js and PostgreSQL.`,
  };

  state.resume = {
    locale,
    targetRole: role,
    summary: summaryByLocale[locale],
    experience,
    bullets,
    skills,
  };

  revalidatePath("/resume");
  return { ok: true };
}

export async function saveResume(input: ResumeInput) {
  const state = await getStateForUser();
  state.resume = {
    ...state.resume,
    targetRole: input.targetRole.slice(0, 120),
    summary: input.summary.slice(0, 2000),
    experience: input.experience.map((s) => s.slice(0, 500)),
    bullets: input.bullets.map((s) => s.slice(0, 500)),
    skills: input.skills.map((s) => s.slice(0, 60)),
  };
  revalidatePath("/resume");
  return { ok: true };
}

export async function adaptResumeToJob(jobDescription: string) {
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const jd = jobDescription.toLowerCase();

  const matchedSkills = state.resume.skills.filter((s) =>
    jd.includes(s.toLowerCase()),
  );
  const matchedBullets = state.resume.bullets.filter((b) => {
    const words = b.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
    return words.some((w) => jd.includes(w));
  });

  const keyword = matchedSkills.length
    ? matchedSkills.join(", ")
    : state.resume.skills.slice(0, 3).join(", ");

  const summaryByLocale: Record<Locale, string> = {
    kk: `${state.resume.summary} Назар аударылады: ${keyword}.`,
    ru: `${state.resume.summary} Акцент на ${keyword}.`,
    en: `${state.resume.summary} Emphasis on ${keyword}.`,
  };

  state.resume = {
    ...state.resume,
    locale,
    summary: summaryByLocale[locale],
    bullets: matchedBullets.length
      ? [...matchedBullets, ...state.resume.bullets.filter((b) => !matchedBullets.includes(b))]
      : state.resume.bullets,
  };

  revalidatePath("/resume");
  return {
    ok: true,
    matchedSkills: matchedSkills.length,
    matchedBullets: matchedBullets.length,
  };
}
