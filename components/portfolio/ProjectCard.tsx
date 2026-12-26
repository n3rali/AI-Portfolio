"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Copy, Eye, EyeOff, ExternalLink, Pencil } from "lucide-react";
import {
  savePortfolioProject,
  togglePortfolioVisibility,
} from "@/app/actions/portfolio";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { DemoPortfolioProject } from "@/lib/demo/types";

function markdownOf(p: {
  title: string;
  description: string;
  technologies: string[];
  contribution: string;
  achievements: string[];
  githubUrl: string;
  demoUrl: string;
}) {
  return [
    `## ${p.title}`,
    "",
    p.description,
    "",
    `**Tech:** ${p.technologies.join(", ")}`,
    "",
    `**Contribution:** ${p.contribution}`,
    "",
    ...(p.achievements.length
      ? ["**Achievements:**", ...p.achievements.map((a) => `- ${a}`), ""]
      : []),
    `[GitHub](${p.githubUrl || "#"})${p.demoUrl ? ` · [Demo](${p.demoUrl})` : ""}`,
  ].join("\n");
}

export function PortfolioProjectCard({ project }: { project: DemoPortfolioProject }) {
  const t = useTranslations("portfolio");
  const common = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    title: project.title,
    description: project.description,
    contribution: project.contribution,
    githubUrl: project.githubUrl,
    demoUrl: project.demoUrl,
  });
  const [pending, startTransition] = useTransition();

  const copyMarkdown = async () => {
    await navigator.clipboard.writeText(markdownOf({ ...project, ...draft }));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Card>
      <CardHeader>
        <div className="min-w-0">
          <h3 className="text-base font-medium text-text">{project.title}</h3>
          <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-muted">
            {project.description}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge tone={project.isPublic ? "success" : "muted"}>
            {project.isPublic ? t("public") : t("private")}
          </Badge>
        </div>
      </CardHeader>
      <CardBody>
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-muted"
            >
              {tech}
            </span>
          ))}
        </div>

        {open && !editing && (
          <div className="mt-5 space-y-4 border-t border-border pt-4">
            <div>
              <p className="text-xs font-medium text-muted">{t("contribution")}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-text/90">
                {project.contribution}
              </p>
            </div>
            {project.achievements.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted">{t("achievements")}</p>
                <ul className="mt-1.5 space-y-1.5">
                  {project.achievements.map((a) => (
                    <li key={a} className="flex gap-2 text-sm text-text/90">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent/70" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {editing && (
          <div className="mt-5 space-y-3 border-t border-border pt-4">
            {(
              [
                ["title", t("titleField"), draft.title],
                ["description", t("description"), draft.description],
                ["contribution", t("contribution"), draft.contribution],
                ["githubUrl", t("githubUrl"), draft.githubUrl],
                ["demoUrl", t("demoUrl"), draft.demoUrl],
              ] as const
            ).map(([field, label, value]) => (
              <label key={field} className="block">
                <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
                <Input
                  value={value}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, [field]: e.target.value }))
                  }
                />
              </label>
            ))}
            {saveError && <p className="text-xs text-red-400">{saveError}</p>}
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setSaveError(null);
                  setDraft({
                    title: project.title,
                    description: project.description,
                    contribution: project.contribution,
                    githubUrl: project.githubUrl,
                    demoUrl: project.demoUrl,
                  });
                }}
              >
                {common("cancel")}
              </Button>
              <Button
                size="sm"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    setSaveError(null);
                    const res = await savePortfolioProject(project.id, {
                      ...draft,
                      title: draft.title || project.title,
                    });
                    if (!res.ok) {
                      setSaveError(common("error"));
                      return;
                    }
                    setEditing(false);
                  })
                }
              >
                {common("save")}
              </Button>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDown
              className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
            />
            {t("preview")}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSaveError(null);
              setEditing((v) => !v);
            }}
          >
            <Pencil className="size-3.5" />
            {t("edit")}
          </Button>
          <Button size="sm" variant="secondary" onClick={copyMarkdown}>
            <Copy className="size-3.5" />
            {copied ? common("copied") : t("copyMarkdown")}
          </Button>
          <Button
            size="sm"
            variant={project.isPublic ? "ghost" : "primary"}
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const res = await togglePortfolioVisibility(project.id);
                if (!res.ok) setSaveError(common("error"));
              })
            }
            className="ml-auto"
          >
            {project.isPublic ? (
              <EyeOff className="size-3.5" />
            ) : (
              <Eye className="size-3.5" />
            )}
            {project.isPublic ? t("makePrivate") : t("makePublic")}
          </Button>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted hover:text-text"
            >
              GitHub
              <ExternalLink className="size-3" />
            </a>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
