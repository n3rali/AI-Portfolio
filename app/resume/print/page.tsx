import { getStateForUser } from "@/lib/demo/store";
import { ResumePrintView } from "@/components/resume/ResumePrintView";

export const instant = false;

export default async function ResumePrintPage() {
  const { resume } = await getStateForUser();
  return <ResumePrintView resume={resume} />;
}
