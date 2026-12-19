import { AlertTriangle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** §5.10 — failure view with retry. */
export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center rounded-lg border border-line bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-st-failed">
        <AlertTriangle className="h-5 w-5" strokeWidth={1.5} aria-hidden />
      </span>
      <p className="mt-4 text-[15px] font-medium text-ink">{title}</p>
      {message && <p className="mt-1 max-w-[44ch] text-sm leading-relaxed text-ink-2">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className={cn(buttonVariants.secondary, "mt-5")}>
          Try again
        </button>
      )}
    </div>
  );
}
