import { getTranslations } from "next-intl/server";
import { Sparkles } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { AnalyzeButton } from "@/components/insights/AnalyzeButton";
import { getStateForUser } from "@/lib/demo/store";
import type { DemoAnalysis } from "@/lib/demo/types";

export const instant = false;

function Section({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="text-xs font-medium text-muted">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-relaxed text-text/90">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent/70" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function InsightsPage() {
  const t = await getTranslations("insights");
  const { repositories, analyses } = await getStateForUser();
  const tracked = repositories.filter((r) => r.tracked);

  const analysisFor = (repoId: string): DemoAnalysis | undefined =>
    analyses.find((a) => a.repoId === repoId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      {tracked.length === 0 ? (
        <EmptyState
          title={t("empty")}
          icon={<Sparkles className="size-6" />}
        />
      ) : (
        <div className="space-y-4">
          {tracked.map((repo) => {
            const analysis = analysisFor(repo.id);
            return (
              <Card key={repo.id}>
                <CardHeader>
                  <div>
                    <CardTitle className="text-base">{repo.name}</CardTitle>
                    <p className="mt-0.5 font-mono text-xs text-muted">
                      {repo.fullName}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge tone={analysis?.provider === "ai" ? "accent" : "muted"}>
                      {analysis ? t("label") : t("notRun")}
                    </Badge>
                    <AnalyzeButton
                      repoId={repo.id}
                      label={t("analyze")}
                      analyzingLabel={t("analyzing")}
                    />
                  </div>
                </CardHeader>
                <CardBody>
                  {analysis ? (
                    <div className="space-y-5">
                      <div>
                        <p className="text-xs font-medium text-muted">{t("summary")}</p>
                        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-text/90">
                          {analysis.summary}
                        </p>
                      </div>
                      <div className="grid gap-5 md:grid-cols-2">
                        <Section title={t("objectives")} items={analysis.objectives} />
                        <Section title={t("technologies")} items={analysis.technologies} />
                        <Section title={t("features")} items={analysis.features} />
                        <Section title={t("contributions")} items={analysis.contributions} />
                        <Section title={t("milestones")} items={analysis.milestones} />
                        <Section title={t("achievements")} items={analysis.achievements} />
                        <Section title={t("resumeBullets")} items={analysis.resumeBullets} />
                        <Section title={t("skills")} items={analysis.skills} />
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted">{t("notRun")}</p>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
