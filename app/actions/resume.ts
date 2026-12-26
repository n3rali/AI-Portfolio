"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { getStateForUser, isDemoMode } from "@/lib/demo/store";
import type { Locale } from "@/lib/i18n/locale";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { DemoResume } from "@/lib/demo/types";

type ResumeInput = {
  summary: string;
  experience: string[];
  bullets: string[];
  skills: string[];
  targetRole: string;
};

const resumeSchema = z.object({
  summary: z.string().max(10_000),
  experience: z.array(z.string().max(1_000)).max(50),
  bullets: z.array(z.string().max(1_000)).max(100),
  skills: z.array(z.string().max(200)).max(100),
  targetRole: z.string().max(500),
});

async function persistResume(userId: string, resume: DemoResume) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("resume_documents")
    .select("id")
    .eq("user_id", userId)
    .eq("language", resume.locale)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const row = {
    language: resume.locale,
    target_role: resume.targetRole,
    summary: resume.summary,
    experience: resume.experience,
    bullets: resume.bullets,
    skills: resume.skills,
  };

  if (existing) {
    const { error } = await supabase
      .from("resume_documents")
      .update(row)
      .eq("id", (existing as { id: string }).id)
      .eq("user_id", userId);
    return !error;
  }
  const { error } = await supabase
    .from("resume_documents")
    .insert({ user_id: userId, ...row });
  return !error;
}

export async function generateResume(targetRole: string) {
  const parsedRole = z.string().max(500).safeParse(targetRole);
  if (!parsedRole.success) return { ok: false, error: "invalid_input" };
  const demo = await isDemoMode();
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const role = parsedRole.data.trim().slice(0, 120);

  const analyses = state.analyses;
  const projects = state.portfolio;

  const bullets = analyses.flatMap((a) => a.resumeBullets).slice(0, 6);
  const skills = [...new Set(analyses.flatMap((a) => a.skills))].slice(0, 10);
  const detectedTechnologies = [
    ...new Set([
      ...skills,
      ...state.repositories.map((r) => r.language).filter(Boolean),
    ]),
  ].slice(0, 5);
  const technologyText = detectedTechnologies.join(", ");
  const experience = projects.map(
    (p) => `${p.title} — ${p.contribution}`,
  );

  const summaryByLocale: Record<Locale, string> = {
    kk: `${role ? `${role} лауазымына бағытталған` : "Full-stack"} әзірлеуші.${technologyText ? ` Негізгі технологиялар: ${technologyText}.` : ""}`,
    ru: `Разработчик${role ? `, целящийся на позицию «${role}»` : " full-stack"}.${technologyText ? ` Ключевые технологии: ${technologyText}.` : ""}`,
    en: `Developer${role ? ` targeting ${role} roles` : " focused on full-stack"}.${technologyText ? ` Core technologies: ${technologyText}.` : ""}`,
  };

  const nextResume: DemoResume = {
    locale,
    targetRole: role,
    summary: summaryByLocale[locale],
    experience,
    bullets,
    skills,
  };

  if (demo) {
    state.resume = nextResume;
  } else {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const saved = await persistResume(user.id, nextResume);
    if (!saved) return { ok: false, error: "save_failed" };
  }

  revalidatePath("/resume");
  return { ok: true };
}

export async function saveResume(input: ResumeInput) {
  const parsed = resumeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_input" };
  const data = parsed.data;
  const demo = await isDemoMode();
  const state = await getStateForUser();
  const nextResume: DemoResume = {
    ...state.resume,
    targetRole: data.targetRole.slice(0, 120),
    summary: data.summary.slice(0, 2000),
    experience: data.experience.map((s) => s.slice(0, 500)),
    bullets: data.bullets.map((s) => s.slice(0, 500)),
    skills: data.skills.map((s) => s.slice(0, 60)),
  };
  if (demo) {
    state.resume = nextResume;
  } else {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const saved = await persistResume(user.id, nextResume);
    if (!saved) return { ok: false, error: "save_failed" };
  }
  revalidatePath("/resume");
  return { ok: true };
}

export async function adaptResumeToJob(jobDescription: string) {
  const parsedJob = z.string().max(20_000).safeParse(jobDescription);
  if (!parsedJob.success) return { ok: false, error: "invalid_input" };
  const demo = await isDemoMode();
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const jd = parsedJob.data.toLowerCase();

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

  const nextResume: DemoResume = {
    ...state.resume,
    locale,
    summary: summaryByLocale[locale],
    bullets: matchedBullets.length
      ? [...matchedBullets, ...state.resume.bullets.filter((b) => !matchedBullets.includes(b))]
      : state.resume.bullets,
  };
  if (demo) {
    state.resume = nextResume;
  } else {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const saved = await persistResume(user.id, nextResume);
    if (!saved) return { ok: false, error: "save_failed" };
  }

  revalidatePath("/resume");
  return {
    ok: true,
    matchedSkills: matchedSkills.length,
    matchedBullets: matchedBullets.length,
  };
}
