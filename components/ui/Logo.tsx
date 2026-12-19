import { cn } from "@/lib/utils";

/** §5.12 — CaterPro wordmark (Geist 600, tracking -0.03em) + terracotta dot.
    Same lockup in navbar, footer, auth pages and dashboard sidebar. */
export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-[17px] font-semibold tracking-[-0.03em]",
        tone === "dark" ? "text-ink" : "text-accent-ink",
        className,
      )}
    >
      CaterPro<span className="text-accent">.</span>
    </span>
  );
}
