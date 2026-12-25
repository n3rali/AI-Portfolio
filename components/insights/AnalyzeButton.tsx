"use client";

import { useState, useTransition } from "react";
import { analyzeRepo } from "@/app/actions/analyze";
import { Button } from "@/components/ui/Button";

export function AnalyzeButton({
  repoId,
  label,
  analyzingLabel,
}: {
  repoId: string;
  label: string;
  analyzingLabel: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const res = await analyzeRepo(repoId);
            if (!res.ok) setError(res.error ?? "Error");
          })
        }
      >
        {pending ? analyzingLabel : label}
      </Button>
      {error && <span className="text-[11px] text-red-400">{error}</span>}
    </div>
  );
}
