import Link from "next/link";
import { useTranslations } from "next-intl";
import { LandingNav } from "@/components/layout/LandingNav";
import { Footer } from "@/components/layout/Footer";
import { CommitToResume } from "@/components/landing/CommitToResume";
import { Faq } from "@/components/landing/Faq";
import { buttonClass } from "@/components/ui/Button";

export const instant = false;

export default function LandingPage() {
  const hero = useTranslations("hero");
  const features = useTranslations("features");
  const how = useTranslations("how");
  const faq = useTranslations("faq");

  const featureItems = features.raw("items") as { title: string; text: string }[];
  const steps = how.raw("steps") as { title: string; text: string }[];

  return (
    <div className="flex min-h-full flex-col">
      <LandingNav />

      <main className="flex-1">
        <section className="mx-auto max-w-[1200px] px-5 pt-14 pb-20 md:px-8 md:pt-24 md:pb-28">
          <h1 className="max-w-[22ch] text-3xl leading-[1.15] font-semibold text-text [overflow-wrap:anywhere] sm:text-4xl md:text-5xl">
            {hero("title")}
          </h1>
          <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-muted md:text-lg">
            {hero("subtitle")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={buttonClass("primary", "lg")}>
              {hero("primary")}
            </Link>
            <a href="#how-it-works" className={buttonClass("secondary", "lg")}>
              {hero("secondary")}
            </a>
          </div>

          <div className="mt-14 md:mt-16">
            <CommitToResume />
          </div>
        </section>

        <section id="how-it-works" className="border-t border-border">
          <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-24">
            <h2 className="font-display text-2xl font-semibold text-text md:text-3xl">
              {how("title")}
            </h2>
            <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="border-t border-border pt-5">
                  <span className="font-display text-3xl font-semibold text-accent">{i + 1}</span>
                  <h3 className="mt-4 text-base font-medium text-text">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="border-t border-border bg-surface">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 md:grid-cols-[1fr_2fr] md:px-8 md:py-24">
            <h2 className="font-display text-2xl font-semibold text-text md:text-3xl">
              {features("title")}
            </h2>
            <dl className="grid gap-x-10 sm:grid-cols-2">
              {featureItems.map((f) => (
                <div key={f.title} className="border-b border-border py-5">
                  <dt className="text-base font-medium text-text">{f.title}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-muted">{f.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="faq" className="border-t border-border">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 md:grid-cols-[1fr_2fr] md:px-8 md:py-24">
            <h2 className="font-display text-2xl font-semibold text-text md:text-3xl">
              {faq("title")}
            </h2>
            <Faq />
          </div>
        </section>

        <section className="border-t border-border">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-16 md:flex-row md:items-center md:justify-between md:px-8">
            <p className="max-w-[40ch] font-display text-xl font-semibold text-text md:text-2xl">
              {hero("title")}
            </p>
            <Link href="/register" className={buttonClass("primary", "lg", "shrink-0")}>
              {hero("primary")}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
