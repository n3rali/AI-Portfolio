import { useTranslations } from "next-intl";
import { ArrowUpRight, Check, FileText, Sparkles, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

const bars = [38, 64, 42, 78, 54, 92, 46];
const days = ["M", "T", "W", "T", "F", "S", "S"];

export function ProductPreview() {
  const t = useTranslations("preview");

  return (
    <div className="rounded-card border border-border bg-card p-1.5 shadow-[0_24px_80px_-24px_rgba(139,92,246,0.25)]">
      {/* Window chrome */}
      <div className="flex items-center justify-between rounded-t-[10px] border-b border-border bg-surface px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <Badge tone="accent" className="text-[10px]">
          {t("label")}
        </Badge>
        <span className="font-mono text-[10px] text-muted">devfolio.app</span>
      </div>

      <div className="grid gap-3 p-3 md:grid-cols-5">
        {/* Left column: activity + projects */}
        <div className="space-y-3 md:col-span-3">
          <div className="rounded-[10px] border border-border bg-surface/60 p-4">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-medium text-muted">{t("week")}</p>
              <span className="font-mono text-xs text-accent">+18%</span>
            </div>
            <div className="mt-4 flex h-28 gap-2">
              {bars.map((h, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center gap-1.5">
                  <div className="flex min-h-0 flex-1 w-full items-end" style={{ opacity: 0.55 + i * 0.06 }}>
                    <div
                      className="w-full rounded-sm bg-accent/80"
                      style={{ height: `${h}%` }}
                    />
                  </div>
                  <span className="font-mono text-[9px] text-muted">{days[i]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[10px] border border-border bg-surface/60 p-4">
            <p className="text-xs font-medium text-muted">{t("activity")}</p>
            <ul className="mt-3 space-y-2.5">
              <li className="flex items-center gap-2.5 text-xs text-text">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[11px] text-muted">taskflow</span>
                Add JWT authentication
                <span className="ml-auto font-mono text-[10px] text-muted">2h</span>
              </li>
              <li className="flex items-center gap-2.5 text-xs text-text">
                <span className="size-1.5 rounded-full bg-accent" />
                <span className="font-mono text-[11px] text-muted">studytracker</span>
                Fix database sync
                <span className="ml-auto font-mono text-[10px] text-muted">1d</span>
              </li>
              <li className="flex items-center gap-2.5 text-xs text-text">
                <span className="size-1.5 rounded-full bg-amber-400" />
                <span className="font-mono text-[11px] text-muted">campus-notes</span>
                Improve API errors
                <span className="ml-auto font-mono text-[10px] text-muted">3d</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: t("projects"), value: "3" },
              { label: t("activeRepos"), value: "3" },
              { label: t("commits"), value: "128" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-[10px] border border-border bg-surface/60 px-3 py-2.5"
              >
                <p className="font-mono text-lg font-semibold text-text">{s.value}</p>
                <p className="truncate text-[10px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: achievement + portfolio */}
        <div className="space-y-3 md:col-span-2">
          <div className="rounded-[10px] border border-accent/25 bg-accent/[0.06] p-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-7 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <Sparkles className="size-3.5" />
              </span>
              <p className="text-xs font-medium text-text">{t("achievement")}</p>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-text/90">
              “{t("achievementText")}”
            </p>
            <p className="mt-3 flex items-center gap-1 font-mono text-[10px] text-accent">
              {t("aiInterpretation")}
              <ArrowUpRight className="size-3" />
            </p>
          </div>

          <div className="rounded-[10px] border border-border bg-surface/60 p-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-7 items-center justify-center rounded-lg bg-surface text-muted">
                <UserRound className="size-3.5" />
              </span>
              <p className="text-xs font-medium text-text">{t("portfolio")}</p>
            </div>
            <div className="mt-3 rounded-lg border border-border bg-card p-3">
              <p className="text-xs font-medium text-text">TaskFlow</p>
              <p className="mt-0.5 text-[11px] text-muted">{t("portfolioText")}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {["TypeScript", "Next.js", "PostgreSQL"].map((s) => (
                  <span
                    key={s}
                    className="rounded border border-border px-1.5 py-0.5 font-mono text-[9px] text-muted"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <ul className="mt-3 space-y-1.5">
              {["JWT authentication", "Kanban board"].map((f) => (
                <li key={f} className="flex items-center gap-1.5 text-[11px] text-muted">
                  <Check className="size-3 text-emerald-400" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2 rounded-[10px] border border-border bg-surface/60 px-3 py-2.5">
            <FileText className="size-3.5 text-muted" />
            <p className="text-[11px] text-muted">Resume ready · 4 bullets</p>
          </div>
        </div>
      </div>
    </div>
  );
}
