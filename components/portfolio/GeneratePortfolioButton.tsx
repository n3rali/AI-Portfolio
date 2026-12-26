"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { generatePortfolio } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/Button";

export function GeneratePortfolioButton({ label }: { label: string }) {
  const common = useTranslations("common");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        variant="secondary"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(false);
            const res = await generatePortfolio();
            if (!res.ok) setError(true);
          })
        }
      >
        {label}
      </Button>
      {error && <span className="text-[11px] text-red-400">{common("error")}</span>}
    </div>
  );
}
