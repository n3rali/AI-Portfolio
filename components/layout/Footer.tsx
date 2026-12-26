import Link from "next/link";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/Logo";

export function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <Link href="/" aria-label="Devfolio home">
          <Logo />
        </Link>
        <nav aria-label={t("product")} className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <a href="#features" className="hover:text-text">{nav("features")}</a>
          <a href="#how-it-works" className="hover:text-text">{nav("howItWorks")}</a>
          <a href="#faq" className="hover:text-text">{nav("faq")}</a>
          <Link href="/login" className="hover:text-text">{nav("signIn")}</Link>
        </nav>
        <p className="text-xs text-muted">
          © {new Date().getFullYear()} Devfolio. {t("rights")}
        </p>
      </div>
    </footer>
  );
}
