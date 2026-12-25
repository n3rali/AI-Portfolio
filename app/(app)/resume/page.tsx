import { getTranslations } from "next-intl/server";
import { FileText } from "lucide-react";
import { ResumeEditor } from "@/components/resume/ResumeEditor";
import { EmptyState } from "@/components/ui/EmptyState";
import { getStateForUser } from "@/lib/demo/store";

export const instant = false;

export default async function ResumePage() {
  const t = await getTranslations("resume");
  const { resume } = await getStateForUser();

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-semibold tracking-tight text-text">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>

      {!resume.summary ? (
        <EmptyState title={t("empty")} icon={<FileText className="size-6" />} />
      ) : (
        <ResumeEditor initial={resume} />
      )}
    </div>
  );
}
