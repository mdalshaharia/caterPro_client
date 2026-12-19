"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">Something went wrong</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-900">We couldn’t load this page</h1>
      <p className="mx-auto mt-3 max-w-md text-stone-600">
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
