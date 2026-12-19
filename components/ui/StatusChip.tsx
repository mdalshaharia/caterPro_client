import { cn } from "@/lib/utils";

export type StatusTone =
  | "pending"
  | "confirmed"
  | "preparation"
  | "progress"
  | "completed"
  | "paid"
  | "failed"
  | "refunded";

/** §3/§5.2 — chip in the status token colour: ~12% tint bg, full-colour text, ~30% border. */
const TONE_VAR: Record<StatusTone, string> = {
  pending: "var(--st-pending)",
  confirmed: "var(--st-confirmed)",
  preparation: "var(--st-prep)",
  progress: "var(--st-progress)",
  completed: "var(--st-completed)",
  paid: "var(--st-paid)",
  failed: "var(--st-failed)",
  refunded: "var(--st-refunded)",
};

export function StatusChip({
  tone,
  className,
  children,
}: {
  tone: StatusTone;
  className?: string;
  children: React.ReactNode;
}) {
  const color = TONE_VAR[tone];
  return (
    <span
      style={{
        color,
        backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
        borderColor: `color-mix(in srgb, ${color} 30%, transparent)`,
      }}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.14em]",
        className,
      )}
    >
      {children}
    </span>
  );
}
