"use client";

import { useState } from "react";

/** Newsletter signup (UI only per PRD) with inline confirmation feedback. */
export function NewsletterForm() {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p role="status" className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-sm text-brand-50">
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
        className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-brand-100/60 focus:outline-none focus:ring-2 focus:ring-accent-400"
      />
      <button type="submit" className="rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-stone-950 transition-colors hover:bg-accent-400">
        Subscribe
      </button>
    </form>
  );
}
