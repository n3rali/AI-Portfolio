import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Briefcase } from "lucide-react";
import { PortfolioProjectCard } from "@/components/portfolio/ProjectCard";
import { GeneratePortfolioButton } from "@/components/portfolio/GeneratePortfolioButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClass } from "@/components/ui/Button";
import { getStateForUser } from "@/lib/demo/store";

export const instant = false;

export default async function PortfolioPage() {
  const t = await getTranslations("portfolio");
  const { portfolio, profile } = await getStateForUser();
  const publicCount = portfolio.filter((p) => p.isPublic).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <GeneratePortfolioButton label={t("generate")} />
          <Link
            href={`/u/${profile.username}`}
            className={buttonClass("primary", "sm")}
          >
            {t("publicProfile")}
          </Link>
        </div>
      </div>

      {portfolio.length === 0 ? (
        <EmptyState title={t("noProjects")} icon={<Briefcase className="size-6" />} />
      ) : (
        <>
          <p className="text-xs text-muted">
            {publicCount}/{portfolio.length} · {t("visibility")}:{" "}
            {publicCount > 0 ? t("public") : t("private")}
          </p>
          <div className="space-y-4">
            {portfolio.map((p) => (
              <PortfolioProjectCard key={p.id} project={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
