import { getTranslations } from "next-intl/server";
import { ResumeEditor } from "@/components/resume/ResumeEditor";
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

      <ResumeEditor initial={resume} />
    </div>
  );
}
