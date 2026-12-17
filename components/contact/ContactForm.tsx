"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

/**
 * Contact form (UI only per PRD — there is no contact-message backend in scope).
 * Submission shows an in-page confirmation instead of navigating away.
 */
export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(false);
    setPending(true);
    // Brief simulated send; swap for an API/email call if a backend is added later.
    window.setTimeout(() => {
      setPending(false);
      setSent(true);
      e.currentTarget.reset();
    }, 500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
      <h2 className="font-semibold text-brand-900">Send us a message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1 block text-sm font-medium text-stone-700">Your name</label>
          <input id="contact-name" name="name" required autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1 block text-sm font-medium text-stone-700">Email</label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-subject" className="mb-1 block text-sm font-medium text-stone-700">Subject</label>
        <select id="contact-subject" name="subject" className={inputClass} defaultValue="General enquiry">
          <option>General enquiry</option>
          <option>Booking help</option>
          <option>Become a catering partner</option>
          <option>Payment question</option>
          <option>Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1 block text-sm font-medium text-stone-700">Message</label>
        <textarea id="contact-message" name="message" required rows={5} className={inputClass} placeholder="How can we help?" />
      </div>
      {sent && (
        <p role="status" className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Thanks for reaching out — we have received your message and will reply by email soon.
        </p>
      )}
      <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
        <Send className="h-4 w-4" aria-hidden /> {pending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
