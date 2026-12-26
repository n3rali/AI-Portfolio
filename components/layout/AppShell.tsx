"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  BarChart3,
  Briefcase,
  ChevronRight,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { exitDemoMode } from "@/app/actions/demo";

export type ShellLabels = {
  overview: string;
  projects: string;
  activity: string;
  insights: string;
  reports: string;
  portfolio: string;
  resume: string;
  settings: string;
};

const nav: { href: string; icon: typeof LayoutDashboard; label: keyof ShellLabels }[] = [
  { href: "/dashboard", icon: LayoutDashboard, label: "overview" },
  { href: "/dashboard/projects", icon: FolderGit2, label: "projects" },
  { href: "/dashboard/activity", icon: Activity, label: "activity" },
  { href: "/dashboard/insights", icon: Sparkles, label: "insights" },
  { href: "/dashboard/reports", icon: BarChart3, label: "reports" },
  { href: "/portfolio", icon: Briefcase, label: "portfolio" },
  { href: "/resume", icon: FileText, label: "resume" },
  { href: "/settings", icon: Settings, label: "settings" },
];

export function AppShell({
  children,
  labels,
  userInitials = "DF",
  isDemo = true,
  canExitDemo = false,
}: {
  children: ReactNode;
  labels: ShellLabels;
  userInitials?: string;
  isDemo?: boolean;
  canExitDemo?: boolean;
}) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/" aria-label="Devfolio home" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted md:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-accent/10 font-medium text-text"
                  : "text-muted hover:bg-card hover:text-text",
              )}
            >
              <Icon className={cn("size-4", active && "text-accent")} />
              {labels[item.label]}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-3 py-3">
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-muted hover:bg-card"
        >
          {t("dashboard")}
          <ChevronRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-surface/40 md:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72 border-r border-border bg-bg">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-bg/85 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-text md:hidden"
            >
              <Menu className="size-4" />
            </button>
            {isDemo && (
              <>
                <Badge tone="warning" title="Demo mode">
                  {t("demoBadge")}
                </Badge>
                {canExitDemo && (
                  <form action={exitDemoMode}>
                    <button
                      type="submit"
                      className="text-xs text-muted underline-offset-4 transition-colors hover:text-text hover:underline"
                    >
                      {t("exitDemo")}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              href="/settings"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card font-mono text-xs text-text"
              aria-label="Profile"
            >
              {userInitials}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
