"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-24 text-center md:px-8">
      <Eyebrow>Something went wrong</Eyebrow>
      <h1 className="mt-3 text-2xl font-medium tracking-tight text-ink">We couldn’t load this page</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
        An unexpected error occurred. Please try again — if the problem continues, return to the home page.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className={buttonVariants.primary}>
          Try Again
        </button>
        <Link href="/" className={cn(buttonVariants.secondary)}>
          Return to Home
        </Link>
      </div>
    </section>
  );
}
