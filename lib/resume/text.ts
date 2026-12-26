import type { DemoResume } from "@/lib/demo/types";
import type { Locale } from "@/lib/i18n/locale";

export type ResumeTextLabels = {
  summary: string;
  education: string;
  experience: string;
  projects: string;
  skills: string;
};

function formatResumeDate(value: string, locale: Locale): string {
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, 1),
  );
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function resumeDateRange(
  start: string,
  end: string,
  locale: Locale = "en",
): string {
  const from = formatResumeDate(start, locale);
  const to = formatResumeDate(end, locale);
  if (from && to && from !== to) return `${from} – ${to}`;
  return from || to;
}

function block(title: string, lines: string[]): string {
  return [title.toUpperCase(), ...lines].join("\n");
}

/** Plain-text version used by the Copy text action. */
export function resumeToText(
  resume: DemoResume,
  labels: ResumeTextLabels,
): string {
  const contact = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.website,
  ].filter(Boolean);

  const sections: string[] = [
    [resume.contact.name, resume.targetRole, contact.join(" | ")]
      .filter(Boolean)
      .join("\n"),
  ];

  if (resume.summary) {
    sections.push(block(labels.summary, [resume.summary]));
  }

  if (resume.education.length > 0) {
    sections.push(
      block(
        labels.education,
        resume.education.flatMap((entry, index) => [
          ...(index > 0 ? [""] : []),
          [entry.institution, entry.location].filter(Boolean).join(" — "),
          [entry.degree, resumeDateRange(entry.startDate, entry.endDate, resume.locale)]
            .filter(Boolean)
            .join(" | "),
          ...entry.details.map((detail) => `- ${detail}`),
        ]),
      ),
    );
  }

  if (resume.experience.length > 0) {
    sections.push(
      block(
        labels.experience,
        resume.experience.flatMap((entry, index) => [
          ...(index > 0 ? [""] : []),
          [entry.organization, entry.location].filter(Boolean).join(" — "),
          [entry.title, resumeDateRange(entry.startDate, entry.endDate, resume.locale)]
            .filter(Boolean)
            .join(" | "),
          ...entry.bullets.map((bullet) => `- ${bullet}`),
        ]),
      ),
    );
  }

  if (resume.projects.length > 0) {
    sections.push(
      block(
        labels.projects,
        resume.projects.flatMap((entry, index) => [
          ...(index > 0 ? [""] : []),
          [entry.name, resumeDateRange(entry.startDate, entry.endDate, resume.locale)]
            .filter(Boolean)
            .join(" | "),
          entry.technologies.join(", "),
          ...entry.bullets.map((bullet) => `- ${bullet}`),
        ]),
      ),
    );
  }

  if (resume.skills.length > 0) {
    sections.push(block(labels.skills, [resume.skills.join(", ")]));
  }

  return sections.join("\n\n");
}
