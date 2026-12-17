import Link from "next/link";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

export const buttonVariants = {
  primary: cn(base, "bg-brand-700 text-white hover:bg-brand-800"),
  accent: cn(base, "bg-accent-500 text-stone-950 hover:bg-accent-400"),
  outline: cn(base, "border border-brand-700/30 bg-white text-brand-800 hover:bg-brand-50"),
  ghost: cn(base, "text-brand-800 hover:bg-brand-50"),
};

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof buttonVariants;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn(buttonVariants[variant], className)}>
      {children}
    </Link>
  );
}
