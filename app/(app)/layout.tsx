import { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/layout/AppShell";
import { getStateForUser, isDemoMode } from "@/lib/demo/store";
import { hasSupabaseEnv } from "@/lib/supabase/config";

export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("sidebar");
  const state = await getStateForUser();
  const demo = await isDemoMode();
  const canExitDemo = demo && hasSupabaseEnv();
  const initials = state.profile.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell
      userInitials={initials}
      isDemo={demo}
      canExitDemo={canExitDemo}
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
