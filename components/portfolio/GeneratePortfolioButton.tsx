"use client";

import { useTransition } from "react";
import { generatePortfolio } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/Button";

export function GeneratePortfolioButton({ label }: { label: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={pending}
      onClick={() => startTransition(async () => { await generatePortfolio(); })}
    >
      {label}
    </Button>
  );
}
