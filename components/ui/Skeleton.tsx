import { cn } from "@/lib/utils";

/** §5.10 — skeleton variants on --surface-2. */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface",
        className,
      )}
    >
      <div className="aspect-[4/3] w-full animate-pulse bg-surface-2" />
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="h-3 w-20 animate-pulse rounded-sm bg-surface-2" />
        <div className="h-4 w-2/3 animate-pulse rounded-sm bg-surface-2" />
        <div className="h-3 w-full animate-pulse rounded-sm bg-surface-2" />
        <div className="h-3 w-1/2 animate-pulse rounded-sm bg-surface-2" />
        <div className="mt-auto h-9 w-full animate-pulse rounded-sm bg-surface-2" />
      </div>
    </div>
  );
}

export function SkeletonTableRows({
  rows = 5,
  cols = 4,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} aria-hidden className="border-b border-line">
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c} className="px-4 py-3">
              <div className="h-3.5 animate-pulse rounded-sm bg-surface-2" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
