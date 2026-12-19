import Link from "next/link";
import { cn } from "@/lib/utils";

// §5.1 — three variants only. Height 40px (h-10), radius-sm (8px),
// 13px medium sentence-case text, hover lift + shadow-1, 2px accent focus ring.
const base =
  "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-5 text-[13px] font-medium tracking-[0.01em] transition-all duration-150 hover:-translate-y-px hover:shadow-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none";

export const buttonVariants = {
  primary: cn(base, "bg-accent text-accent-ink hover:brightness-95"),
  secondary: cn(
    base,
    "border border-ink/70 bg-transparent text-ink hover:bg-surface-2 hover:shadow-1",
  ),
  ghost: cn(
    base,
    "px-2 text-ink underline-offset-4 hover:-translate-y-0 hover:text-accent hover:underline hover:shadow-none",
  ),
};

export type ButtonVariant = keyof typeof buttonVariants;

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(buttonVariants[variant], className)}>
      {children}
    </Link>
  );
}
