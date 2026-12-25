import { BarChart3, FileText, GitBranch, Newspaper, Sparkles, UserSquare2 } from "lucide-react";

const icons = [GitBranch, Sparkles, BarChart3, Newspaper, UserSquare2, FileText];

export function FeatureIcon({ index }: { index: number }) {
  const Icon = icons[index % icons.length];
  return (
    <span className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-accent">
      <Icon className="size-5" />
    </span>
  );
}
