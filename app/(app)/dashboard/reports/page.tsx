import { getLocale, getTranslations } from "next-intl/server";
import { CalendarDays } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { GenerateReportButton } from "@/components/reports/GenerateReportButton";
import { getStateForUser } from "@/lib/demo/store";
import { formatDate } from "@/lib/utils";

export const instant = false;

export default async function ReportsPage() {
  const t = await getTranslations("reports");
  const locale = await getLocale();
  const { reports } = await getStateForUser();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <GenerateReportButton label={t("generate")} />
      </div>

      {reports.length === 0 ? (
        <EmptyState title={t("empty")} icon={<CalendarDays className="size-6" />} />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <Card key={r.id}>
              <CardHeader>
                <div>
                  <CardTitle className="text-base">
                    {formatDate(r.weekStart, locale)}
                  </CardTitle>
                  <p className="mt-0.5 text-xs text-muted">
                    {r.repos.length ? r.repos.join(" · ") : "—"}
                  </p>
                </div>
                <Badge tone={r.active ? "success" : "muted"}>
                  {r.active ? t("activeStatus") : t("restStatus")}
                </Badge>
              </CardHeader>
              <CardBody className="space-y-5">
                <div>
                  <p className="text-xs font-medium text-muted">{t("totalActivity")}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-text">
                    {r.activity}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted">{t("summary")}</p>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text/90">
                    {r.summary}
                  </p>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  {[
                    [t("importantCommits"), r.importantCommits],
                    [t("completedFeatures"), r.completedFeatures],
                    [t("fixedIssues"), r.fixedIssues],
                    [t("achievements"), r.achievements],
                  ].map(([title, items]) =>
                    Array.isArray(items) && items.length ? (
                      <div key={title as string}>
                        <p className="text-xs font-medium text-muted">{title as string}</p>
                        <ul className="mt-2 space-y-1.5">
                          {(items as string[]).map((item) => (
                            <li
                              key={item}
                              className="flex gap-2 text-sm leading-relaxed text-text/90"
                            >
                              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent/70" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null,
                  )}
                </div>
                <div className="rounded-[10px] border border-border bg-surface/60 p-4">
                  <p className="text-xs font-medium text-muted">{t("motivation")}</p>
                  <p className="mt-1.5 text-sm text-text/90">{r.motivation}</p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
