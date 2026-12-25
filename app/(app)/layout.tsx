import { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/layout/AppShell";
import { getStateForUser } from "@/lib/demo/store";

export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("sidebar");
  const state = await getStateForUser();
  const initials = state.profile.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell
      userInitials={initials}
      labels={{
        overview: t("overview"),
        projects: t("projects"),
        activity: t("activity"),
        insights: t("insights"),
        reports: t("reports"),
        portfolio: t("portfolio"),
        resume: t("resume"),
        settings: t("settings"),
      }}
    >
      {children}
    </AppShell>
  );
}
