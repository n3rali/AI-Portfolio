"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowLeft, Printer } from "lucide-react";
import { HarvardResume } from "@/components/resume/HarvardResume";
import { buttonClass } from "@/components/ui/Button";
import type { DemoResume } from "@/lib/demo/types";

export function ResumePrintView({ resume }: { resume: DemoResume }) {
  const t = useTranslations("resume");
  const common = useTranslations("common");

  useEffect(() => {
    const timer = window.setTimeout(() => window.print(), 500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="resume-print-page min-h-screen bg-neutral-200 px-4 py-6 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-4 flex max-w-[816px] items-center justify-between gap-3">
        <Link
          href="/resume"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-700 hover:text-neutral-950"
        >
          <ArrowLeft className="size-4" />
          {common("back")}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className={buttonClass("primary", "sm")}
        >
          <Printer className="size-3.5" />
          {t("print")}
        </button>
      </div>
      <HarvardResume resume={resume} />
    </div>
  );
}
