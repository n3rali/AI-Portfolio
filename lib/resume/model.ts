import { z } from "zod";
import type {
  DemoResume,
  ResumeContact,
  ResumeEducationEntry,
  ResumeExperienceEntry,
  ResumeProjectEntry,
} from "@/lib/demo/types";
import { isLocale, type Locale } from "@/lib/i18n/locale";

export const resumeContactSchema = z.object({
  name: z.string().max(200),
  email: z.string().max(320),
  phone: z.string().max(80),
  location: z.string().max(200),
  linkedin: z.string().max(500),
  github: z.string().max(500),
  website: z.string().max(500),
});

export const resumeEducationSchema = z.object({
  institution: z.string().max(200),
  degree: z.string().max(200),
  location: z.string().max(200),
  startDate: z.string().max(60),
  endDate: z.string().max(60),
  details: z.array(z.string().max(1_000)).max(20),
});

export const resumeExperienceSchema = z.object({
  organization: z.string().max(200),
  title: z.string().max(200),
  location: z.string().max(200),
  startDate: z.string().max(60),
  endDate: z.string().max(60),
  bullets: z.array(z.string().max(1_000)).max(20),
});

export const resumeProjectSchema = z.object({
  name: z.string().max(200),
  technologies: z.array(z.string().max(100)).max(30),
  startDate: z.string().max(60),
  endDate: z.string().max(60),
  bullets: z.array(z.string().max(1_000)).max(20),
});

export const resumeContentSchema = z.object({
  targetRole: z.string().max(200),
  summary: z.string().max(4_000),
  contact: resumeContactSchema,
  education: z.array(resumeEducationSchema).max(10),
  experience: z.array(resumeExperienceSchema).max(20),
  projects: z.array(resumeProjectSchema).max(20),
  skills: z.array(z.string().max(100)).max(60),
});

export const resumeSchema = resumeContentSchema.extend({
  locale: z.enum(["kk", "en", "ru"]),
  provider: z.enum(["demo", "ai"]).optional(),
});

export type ResumeContent = z.infer<typeof resumeContentSchema>;

export function emptyContact(): ResumeContact {
  return {
    name: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    website: "",
  };
}

export function emptyResume(locale: Locale): DemoResume {
  return {
    locale,
    targetRole: "",
    summary: "",
    contact: emptyContact(),
    education: [],
    experience: [],
    projects: [],
    skills: [],
  };
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function textArray(value: unknown, maxItems = 50): string[] {
  return Array.isArray(value)
    ? value
        .filter((v): v is string => typeof v === "string")
        .map((v) => v.slice(0, 1_000))
        .slice(0, maxItems)
    : [];
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function parseContact(value: unknown): ResumeContact {
  const data = record(value);
  if (!data) return emptyContact();
  const parsed = resumeContactSchema.safeParse(data);
  if (parsed.success) return parsed.data;
  return {
    name: text(data.name, 200),
    email: text(data.email, 320),
    phone: text(data.phone, 80),
    location: text(data.location, 200),
    linkedin: text(data.linkedin, 500),
    github: text(data.github, 500),
    website: text(data.website, 500),
  };
}

function parseEducation(value: unknown): ResumeEducationEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(record)
    .filter((row): row is Record<string, unknown> => row !== null)
    .map((row) => ({
      institution: text(row.institution, 200),
      degree: text(row.degree, 200),
      location: text(row.location, 200),
      startDate: text(row.startDate, 60),
      endDate: text(row.endDate, 60),
      details: textArray(row.details, 20),
    }))
    .slice(0, 10);
}

function parseExperience(value: unknown): ResumeExperienceEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(record)
    .filter((row): row is Record<string, unknown> => row !== null)
    .map((row) => ({
      organization: text(row.organization, 200),
      title: text(row.title, 200),
      location: text(row.location, 200),
      startDate: text(row.startDate, 60),
      endDate: text(row.endDate, 60),
      bullets: textArray(row.bullets, 20),
    }))
    .slice(0, 20);
}

function parseProjects(value: unknown): ResumeProjectEntry[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(record)
    .filter((row): row is Record<string, unknown> => row !== null)
    .map((row) => ({
      name: text(row.name, 200),
      technologies: textArray(row.technologies, 30),
      startDate: text(row.startDate, 60),
      endDate: text(row.endDate, 60),
      bullets: textArray(row.bullets, 20),
    }))
    .slice(0, 20);
}

/**
 * Accepts the current structured resume as well as the older flat shape
 * (`experience: string[]`, `bullets: string[]`) so existing rows keep working.
 */
export function normalizeResume(raw: unknown, locale: Locale): DemoResume {
  const full = resumeSchema.safeParse(raw);
  if (full.success) return full.data;

  const data = record(raw);
  if (!data) return emptyResume(locale);

  const resolvedLocale = isLocale(data.locale) ? data.locale : locale;
  const experienceRaw = Array.isArray(data.experience) ? data.experience : [];
  const legacyExperience = experienceRaw.filter(
    (item): item is string => typeof item === "string",
  );
  const legacyBullets = textArray(data.bullets, 50);

  let projects = parseProjects(data.projects);
  if (projects.length === 0 && (legacyExperience.length > 0 || legacyBullets.length > 0)) {
    projects = [
      {
        name: "",
        technologies: [],
        startDate: "",
        endDate: "",
        bullets: [...legacyExperience, ...legacyBullets].slice(0, 20),
      },
    ];
  }

  return {
    locale: resolvedLocale,
    targetRole: text(data.targetRole, 200),
    summary: text(data.summary, 4_000),
    contact: parseContact(data.contact),
    education: parseEducation(data.education),
    experience: parseExperience(data.experience),
    projects,
    skills: textArray(data.skills, 60),
    provider: data.provider === "ai" || data.provider === "demo" ? data.provider : undefined,
  };
}
