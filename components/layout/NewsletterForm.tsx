"use client";

import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Newsletter signup (UI only per PRD) with toast confirmation feedback. */
export function NewsletterForm() {
  return (
    <form
      className="mt-4 flex gap-2"
      aria-label="Newsletter signup"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        toast.success("Thanks for subscribing — you will hear from us soon.");
        form.reset();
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
