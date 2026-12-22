import Image from "next/image";
import { cn } from "@/lib/utils";

/** §5.12 — CaterPro lockup: chef brand mark (public/chef-brand-log.png) +
    Geist 600 wordmark with terracotta dot. Same lockup in navbar, footer,
    auth pages and dashboard sidebar. The mark is black line art on
    transparency, so it is inverted on the dark (light-tone) footer. */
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
        "inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.03em]",
        tone === "dark" ? "text-ink" : "text-accent-ink",
        className,
      )}
    >
      <Image
        src="/chef-brand-log.png"
        alt=""
        width={32}
        height={32}
        priority
        className={cn("h-8 w-8 shrink-0 object-contain", tone === "light" && "invert")}
      />
      CaterPro<span className="-ml-2 text-accent">.</span>
    </span>
  );
}
