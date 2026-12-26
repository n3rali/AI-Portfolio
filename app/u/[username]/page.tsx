import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ExternalLink, Globe } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { getPublicProfile } from "@/lib/data/public-profile";

export const instant = false;

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const data = await getPublicProfile(username);

  if (!data) notFound();

  const t = await getTranslations("public");
  const p = data.profile;

  if (!p.publicVisible) {
    const tu = await getTranslations("portfolio");
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <Globe className="size-8 text-muted" />
        <h1 className="mt-4 text-2xl font-semibold text-text">{tu("unavailable")}</h1>
        <p className="mt-2 text-sm text-muted">{tu("unavailableText")}</p>
        <Link href="/" className="mt-6 text-sm text-accent hover:underline">
          Devfolio
        </Link>
      </div>
    );
  }

  const publicProjects = data.projects.filter((x) => x.isPublic);
  const initials = p.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-[960px] items-center justify-between px-5">
          <Link href="/" aria-label="Devfolio home">
            <Logo />
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto max-w-[960px] px-5 py-14 md:py-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {p.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.avatarUrl} alt={p.fullName} className="size-20 rounded-full object-cover" />
          ) : (
            <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-accent font-display text-xl font-semibold text-accent-ink">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold text-text [overflow-wrap:anywhere] md:text-4xl">
              {p.fullName}
            </h1>
            <p className="mt-2 text-base text-muted">
              {p.headline}
              {p.headline && " — "}
              <span className="font-mono text-sm">@{p.username}</span>
            </p>
          </div>
        </div>
        {p.bio && (
          <p className="mt-8 max-w-[62ch] text-lg leading-relaxed text-text/90">{p.bio}</p>
        )}

        <section className="mt-16">
          <h2 className="border-b border-border pb-3 font-display text-lg font-semibold text-text">
            {t("projects")}
          </h2>
          {publicProjects.length === 0 ? (
            <p className="mt-6 text-sm text-muted">{t("empty")}</p>
          ) : (
            <div>
              {publicProjects.map((pr) => (
                <article
                  key={pr.id}
                  className="grid gap-4 border-b border-border py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10"
                >
                  <div>
                    <h3 className="font-display text-xl font-semibold text-text">{pr.title}</h3>
                    {pr.technologies.length > 0 && (
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {pr.technologies.join(", ")}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-4 text-sm">
                      {pr.githubUrl && (
                        <a
                          href={pr.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-accent hover:underline"
                        >
                          {t("viewGithub")}
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      )}
                      {pr.demoUrl && (
                        <a
                          href={pr.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-accent hover:underline"
                        >
                          {t("liveDemo")}
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="max-w-[62ch] text-base leading-relaxed text-text/90">{pr.description}</p>
                    {pr.achievements.length > 0 && (
                      <ul className="mt-5 space-y-2.5">
                        {pr.achievements.map((a) => (
                          <li key={a} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                            <span className="mt-[0.6em] h-[3px] w-3 shrink-0 bg-accent" aria-hidden="true" />
                            {a}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-xs text-muted">
        <Link href="/" className="hover:text-text">
          {t("poweredBy")}
        </Link>
      </footer>
    </div>
  );
}
