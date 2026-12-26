"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { RefreshCw } from "lucide-react";
import { syncGithub } from "@/app/actions/github";
import { Button } from "@/components/ui/Button";

export function SyncGithubButton({ label }: { label: string }) {
  const t = useTranslations("projects");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setMessage(null);
            setError(false);
            const res = await syncGithub();
            if (res.ok) {
              if (res.failedRepositories > 0) {
                setError(true);
                setMessage(
                  `${t("syncPartial")} · ${res.failedRepositories}`,
                );
              } else {
                setMessage(
                  `${t("syncDone")} · ${res.commits + res.pullRequests}`,
                );
              }
              router.refresh();
              return;
            }
            setError(true);
            if (res.error === "github_not_connected") {
              setMessage(t("connectFirst"));
            } else if (res.error === "rate_limited") {
              setMessage(t("rateLimited"));
            } else if (res.error === "demo") {
              setMessage(t("demoNote"));
            } else {
              setMessage(t("syncError"));
            }
          })
        }
      >
        <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} />
        {pending ? t("syncing") : label}
      </Button>
      {message && (
        <span
          className={`max-w-[260px] text-right text-[11px] ${
            error ? "text-red-400" : "text-muted"
          }`}
        >
          {message}
        </span>
      )}
    </div>
  );
}
