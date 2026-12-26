import { useTranslations } from "next-intl";
import { GitCommitHorizontal } from "lucide-react";

type Example = { repo: string; commit: string; bullet: string; mark: string };

/** Hero centerpiece: real commit messages beside the résumé bullets Devfolio writes from them. */
export function CommitToResume() {
  const t = useTranslations("hero");
  const examples = t.raw("examples") as Example[];

  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-surface">
      <div className="hidden grid-cols-[minmax(0,5fr)_minmax(0,7fr)] border-b border-border px-6 py-3 text-xs text-muted md:grid">
        <span>{t("commitLabel")}</span>
        <span className="pl-8">{t("bulletLabel")}</span>
      </div>
      <ul>
        {examples.map((e, i) => {
          const at = e.bullet.indexOf(e.mark);
          return (
            <li
              key={e.repo}
              className="grid gap-3 border-b border-border px-6 py-5 last:border-b-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-0"
            >
              <div className="flex min-w-0 items-start gap-3 font-mono text-[13px]">
                <GitCommitHorizontal className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-muted">{e.repo}</p>
                  <p className="mt-0.5 text-text">{e.commit}</p>
                </div>
              </div>
              <p className="text-[15px] leading-relaxed text-text md:border-l md:border-border md:pl-8">
                {e.bullet.slice(0, at)}
                <mark className="highlight" style={{ animationDelay: `${400 + i * 350}ms` }}>
                  {e.mark}
                </mark>
                {e.bullet.slice(at + e.mark.length)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
