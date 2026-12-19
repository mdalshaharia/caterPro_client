import { cn } from "@/lib/utils";

/** §4/§5.3 — 10.5px uppercase tracked label, optional leading numeral ("01 —"). */
export function Eyebrow({
  numeral,
  className,
  children,
}: {
  numeral?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted",
        className,
      )}
    >
      {numeral && <span className="font-mono font-light tracking-normal">{numeral} —</span>}
      {children}
    </span>
  );
}
