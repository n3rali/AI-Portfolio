"use client";

import { useState, useTransition } from "react";
import { generateWeeklyReport } from "@/app/actions/reports";
import { Button } from "@/components/ui/Button";

export function GenerateReportButton({ label }: { label: string }) {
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
            const res = await generateWeeklyReport();
            if (!res.ok) setError(res.error ?? "Error");
          })
        }
      >
        {label}
      </Button>
      {error && <span className="text-[11px] text-red-400">{error}</span>}
    </div>
  );
}
