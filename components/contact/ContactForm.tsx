"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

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
    <form onSubmit={handleSubmit} className="space-y-5 rounded-lg border border-line bg-surface p-6">
      <h2 className="text-base font-medium text-ink">Send us a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Your name
          </label>
          <input id="contact-name" name="name" required autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelClass}>
            Email
          </label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-subject" className={labelClass}>
          Subject
        </label>
        <select id="contact-subject" name="subject" className={inputClass} defaultValue="General enquiry">
          <option>General enquiry</option>
          <option>Booking help</option>
          <option>Become a catering partner</option>
          <option>Payment question</option>
          <option>Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          className={textareaClass}
          placeholder="How can we help?"
        />
      </div>
      {sent && (
        <p role="status" className="rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-olive">
          Thanks for reaching out — we have received your message and will reply by email soon.
        </p>
      )}
      <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
        <Send className="h-4 w-4" aria-hidden /> {pending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
