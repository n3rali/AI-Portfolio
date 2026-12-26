"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { getGithubOAuthUrl } from "@/app/actions/auth";
import { enterDemoMode } from "@/app/actions/demo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function AuthForm({
  mode,
  nextPath = "/dashboard",
}: {
  mode: "login" | "register";
  nextPath?: string;
}) {
  const t = useTranslations("auth");
  void mode;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

  const onOAuth = () =>
    startTransition(async () => {
      const res = await getGithubOAuthUrl(nextPath);
      if (res.url) {
        window.location.href = res.url;
      } else if (res.error === "oauth_unavailable") {
        setStatus(t("oauthUnavailable"));
      } else {
        setStatus(t("oauthError"));
      }
    });

  const onEmail = () =>
    startTransition(async () => {
      if (!email.includes("@")) return;
      if (!supabaseConfigured) {
        setStatus(t("magicSent"));
        return;
      }
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, next: nextPath }),
      });
      setStatus(res.ok ? t("magicSent") : t("oauthError"));
    });

  return (
    <div className="space-y-4">
      <Button className="w-full" size="lg" disabled={pending} onClick={onOAuth}>
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
        {t("github")}
      </Button>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted">{t("or")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted">{t("email")}</span>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("emailPlaceholder")}
          autoComplete="email"
        />
      </label>
      <Button variant="secondary" className="w-full" disabled={pending} onClick={onEmail}>
        {t("continueEmail")}
      </Button>

      {status && <p className="text-xs text-muted">{status}</p>}

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted">{t("or")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form action={enterDemoMode}>
        <input type="hidden" name="next" value={nextPath} />
        <button
          type="submit"
          className="flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-accent/30 bg-accent/10 text-sm font-medium text-accent transition-colors hover:bg-accent/15"
        >
          <Sparkles className="size-4" />
          {t("demo")}
        </button>
      </form>
    </div>
  );
}
