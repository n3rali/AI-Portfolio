import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";

export function Faq() {
  const t = useTranslations("faq");
  const items = t.raw("items") as { q: string; a: string }[];

  return (
    <div className="divide-y divide-border rounded-card border border-border bg-card">
      {items.map((item, i) => (
        <details key={item.q} className="group px-5 py-4" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-text [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}
