"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { z } from "zod";
import { getAiProvider } from "@/lib/ai/openai";
import { getStateForUser, isDemoMode, saveDemoState } from "@/lib/demo/store";
import type { DemoResume, DemoState } from "@/lib/demo/types";
import type { Locale } from "@/lib/i18n/locale";
import { buildResumeEvidence } from "@/lib/resume/evidence";
import { resumeSchema } from "@/lib/resume/model";
import { createClient, getSessionUser } from "@/lib/supabase/server";

function legacyExperience(resume: DemoResume): string[] {
  return resume.experience
    .map((entry) => [entry.title, entry.organization].filter(Boolean).join(" — "))
    .filter(Boolean)
    .slice(0, 50);
}

function legacyBullets(resume: DemoResume): string[] {
  return [
    ...resume.experience.flatMap((entry) => entry.bullets),
    ...resume.projects.flatMap((entry) => entry.bullets),
  ].slice(0, 80);
}

async function persistResume(userId: string, resume: DemoResume): Promise<boolean> {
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
    experience: legacyExperience(resume),
    bullets: legacyBullets(resume),
    skills: resume.skills,
    payload: resume,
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

async function commitResume(
  demo: boolean,
  state: DemoState,
  resume: DemoResume,
): Promise<boolean> {
  if (demo) {
    state.resume = resume;
    await saveDemoState(state);
    return true;
  }
  const user = await getSessionUser();
  if (!user) return false;
  return persistResume(user.id, resume);
}

export async function generateResume(targetRole: string) {
  const parsedRole = z.string().max(500).safeParse(targetRole);
  if (!parsedRole.success) return { ok: false, error: "invalid_input" };

  const demo = await isDemoMode();
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const role = parsedRole.data.trim().slice(0, 120);
  const current = state.resume;
  const provider = getAiProvider();

  try {
    const generated = await provider.generateResume({
      locale,
      targetRole: role,
      profile: {
        name: state.profile.fullName,
        headline: state.profile.headline,
        bio: state.profile.bio,
      },
      education: current.education,
      experience: current.experience,
      projects: current.projects,
      skills: current.skills,
      evidenceProjects: buildResumeEvidence(state, locale),
    });

    const nextResume: DemoResume = {
      ...current,
      locale,
      targetRole: role,
      summary: generated.summary.trim() || current.summary,
      projects: generated.projects.length > 0 ? generated.projects : current.projects,
      skills: generated.skills.length > 0 ? generated.skills : current.skills,
      contact: {
        ...current.contact,
        name: current.contact.name.trim() || state.profile.fullName,
      },
      provider: provider.name,
    };

    if (!demo) {
      const user = await getSessionUser();
      if (!user) return { ok: false, error: "unauthorized" };
      if (user.email && !nextResume.contact.email) {
        nextResume.contact.email = user.email;
      }
    }

    const saved = await commitResume(demo, state, nextResume);
    if (!saved) return { ok: false, error: "save_failed" };
    revalidatePath("/resume");
    return { ok: true };
  } catch {
    return { ok: false, error: "generate_failed" };
  }
}

export async function saveResume(input: unknown) {
  const parsed = resumeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  const demo = await isDemoMode();
  if (demo) {
    const state = await getStateForUser();
    state.resume = parsed.data;
    await saveDemoState(state);
  } else {
    const user = await getSessionUser();
    if (!user) return { ok: false, error: "unauthorized" };
    const saved = await persistResume(user.id, parsed.data);
    if (!saved) return { ok: false, error: "save_failed" };
  }
  revalidatePath("/resume");
  return { ok: true };
}

function stripEmphasis(summary: string): string {
  return summary
    .replace(
      /\s*(?:Emphasis on|Акцент на|Назар аударылады:)[^.]+\.\s*$/i,
      "",
    )
    .trim();
}

export async function adaptResumeToJob(jobDescription: string) {
  const parsedJob = z.string().max(20_000).safeParse(jobDescription);
  if (!parsedJob.success) return { ok: false, error: "invalid_input" };

  const demo = await isDemoMode();
  const state = await getStateForUser();
  const locale = (await getLocale()) as Locale;
  const job = parsedJob.data;
  const jd = job.toLowerCase();
  const current = state.resume;

  const matchedSkills = current.skills.filter((skill) =>
    jd.includes(skill.toLowerCase()),
  );
  const keywords = jd.split(/\W+/).filter((word) => word.length > 3);
  const score = (value: string) => {
    const text = value.toLowerCase();
    return keywords.reduce((total, word) => total + (text.includes(word) ? 1 : 0), 0);
  };
  const reorder = (bullets: string[]) =>
    [...bullets].sort((a, b) => score(b) - score(a));

  const allBullets = [
    ...current.experience.flatMap((entry) => entry.bullets),
    ...current.projects.flatMap((entry) => entry.bullets),
  ];
  const matchedBullets = allBullets.filter((bullet) => score(bullet) > 0).length;
  const keyword = matchedSkills.length
    ? matchedSkills.join(", ")
    : current.skills.slice(0, 3).join(", ");
  const emphasis = keyword
    ? locale === "kk"
      ? `Назар аударылады: ${keyword}.`
      : locale === "ru"
        ? `Акцент на ${keyword}.`
        : `Emphasis on ${keyword}.`
    : "";

  const nextResume: DemoResume = {
    ...current,
    locale,
    summary: [stripEmphasis(current.summary), emphasis].filter(Boolean).join(" "),
    experience: current.experience.map((entry) => ({
      ...entry,
      bullets: reorder(entry.bullets),
    })),
    projects: current.projects.map((entry) => ({
      ...entry,
      bullets: reorder(entry.bullets),
    })),
  };

  const saved = await commitResume(demo, state, nextResume);
  if (!saved) return { ok: false, error: "save_failed" };
  revalidatePath("/resume");
  return {
    ok: true,
    matchedSkills: matchedSkills.length,
    matchedBullets,
  };
}
