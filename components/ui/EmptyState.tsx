import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** §5.10 — empty view: hairline surface panel, optional icon, title, copy, action. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-lg border border-line bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      {Icon && (
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-muted">
          <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
        </span>
      )}
      <p className="mt-4 text-[15px] font-medium text-ink">{title}</p>
      {description && (
        <p className="mt-1 max-w-[44ch] text-sm leading-relaxed text-ink-2">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
