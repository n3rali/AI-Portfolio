"use client";

import { useTranslations } from "next-intl";
import type { DemoResume } from "@/lib/demo/types";
import { resumeDateRange as dateRange } from "@/lib/resume/text";

export function HarvardResume({ resume }: { resume: DemoResume }) {
  const t = useTranslations("resume");
  const contact = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.website,
  ].filter(Boolean);

  return (
    <article
      className="harvard-resume mx-auto w-full max-w-[816px] bg-white px-[0.6in] py-[0.5in] text-neutral-950 shadow-xl"
      aria-label={t("title")}
    >
      <header className="text-center">
        <h1 className="text-[20pt] font-bold uppercase leading-tight tracking-[0.04em]">
          {resume.contact.name.trim() || t("namePlaceholder")}
        </h1>
        {resume.targetRole && (
          <p className="mt-1 text-[11pt] italic">{resume.targetRole}</p>
        )}
        {contact.length > 0 && (
          <p className="mt-1 text-[9.5pt] leading-snug">
            {contact.join(" | ")}
          </p>
        )}
      </header>

      {resume.summary && (
        <section className="mt-5">
          <h2 className="mb-1.5 border-b border-neutral-900 pb-0.5 text-[10.5pt] font-bold uppercase tracking-[0.08em]">
            {t("summary")}
          </h2>
          <p className="text-[10pt] leading-[1.3]">{resume.summary}</p>
        </section>
      )}

      {resume.education.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-1.5 border-b border-neutral-900 pb-0.5 text-[10.5pt] font-bold uppercase tracking-[0.08em]">
            {t("education")}
          </h2>
          {resume.education.map((entry, index) => (
            <div key={index} className="mt-2 break-inside-avoid first:mt-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[10pt] font-bold">{entry.institution}</span>
                <span className="shrink-0 text-[9.5pt]">{entry.location}</span>
              </div>
              {(entry.degree || entry.startDate || entry.endDate) && (
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[10pt] italic">{entry.degree}</span>
                  <span className="shrink-0 text-[9.5pt]">
                    {dateRange(entry.startDate, entry.endDate, resume.locale)}
                  </span>
                </div>
              )}
              {entry.details.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[9.8pt] leading-[1.25]">
                  {entry.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {resume.experience.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-1.5 border-b border-neutral-900 pb-0.5 text-[10.5pt] font-bold uppercase tracking-[0.08em]">
            {t("experience")}
          </h2>
          {resume.experience.map((entry, index) => (
            <div key={index} className="mt-2 break-inside-avoid first:mt-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[10pt] font-bold">{entry.organization}</span>
                <span className="shrink-0 text-[9.5pt]">{entry.location}</span>
              </div>
              {(entry.title || entry.startDate || entry.endDate) && (
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[10pt] italic">{entry.title}</span>
                  <span className="shrink-0 text-[9.5pt]">
                    {dateRange(entry.startDate, entry.endDate, resume.locale)}
                  </span>
                </div>
              )}
              {entry.bullets.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[9.8pt] leading-[1.25]">
                  {entry.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {resume.projects.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-1.5 border-b border-neutral-900 pb-0.5 text-[10.5pt] font-bold uppercase tracking-[0.08em]">
            {t("projects")}
          </h2>
          {resume.projects.map((project, index) => (
            <div key={index} className="mt-2 break-inside-avoid first:mt-0">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[10pt] font-bold">{project.name}</span>
                <span className="shrink-0 text-[9.5pt]">
                  {dateRange(project.startDate, project.endDate, resume.locale)}
                </span>
              </div>
              {project.technologies.length > 0 && (
                <p className="text-[9.5pt] italic">
                  {project.technologies.join(", ")}
                </p>
              )}
              {project.bullets.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[9.8pt] leading-[1.25]">
                  {project.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {resume.skills.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-1.5 border-b border-neutral-900 pb-0.5 text-[10.5pt] font-bold uppercase tracking-[0.08em]">
            {t("skills")}
          </h2>
          <p className="text-[10pt] leading-[1.3]">
            {resume.skills.join(" · ")}
          </p>
        </section>
      )}
    </article>
  );
}
