import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ExternalLink, FolderGit2, Globe } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { Badge } from "@/components/ui/Badge";
import { getStateForUser } from "@/lib/demo/store";

export const instant = false;

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const state = await getStateForUser();

  if (username !== state.profile.username) {
    notFound();
  }

  const t = await getTranslations("public");
  const p = state.profile;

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

  const publicProjects = state.portfolio.filter((x) => x.isPublic);

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between px-5">
          <Link href="/" aria-label="Devfolio home">
            <Logo />
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto max-w-[1000px] px-5 py-12 md:py-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-4">
              {p.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.avatarUrl}
                  alt={p.fullName}
                  className="size-16 rounded-full object-cover"
                />
              ) : (
                <span className="inline-flex size-16 items-center justify-center rounded-full border border-border bg-card font-mono text-lg text-text">
                  {p.fullName
                    .split(" ")
                    .map((s) => s[0])
                    .join("")
                    .slice(0, 2)}
                </span>
              )}
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-text">
                  {p.fullName}
                </h1>
                <p className="mt-0.5 text-sm text-muted">{p.headline}</p>
                <p className="mt-0.5 font-mono text-xs text-muted">@{p.username}</p>
              </div>
            </div>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted">{p.bio}</p>
          </div>
        </div>

        <section className="mt-12">
          <h2 className="text-sm font-medium text-muted">{t("projects")}</h2>
          {publicProjects.length === 0 ? (
            <p className="mt-4 text-sm text-muted">—</p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {publicProjects.map((pr) => (
                <article
                  key={pr.id}
                  className="flex flex-col rounded-card border border-border bg-card p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-medium text-text">{pr.title}</h3>
                    <FolderGit2 className="size-4 shrink-0 text-muted" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pr.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {pr.technologies.map((tech) => (
                      <Badge key={tech} tone="muted">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4 text-xs">
                    {pr.githubUrl && (
                      <a
                        href={pr.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-muted hover:text-text"
                      >
                        {t("viewGithub")}
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                    {pr.demoUrl && (
                      <a
                        href={pr.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-muted hover:text-text"
                      >
                        {t("liveDemo")}
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-xs text-muted">
        {t("poweredBy")}
      </footer>
    </div>
  );
}
