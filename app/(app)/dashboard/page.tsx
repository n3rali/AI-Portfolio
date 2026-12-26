import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { FolderGit2, GitCommitHorizontal, Sparkles, Star } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  ActivityAreaChart,
  ActivityBarChart,
  ContributionPieChart,
} from "@/components/dashboard/ActivityChart";
import { pieColors } from "@/lib/chart-colors";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getStateForUser, isDemoMode } from "@/lib/demo/store";
import { GithubConnectButton } from "@/components/github/GithubConnectButton";
import {
  contributionByRepo,
  monthlyActivity,
  skillsFromState,
  weeklyActivity,
} from "@/lib/demo/queries";
import { DEMO_NOW } from "@/lib/demo/dataset";
import { formatDate } from "@/lib/utils";

export const instant = false;

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const insights = await getTranslations("insights");
  const reportsT = await getTranslations("reports");
  const locale = await getLocale();
  const state = await getStateForUser();
  const demo = await isDemoMode();
  const now = demo ? DEMO_NOW : new Date();

  const weekly = weeklyActivity(state.commits, now);
  const monthly = monthlyActivity(state.commits, now);
  const contributions = contributionByRepo(state);
  const skills = skillsFromState(state);
  const report = state.reports[0];

  const tracked = state.repositories.filter((r) => r.tracked);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            {t("welcome", { name: state.profile.fullName.split(" ")[0] })}
          </h1>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <Link href="/dashboard/insights" className={buttonClass("primary", "sm")}>
          <Sparkles className="size-4" />
          {insights("title")}
        </Link>
      </div>

      {!demo && !state.profile.githubConnected && (
        <Card className="p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-text">{t("connectTitle")}</p>
              <p className="mt-1 text-sm text-muted">{t("connectText")}</p>
            </div>
            <GithubConnectButton label={t("connectGithub")} />
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("totalProjects")}
          value={tracked.length}
          icon={<FolderGit2 className="size-4" />}
        />
        <StatCard
          label={t("totalCommits")}
          value={state.commits.length}
          icon={<GitCommitHorizontal className="size-4" />}
        />
        <StatCard
          label={t("activeRepos")}
          value={tracked.length}
          icon={<Star className="size-4" />}
        />
        <StatCard
          label={t("skills")}
          value={skills.length}
          icon={<Sparkles className="size-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("weeklyActivity")}</CardTitle>
            <Badge tone="muted">{weekly.reduce((s, d) => s + d.count, 0)}</Badge>
          </CardHeader>
          <CardBody>
            <ActivityAreaChart data={weekly} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("monthlyActivity")}</CardTitle>
          </CardHeader>
          <CardBody>
            <ActivityBarChart data={monthly} />
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("contributions")}</CardTitle>
          </CardHeader>
          <CardBody>
            <ContributionPieChart data={contributions} />
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {contributions.map((c, i) => (
                <li key={c.name} className="flex items-center gap-1.5 text-xs text-muted">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: pieColors[i % pieColors.length] }}
                  />
                  {c.name}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("recentAchievements")}</CardTitle>
            {report && (
              <Badge tone="accent">
                {report.provider === "ai" ? "AI" : "Demo"}
              </Badge>
            )}
          </CardHeader>
          <CardBody>
            {report && state.reports.length > 0 ? (
              <ul className="space-y-3">
                {state.reports[0].achievements.map((a) => (
                  <li key={a} className="flex gap-2.5 text-sm leading-relaxed text-text/90">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    {a}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title={t("noAchievements")} className="py-8" />
            )}

            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border pt-4">
              {skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-muted"
                >
                  {s}
                </span>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("latestReport")}</CardTitle>
          {report && (
            <span className="font-mono text-xs text-muted">
              {formatDate(report.weekStart, locale)}
            </span>
          )}
        </CardHeader>
        <CardBody>
          {report ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={report.active ? "success" : "muted"}>
                  {report.active ? reportsT("activeStatus") : reportsT("restStatus")}
                </Badge>
                <span className="text-xs text-muted">
                  {report.repos.join(" · ")}
                </span>
              </div>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-text/90">
                {report.summary}
              </p>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
                {report.motivation}
              </p>
            </>
          ) : (
            <EmptyState title={t("noReport")} className="py-8" />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
