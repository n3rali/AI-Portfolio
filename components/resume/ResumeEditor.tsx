"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Copy, FileText, Printer, Sparkles, Wand2 } from "lucide-react";
import {
  adaptResumeToJob,
  generateResume,
  saveResume,
} from "@/app/actions/resume";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, fieldClass } from "@/components/ui/Input";
import type { DemoResume } from "@/lib/demo/types";

function toText(r: DemoResume) {
  return [
    r.summary,
    "",
    ...r.experience.map((e) => `• ${e}`),
    "",
    ...r.bullets.map((b) => `• ${b}`),
    "",
    r.skills.join(", "),
  ].join("\n");
}

export function ResumeEditor({ initial }: { initial: DemoResume }) {
  const t = useTranslations("resume");
  const common = useTranslations("common");
  const [resume, setResume] = useState(initial);
  const [role, setRole] = useState(initial.targetRole);
  const [job, setJob] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const onGenerate = () =>
    startTransition(async () => {
      const res = await generateResume(role);
      if (res.ok) window.location.reload();
    });

  const onAdapt = () =>
    startTransition(async () => {
      await adaptResumeToJob(job);
      window.location.reload();
    });

  const onSave = () =>
    startTransition(async () => {
      const res = await saveResume({
        summary: resume.summary,
        experience: resume.experience,
        bullets: resume.bullets,
        skills: resume.skills,
        targetRole: role,
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 1800);
      }
    });

  const onCopy = async () => {
    await navigator.clipboard.writeText(toText({ ...resume, targetRole: role }));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-4">
        <Card className="p-5">
          <h2 className="text-sm font-medium text-text">{t("title")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted">
                {t("targetRole")}
              </span>
              <Input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={t("targetPlaceholder")}
              />
            </label>
            <div className="flex items-end">
              <Button className="w-full" disabled={pending} onClick={onGenerate}>
                <Sparkles className="size-4" />
                {t("generate")}
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted">
              {t("summary")}
            </span>
            <textarea
              value={resume.summary}
              onChange={(e) => setResume({ ...resume, summary: e.target.value })}
              rows={4}
              className={fieldClass}
            />
          </label>

          <div className="mt-4">
            <span className="mb-1 block text-xs font-medium text-muted">
              {t("experience")}
            </span>
            <ul className="space-y-2">
              {resume.experience.map((e, i) => (
                <li key={i} className="flex gap-2">
                  <Input
                    value={e}
                    onChange={(ev) => {
                      const next = [...resume.experience];
                      next[i] = ev.target.value;
                      setResume({ ...resume, experience: next });
                    }}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setResume({
                        ...resume,
                        experience: resume.experience.filter((_, j) => j !== i),
                      })
                    }
                  >
                    ×
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4">
            <span className="mb-1 block text-xs font-medium text-muted">
              {t("bullets")}
            </span>
            <ul className="space-y-2">
              {resume.bullets.map((b, i) => (
                <li key={i} className="flex gap-2">
                  <Input
                    value={b}
                    onChange={(ev) => {
                      const next = [...resume.bullets];
                      next[i] = ev.target.value;
                      setResume({ ...resume, bullets: next });
                    }}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setResume({
                        ...resume,
                        bullets: resume.bullets.filter((_, j) => j !== i),
                      })
                    }
                  >
                    ×
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4">
            <span className="mb-1 block text-xs font-medium text-muted">
              {t("skills")}
            </span>
            <Input
              value={resume.skills.join(", ")}
              onChange={(e) =>
                setResume({
                  ...resume,
                  skills: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <Button size="sm" disabled={pending} onClick={onSave}>
              {common("save")}
            </Button>
            {saved && (
              <span className="text-xs text-emerald-400">{common("save")} ✓</span>
            )}
            <Button size="sm" variant="secondary" onClick={onCopy}>
              <Copy className="size-3.5" />
              {copied ? common("copied") : t("copyText")}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => window.print()}>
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
            placeholder="Paste a job description…"
          />
          <Button
            size="sm"
            className="mt-3"
            disabled={pending || job.trim().length < 10}
            onClick={onAdapt}
          >
            {t("adapt")}
          </Button>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-muted" />
            <p className="text-sm font-medium text-text">{t("title")}</p>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-text/90">
            <p>{resume.summary}</p>
            <ul className="space-y-1">
              {resume.bullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent/70" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="font-mono text-xs text-muted">
              {resume.skills.join(" · ")}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
