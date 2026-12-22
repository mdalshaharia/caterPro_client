"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

/**
 * Contact form: stores the message via POST /api/contact (server validates and
 * persists it), then confirms by toast and resets the form.
 */
export function ContactForm() {
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setPending(true);
    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: String(data.get("name") ?? "").trim(),
          email: String(data.get("email") ?? "").trim(),
          subject: String(data.get("subject") ?? "General enquiry"),
          message: String(data.get("message") ?? "").trim(),
        }),
      });
      toast.success("Thanks for reaching out — we have received your message and will reply by email soon.");
      form.reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your message. Please try again.");
    } finally {
      setPending(false);
    }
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
      <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
        <Send className="h-4 w-4" aria-hidden /> {pending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
