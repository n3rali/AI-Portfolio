import { getLocale, getTranslations } from "next-intl/server";
import { GitCommitHorizontal, GitPullRequest } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getStateForUser } from "@/lib/demo/store";
import { formatDate } from "@/lib/utils";

export const instant = false;

export default async function ActivityPage() {
  const t = await getTranslations("activity");
  const locale = await getLocale();
  const { commits, pullRequests, repositories } = await getStateForUser();

  const repoName = (id: string) =>
    repositories.find((r) => r.id === id)?.name ?? id;

  const sortedCommits = [...commits].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-0">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4">
            <GitCommitHorizontal className="size-4 text-muted" />
            <h2 className="text-sm font-medium text-text">{t("commits")}</h2>
            <Badge tone="muted" className="ml-auto">
              {commits.length}
            </Badge>
          </div>
          {sortedCommits.length === 0 ? (
            <p className="p-5 text-sm text-muted">{t("empty")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {sortedCommits.map((c) => (
                <li key={c.id} className="flex items-start gap-3 px-5 py-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-text">{c.message}</p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                      {repoName(c.repoId)} · {c.files.join(", ")}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-muted">
                    {formatDate(c.date, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-0">
          <div className="flex items-center gap-2 border-b border-border px-5 py-4">
            <GitPullRequest className="size-4 text-muted" />
            <h2 className="text-sm font-medium text-text">{t("pullRequests")}</h2>
            <Badge tone="muted" className="ml-auto">
              {pullRequests.length}
            </Badge>
          </div>
          {pullRequests.length === 0 ? (
            <p className="p-5 text-sm text-muted">{t("empty")}</p>
          ) : (
            <ul className="divide-y divide-border">
              {pullRequests.map((pr) => (
                <li key={pr.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm text-text">
                      <span className="font-mono text-xs text-muted">#{pr.number}</span>{" "}
                      {pr.title}
                    </p>
                    <Badge tone={pr.state === "merged" ? "success" : "accent"}>
                      {pr.state}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {repoName(pr.repoId)} · {formatDate(pr.date, locale)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
