import Link from "next/link";
import { useTranslations } from "next-intl";
import { Globe, MessageCircle, Send } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");

  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <Link href="/" aria-label="Devfolio home">
            <Logo />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Turn Your Work Into Your Worth.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[Globe, MessageCircle, Send].map((Icon, i) => (
              <span
                key={i}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted"
                aria-hidden="true"
              >
                <Icon className="size-4" />
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-muted">{t("product")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href="#features" className="text-text/80 hover:text-text">
                {nav("features")}
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="text-text/80 hover:text-text">
                {nav("howItWorks")}
              </a>
            </li>
            <li>
              <a href="#pricing" className="text-text/80 hover:text-text">
                {nav("pricing")}
              </a>
            </li>
            <li>
              <a href="#faq" className="text-text/80 hover:text-text">
                {nav("faq")}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium text-muted">{t("company")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <span className="text-muted">{t("about")}</span>
            </li>
            <li>
              <span className="text-muted">{t("careers")}</span>
            </li>
            <li>
              <span className="text-muted">{t("blog")}</span>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium text-muted">{t("legal")}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <span className="text-muted">{t("privacy")}</span>
            </li>
            <li>
              <span className="text-muted">{t("terms")}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-5 text-xs text-muted md:px-8">
          <span>
            © {new Date().getFullYear()} Devfolio. {t("rights")}
          </span>
        </div>
      </div>
    </footer>
  );
}
