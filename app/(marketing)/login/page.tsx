import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { AuthForm } from "@/components/auth/AuthForm";
import { buttonClass } from "@/components/ui/Button";
import { safeInternalPath } from "@/lib/auth/safe-redirect";
import { getSessionUser } from "@/lib/supabase/server";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const t = await getTranslations("auth");
  const common = await getTranslations("common");
  const { next } = await searchParams;
  const nextPath = safeInternalPath(Array.isArray(next) ? next[0] : next);
  if (await getSessionUser()) redirect(nextPath);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between border-b border-border px-5 md:px-8">
        <Link href="/" aria-label="Devfolio home">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-text">
            {t("loginTitle")}
          </h1>
          <p className="mt-1.5 text-sm text-muted">{t("loginSubtitle")}</p>

          <div className="mt-7">
            <AuthForm mode="login" nextPath={nextPath} />
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            {t("noAccount")}{" "}
            <Link href="/register" className="text-accent hover:underline">
              {t("registerLink")}
            </Link>
          </p>
          <Link
            href="/"
            className={buttonClass("ghost", "sm", "mt-4 w-full")}
          >
            ← {common("back")}
          </Link>
        </div>
      </main>
    </div>
  );
}
