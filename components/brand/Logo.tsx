"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  /** Show the text fallback next to the image. */
  withWordmark?: boolean;
};

const LOGO_SRC = "/images/devfolio-logo.png";

/**
 * Reads /public/images/devfolio-logo.png. Until the official PNG is added,
 * renders a clean text placeholder — never a generated substitute icon.
 */
export function Logo({ className, withWordmark = true }: LogoProps) {
  const [missing, setMissing] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setMissing(false);
    };
    img.onerror = () => {
      if (!cancelled) setMissing(true);
    };
    img.src = LOGO_SRC;
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {!missing && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={LOGO_SRC}
          alt="Devfolio"
          onError={() => setMissing(true)}
          className={cn("h-8 w-auto object-contain", !withWordmark && "h-9")}
        />
      )}
      {missing && withWordmark && (
        <span className="font-display text-[15px] font-semibold tracking-tight text-text">
          devfolio<span className="text-accent">.</span>
        </span>
      )}
      {missing && !withWordmark && (
        <span className="font-display text-sm font-semibold tracking-tight text-text">
          df<span className="text-accent">.</span>
        </span>
      )}
    </span>
  );
}
