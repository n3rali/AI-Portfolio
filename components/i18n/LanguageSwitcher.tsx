"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { setLocale } from "@/app/actions/locale";
import { isLocale, localeNames, type Locale } from "@/lib/i18n/locale";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const current = useLocale();
  const [pending, startTransition] = useTransition();

  return (
    <label className={cn("relative inline-flex items-center", className)}>
      <Languages className="pointer-events-none absolute left-2.5 size-4 text-muted" />
      <span className="sr-only">Language</span>
      <select
        value={current}
        disabled={pending}
        onChange={(e) =>
          startTransition(() => {
            const next = e.target.value;
            if (isLocale(next)) void setLocale(next);
          })
        }
        className="h-9 cursor-pointer appearance-none rounded-lg border border-border bg-card py-0 pr-2 pl-8 text-[13px] text-text transition-colors hover:border-accent/50 focus:border-accent focus:outline-none"
      >
        {(Object.keys(localeNames) as Locale[]).map((l) => (
          <option key={l} value={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
