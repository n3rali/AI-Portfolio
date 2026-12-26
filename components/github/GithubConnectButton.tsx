"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { GitBranch } from "lucide-react";
import { getGithubOAuthUrl } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";

export function GithubConnectButton({
  label,
  nextPath = "/dashboard/projects",
  size = "sm",
  variant = "primary",
}: {
  label: string;
  nextPath?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const t = useTranslations("auth");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size={size}
        variant={variant}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const res = await getGithubOAuthUrl(nextPath);
            if (res.url) {
              window.location.assign(res.url);
              return;
            }
            setError(
              res.error === "oauth_unavailable"
                ? t("oauthUnavailable")
                : t("oauthError"),
            );
          })
        }
      >
        <GitBranch className="size-4" />
        {label}
      </Button>
      {error && (
        <span className="max-w-[260px] text-right text-[11px] text-red-400">
          {error}
        </span>
      )}
    </div>
  );
}
