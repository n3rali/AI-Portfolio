"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleTracked } from "@/app/actions/demo";
import { Button } from "@/components/ui/Button";

export function TrackToggle({
  repoId,
  tracked,
  label,
}: {
  repoId: string;
  tracked: boolean;
  label: string;
}) {
  const common = useTranslations("common");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="sm"
        variant={tracked ? "secondary" : "primary"}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(false);
            const res = await toggleTracked(repoId);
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
