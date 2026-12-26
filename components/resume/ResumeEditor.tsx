"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Briefcase,
  Copy,
  FileText,
  FolderGit2,
  GraduationCap,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  User,
  Wand2,
} from "lucide-react";
import {
  adaptResumeToJob,
  generateResume,
  saveResume,
} from "@/app/actions/resume";
import { HarvardResume } from "@/components/resume/HarvardResume";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, fieldClass } from "@/components/ui/Input";
import type {
  DemoResume,
  ResumeContact,
  ResumeEducationEntry,
  ResumeExperienceEntry,
  ResumeProjectEntry,
} from "@/lib/demo/types";
import { resumeToText, type ResumeTextLabels } from "@/lib/resume/text";

function toLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function fromLines(values: string[]): string {
  return values.join("\n");
}

function toComma(values: string[]): string {
  return values.join(", ");
}

function fromComma(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

export function ResumeEditor({ initial }: { initial: DemoResume }) {
  const t = useTranslations("resume");
  const common = useTranslations("common");
  const router = useRouter();
  const [resume, setResume] = useState(initial);
  const [job, setJob] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const labels: ResumeTextLabels = {
    summary: t("summary"),
    education: t("education"),
    experience: t("experience"),
    projects: t("projects"),
    skills: t("skills"),
  };

  const errorMessage = (code?: string) => {
    if (code === "generate_failed") return t("generateError");
    if (code === "invalid_input") return t("invalidInput");
    return common("error");
  };

  const updateContact = (field: keyof ResumeContact, value: string) =>
    setResume((prev) => ({
      ...prev,
      contact: { ...prev.contact, [field]: value },
    }));

  const updateEducation = (
    index: number,
    patch: Partial<ResumeEducationEntry>,
  ) =>
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((entry, i) =>
        i === index ? { ...entry, ...patch } : entry,
      ),
    }));

  const updateExperience = (
    index: number,
    patch: Partial<ResumeExperienceEntry>,
  ) =>
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((entry, i) =>
        i === index ? { ...entry, ...patch } : entry,
      ),
    }));

  const updateProject = (index: number, patch: Partial<ResumeProjectEntry>) =>
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((entry, i) =>
        i === index ? { ...entry, ...patch } : entry,
      ),
    }));

  const onGenerate = () => {
    startTransition(async () => {
      setError(null);
      const savedResume = await saveResume(resume);
      if (!savedResume.ok) {
        setError(errorMessage(savedResume.error));
        return;
      }
      const res = await generateResume(resume.targetRole);
      if (!res.ok) {
        setError(errorMessage(res.error));
        return;
      }
      window.location.reload();
    });
  };

  const onSave = () => {
    startTransition(async () => {
      setError(null);
      const res = await saveResume(resume);
      if (!res.ok) {
        setError(errorMessage(res.error));
        return;
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
    });
  };

  const onAdapt = () => {
    startTransition(async () => {
      setError(null);
      const savedResume = await saveResume(resume);
      if (!savedResume.ok) {
        setError(errorMessage(savedResume.error));
        return;
      }
      const res = await adaptResumeToJob(job);
      if (!res.ok) {
        setError(errorMessage(res.error));
        return;
      }
      window.location.reload();
    });
  };

  const onPrint = () => {
    const printWindow = window.open("", "_blank");
    startTransition(async () => {
      setError(null);
      const res = await saveResume(resume);
      if (!res.ok) {
        printWindow?.close();
        setError(errorMessage(res.error));
        return;
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1800);
      if (printWindow) {
        printWindow.location.href = "/resume/print";
      } else {
        router.push("/resume/print");
      }
    });
  };

  const onCopy = async () => {
    await navigator.clipboard.writeText(resumeToText(resume, labels));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const removeButton = (onClick: () => void) => (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      onClick={onClick}
      aria-label={t("remove")}
    >
      <Trash2 className="size-3.5" />
    </Button>
  );

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-accent" />
              <h2 className="text-sm font-medium text-text">{t("title")}</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={t("targetRole")}>
                <Input
                  value={resume.targetRole}
                  onChange={(e) =>
                    setResume((prev) => ({
                      ...prev,
                      targetRole: e.target.value,
                    }))
                  }
                  placeholder={t("targetPlaceholder")}
                />
              </Field>
              <div className="flex items-end">
                <Button
                  type="button"
                  className="w-full"
                  disabled={pending}
                  onClick={onGenerate}
                >
                  <Sparkles className="size-4" />
                  {t("generate")}
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <User className="size-4 text-muted" />
              <h2 className="text-sm font-medium text-text">{t("contact")}</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={t("name")}>
                <Input
                  value={resume.contact.name}
                  onChange={(e) => updateContact("name", e.target.value)}
                />
              </Field>
              <Field label={t("email")}>
                <Input
                  type="email"
                  value={resume.contact.email}
                  onChange={(e) => updateContact("email", e.target.value)}
                />
              </Field>
              <Field label={t("phone")}>
                <Input
                  value={resume.contact.phone}
                  onChange={(e) => updateContact("phone", e.target.value)}
                />
              </Field>
              <Field label={t("location")}>
                <Input
                  value={resume.contact.location}
                  onChange={(e) => updateContact("location", e.target.value)}
                />
              </Field>
              <Field label={t("linkedin")}>
                <Input
                  value={resume.contact.linkedin}
                  onChange={(e) => updateContact("linkedin", e.target.value)}
                />
              </Field>
              <Field label={t("github")}>
                <Input
                  value={resume.contact.github}
                  onChange={(e) => updateContact("github", e.target.value)}
                />
              </Field>
              <Field label={t("website")}>
                <Input
                  value={resume.contact.website}
                  onChange={(e) => updateContact("website", e.target.value)}
                />
              </Field>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-muted" />
              <h2 className="text-sm font-medium text-text">{t("summary")}</h2>
            </div>
            <textarea
              value={resume.summary}
              onChange={(e) =>
                setResume((prev) => ({ ...prev, summary: e.target.value }))
              }
              rows={4}
              className={`${fieldClass} mt-3`}
            />
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="size-4 text-muted" />
                <h2 className="text-sm font-medium text-text">{t("education")}</h2>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setResume((prev) => ({
                    ...prev,
                    education: [
                      ...prev.education,
                      {
                        institution: "",
                        degree: "",
                        location: "",
                        startDate: "",
                        endDate: "",
                        details: [],
                      },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" />
                {t("addEducation")}
              </Button>
            </div>
            {resume.education.map((entry, index) => (
              <div
                key={index}
                className="mt-4 rounded-lg border border-border p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">
                    {t("education")} {index + 1}
                  </span>
                  {removeButton(() =>
                    setResume((prev) => ({
                      ...prev,
                      education: prev.education.filter((_, i) => i !== index),
                    })),
                  )}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Field label={t("institution")}>
                    <Input
                      value={entry.institution}
                      onChange={(e) =>
                        updateEducation(index, { institution: e.target.value })
                      }
                    />
                  </Field>
                  <Field label={t("degree")}>
                    <Input
                      value={entry.degree}
                      onChange={(e) =>
                        updateEducation(index, { degree: e.target.value })
                      }
                    />
                  </Field>
                  <Field label={t("location")}>
                    <Input
                      value={entry.location}
                      onChange={(e) =>
                        updateEducation(index, { location: e.target.value })
                      }
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={t("start")}>
                      <Input
                        value={entry.startDate}
                        onChange={(e) =>
                          updateEducation(index, { startDate: e.target.value })
                        }
                      />
                    </Field>
                    <Field label={t("end")}>
                      <Input
                        value={entry.endDate}
                        onChange={(e) =>
                          updateEducation(index, { endDate: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
                <div className="mt-3">
                  <Field label={t("details")}>
                    <textarea
                      value={fromLines(entry.details)}
                      onChange={(e) =>
                        updateEducation(index, {
                          details: toLines(e.target.value),
                        })
                      }
                      rows={3}
                      className={fieldClass}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="size-4 text-muted" />
                <h2 className="text-sm font-medium text-text">{t("experience")}</h2>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setResume((prev) => ({
                    ...prev,
                    experience: [
                      ...prev.experience,
                      {
                        organization: "",
                        title: "",
                        location: "",
                        startDate: "",
                        endDate: "",
                        bullets: [],
                      },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" />
                {t("addExperience")}
              </Button>
            </div>
            {resume.experience.map((entry, index) => (
              <div
                key={index}
                className="mt-4 rounded-lg border border-border p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">
                    {t("experience")} {index + 1}
                  </span>
                  {removeButton(() =>
                    setResume((prev) => ({
                      ...prev,
                      experience: prev.experience.filter((_, i) => i !== index),
                    })),
                  )}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Field label={t("organization")}>
                    <Input
                      value={entry.organization}
                      onChange={(e) =>
                        updateExperience(index, { organization: e.target.value })
                      }
                    />
                  </Field>
                  <Field label={t("roleTitle")}>
                    <Input
                      value={entry.title}
                      onChange={(e) =>
                        updateExperience(index, { title: e.target.value })
                      }
                    />
                  </Field>
                  <Field label={t("location")}>
                    <Input
                      value={entry.location}
                      onChange={(e) =>
                        updateExperience(index, { location: e.target.value })
                      }
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={t("start")}>
                      <Input
                        value={entry.startDate}
                        onChange={(e) =>
                          updateExperience(index, { startDate: e.target.value })
                        }
                      />
                    </Field>
                    <Field label={t("end")}>
                      <Input
                        value={entry.endDate}
                        onChange={(e) =>
                          updateExperience(index, { endDate: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
                <div className="mt-3">
                  <Field label={t("bullets")}>
                    <textarea
                      value={fromLines(entry.bullets)}
                      onChange={(e) =>
                        updateExperience(index, {
                          bullets: toLines(e.target.value),
                        })
                      }
                      rows={3}
                      className={fieldClass}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderGit2 className="size-4 text-muted" />
                <h2 className="text-sm font-medium text-text">{t("projects")}</h2>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setResume((prev) => ({
                    ...prev,
                    projects: [
                      ...prev.projects,
                      {
                        name: "",
                        technologies: [],
                        startDate: "",
                        endDate: "",
                        bullets: [],
                      },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" />
                {t("addProject")}
              </Button>
            </div>
            {resume.projects.map((entry, index) => (
              <div
                key={index}
                className="mt-4 rounded-lg border border-border p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted">
                    {t("projects")} {index + 1}
                  </span>
                  {removeButton(() =>
                    setResume((prev) => ({
                      ...prev,
                      projects: prev.projects.filter((_, i) => i !== index),
                    })),
                  )}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <Field label={t("projectName")}>
                    <Input
                      value={entry.name}
                      onChange={(e) =>
                        updateProject(index, { name: e.target.value })
                      }
                    />
                  </Field>
                  <Field label={t("technologies")}>
                    <Input
                      value={toComma(entry.technologies)}
                      onChange={(e) =>
                        updateProject(index, {
                          technologies: fromComma(e.target.value),
                        })
                      }
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={t("start")}>
                      <Input
                        value={entry.startDate}
                        onChange={(e) =>
                          updateProject(index, { startDate: e.target.value })
                        }
                      />
                    </Field>
                    <Field label={t("end")}>
                      <Input
                        value={entry.endDate}
                        onChange={(e) =>
                          updateProject(index, { endDate: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
                <div className="mt-3">
                  <Field label={t("bullets")}>
                    <textarea
                      value={fromLines(entry.bullets)}
                      onChange={(e) =>
                        updateProject(index, {
                          bullets: toLines(e.target.value),
                        })
                      }
                      rows={3}
                      className={fieldClass}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-muted" />
              <h2 className="text-sm font-medium text-text">{t("skills")}</h2>
            </div>
            <div className="mt-3">
              <Input
                value={toComma(resume.skills)}
                onChange={(e) =>
                  setResume((prev) => ({
                    ...prev,
                    skills: fromComma(e.target.value),
                  }))
                }
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <Button type="button" size="sm" disabled={pending} onClick={onSave}>
                {common("save")}
              </Button>
              {saved && (
                <span className="text-xs text-emerald-400">{common("save")} ✓</span>
              )}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={onCopy}
              >
                <Copy className="size-3.5" />
                {copied ? common("copied") : t("copyText")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={pending}
                onClick={onPrint}
              >
                <Printer className="size-3.5" />
                {t("print")}
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Wand2 className="size-4 text-accent" />
              <p className="text-sm font-medium text-text">{t("adapt")}</p>
            </div>
            <textarea
              value={job}
              onChange={(e) => setJob(e.target.value)}
              rows={5}
              className={`${fieldClass} mt-3`}
              placeholder={t("jobPlaceholder")}
            />
            <Button
              type="button"
              size="sm"
              className="mt-3"
              disabled={pending || job.trim().length < 10}
              onClick={onAdapt}
            >
              {t("adapt")}
            </Button>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-muted" />
                <p className="text-sm font-medium text-text">
                  {t("harvardPreview")}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={pending}
                onClick={onPrint}
              >
                <Printer className="size-3.5" />
                {t("openPreview")}
              </Button>
            </div>
            <div className="mt-4 max-h-[700px] overflow-auto rounded-lg border border-border bg-neutral-200 p-2">
              <div className="resume-preview mx-auto">
                <HarvardResume resume={resume} />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
