"use client";

import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Newsletter signup (UI only per PRD) with inline confirmation feedback. */
export function NewsletterForm() {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p role="status" className="mt-4 rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-sm text-accent-ink">
        Thanks for subscribing — you will hear from us soon.
      </p>
    );
  }

  return (
    <form
      className="mt-4 flex gap-2"
      aria-label="Newsletter signup"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <input
        id="newsletter-email"
        type="email"
        required
        placeholder="Your email"
        className="h-10 min-w-0 flex-1 rounded-sm border border-white/20 bg-white/5 px-3 text-sm text-accent-ink placeholder:text-accent-ink/40 focus:outline-none focus:ring-2 focus:ring-accent"
      />
      <button type="submit" className={cn(buttonVariants.primary, "h-10 shrink-0 px-4")}>
        Subscribe
      </button>
    </form>
  );
}
