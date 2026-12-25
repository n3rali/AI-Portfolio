import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export const instant = false;

export default async function NotFound() {
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 text-2xl font-semibold text-text">{t("notFound")}</h1>
      <p className="mt-2 text-sm text-muted">{t("notFoundText")}</p>
      <Link href="/" className={buttonClass("secondary", "md", "mt-6")}>
        {t("back")}
      </Link>
    </div>
  );
}
