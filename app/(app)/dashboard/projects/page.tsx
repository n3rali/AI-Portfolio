import { getLocale, getTranslations } from "next-intl/server";
import { FolderGit2, Lock, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { TrackToggle } from "@/components/projects/TrackToggle";
import { GithubConnectButton } from "@/components/github/GithubConnectButton";
import { SyncGithubButton } from "@/components/github/SyncGithubButton";
import { getStateForUser, isDemoMode } from "@/lib/demo/store";
import type { Locale } from "@/lib/i18n/locale";

export const instant = false;

export default async function ProjectsPage() {
  const t = await getTranslations("projects");
  const locale = await getLocale();
  const { repositories, profile } = await getStateForUser();
  const demo = await isDemoMode();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>
        {!demo && (
          profile.githubConnected ? (
            <SyncGithubButton label={t("sync")} />
          ) : (
            <GithubConnectButton label={t("connect")} />
          )
        )}
      </div>

      {repositories.length === 0 ? (
        <EmptyState
          title={t("empty")}
          icon={<FolderGit2 className="size-6" />}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {repositories.map((repo) => (
            <Card key={repo.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-base font-medium text-text">
                    {repo.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    {repo.fullName}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge tone={repo.isPrivate ? "warning" : "muted"}>
                    {repo.isPrivate && <Lock className="size-3" />}
                    {repo.isPrivate ? t("private") : t("public")}
                  </Badge>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                {repo.description[locale as Locale] ?? repo.description.en}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
                <span className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-text">
                  {repo.language}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3.5" />
                  {repo.stars}
                </span>
                <Badge
                  tone={repo.tracked ? "success" : "muted"}
                  className="ml-auto"
                >
                  {repo.tracked ? t("tracked") : t("notTracked")}
                </Badge>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
                <a
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted underline-offset-4 hover:text-text hover:underline"
                >
                  {repo.htmlUrl.replace("https://", "")}
                </a>
                <TrackToggle
                  repoId={repo.id}
                  tracked={repo.tracked}
                  label={repo.tracked ? t("untrack") : t("track")}
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
