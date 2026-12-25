import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { LandingNav } from "@/components/layout/LandingNav";
import { Footer } from "@/components/layout/Footer";
import { ProductPreview } from "@/components/landing/ProductPreview";
import { FeatureIcon } from "@/components/landing/FeatureIcon";
import { Faq } from "@/components/landing/Faq";
import { buttonClass } from "@/components/ui/Button";

export const instant = false;
import { Badge } from "@/components/ui/Badge";

export default function LandingPage() {
  const hero = useTranslations("hero");
  const problem = useTranslations("problem");
  const solution = useTranslations("solution");
  const features = useTranslations("features");
  const how = useTranslations("how");
  const pricing = useTranslations("pricing");
  const nav = useTranslations("nav");
  const faq = useTranslations("faq");

  const problems = problem.raw("items") as { title: string; text: string }[];
  const featureItems = features.raw("items") as { title: string; text: string }[];
  const steps = how.raw("steps") as { title: string; text: string }[];
  const plans = pricing.raw("plans") as {
    name: string;
    price: string;
    features: string[];
    cta: string;
  }[];

  return (
    <div className="flex min-h-full flex-col">
      <LandingNav />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(99,102,241,0.13),transparent_70%)]"
          />
          <div className="mx-auto max-w-[1200px] px-5 pt-16 pb-20 md:px-8 md:pt-24 md:pb-28">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="animate-rise text-4xl font-semibold tracking-tight text-text sm:text-5xl md:text-6xl">
                {hero("title")}
              </h1>
              <p className="animate-rise mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
                {hero("subtitle")}
              </p>
              <div className="animate-rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register" className={buttonClass("primary", "lg")}>
                  {hero("primary")}
                  <ArrowRight className="size-4" />
                </Link>
                <a href="#features" className={buttonClass("secondary", "lg")}>
                  {hero("secondary")}
                </a>
              </div>
            </div>

            <div className="animate-rise mx-auto mt-14 max-w-5xl [animation-delay:120ms]">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Problem */}
        <section id="problem" className="border-t border-border/60">
          <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-24">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
                {problem("title")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {problem("subtitle")}
              </p>
            </div>
            <div className="mt-10 grid gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
              {problems.map((p) => (
                <div key={p.title} className="bg-card p-5">
                  <Minus className="size-4 text-muted" />
                  <h3 className="mt-3 text-sm font-medium text-text">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {p.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Solution */}
        <section id="solution" className="border-t border-border/60 bg-surface/30">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 md:grid-cols-2 md:items-center md:px-8 md:py-24">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
                {solution("title")}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
                {solution("text")}
              </p>
              <Link
                href="/register"
                className={buttonClass("secondary", "md", "mt-7")}
              >
                {hero("primary")}
                <Plus className="size-4" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {[
                ["taskflow", "Add JWT authentication", "AI achievement"],
                ["studytracker", "Fix database synchronization", "AI achievement"],
                ["campus-notes", "Improve API error handling", "AI achievement"],
              ].map(([repo, commit, tag]) => (
                <div
                  key={repo}
                  className="flex items-center gap-3 rounded-[10px] border border-border bg-card px-4 py-3"
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="font-mono text-xs text-muted">{repo}</span>
                  <span className="truncate text-sm text-text">{commit}</span>
                  <Badge tone="accent" className="ml-auto shrink-0">
                    {tag}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-border/60">
          <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-24">
            <h2 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
              {features("title")}
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featureItems.map((f, i) => (
                <div
                  key={f.title}
                  className="rounded-card border border-border bg-card p-5"
                >
                  <FeatureIcon index={i} />
                  <h3 className="mt-4 text-base font-medium text-text">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {f.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-t border-border/60 bg-surface/30"
        >
          <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-24">
            <h2 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
              {how("title")}
            </h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="relative">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-8 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-mono text-xs text-accent">
                      {i + 1}
                    </span>
                    {i < steps.length - 1 && (
                      <span className="hidden h-px flex-1 bg-border md:block" />
                    )}
                  </div>
                  <h3 className="mt-4 text-base font-medium text-text">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {s.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-border/60">
          <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 md:py-24">
            <h2 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
              {pricing("title")}
            </h2>
            <p className="mt-3 text-sm text-muted">{pricing("note")}</p>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {plans.map((plan, i) => (
                <div
                  key={plan.name}
                  className={`relative flex flex-col rounded-card border p-6 ${
                    i === 1
                      ? "border-accent/50 bg-card"
                      : "border-border bg-card"
                  }`}
                >
                  {i === 1 && (
                    <Badge tone="accent" className="absolute top-5 right-5">
                      Popular
                    </Badge>
                  )}
                  <p className="text-sm font-medium text-text">{plan.name}</p>
                  <p className="mt-4 flex items-baseline gap-1">
                    <span className="font-mono text-4xl font-semibold tracking-tight text-text">
                      {plan.price}
                    </span>
                    <span className="text-sm text-muted">
                      {pricing("perMonth")}
                    </span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-text/90">
                        <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/register"
                    className={buttonClass(
                      i === 1 ? "primary" : "secondary",
                      "md",
                      "mt-7",
                    )}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-border/60 bg-surface/30">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-8 md:py-24">
            <h2 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
              {faq("title")}
            </h2>
            <Faq />
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border/60">
          <div className="mx-auto max-w-[1200px] px-5 py-20 text-center md:px-8">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-text md:text-4xl">
              {hero("title")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted">
              {solution("text")}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className={buttonClass("primary", "lg")}>
                {hero("primary")}
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/login" className={buttonClass("ghost", "lg")}>
                {nav("signIn")}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
