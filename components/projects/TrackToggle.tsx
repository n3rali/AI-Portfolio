"use client";

import { useTransition } from "react";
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
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant={tracked ? "secondary" : "primary"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await toggleTracked(repoId);
        })
      }
    >
      {label}
    </Button>
  );
}
