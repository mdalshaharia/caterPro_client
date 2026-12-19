import type { LucideIcon } from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** §5.8 — eyebrow label, 24px mono value, caption, small icon top-right. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5 shadow-1">
      <div className="flex items-start justify-between gap-3">
        <Eyebrow>{label}</Eyebrow>
        {Icon && <Icon className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />}
      </div>
      <p className="mt-2 font-mono text-2xl font-medium tabular-nums tracking-[-0.01em] text-ink">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function StatsLoading() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading statistics">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          aria-hidden
          className="h-[104px] animate-pulse rounded-lg border border-line bg-surface-2"
        />
      ))}
    </div>
  );
}
