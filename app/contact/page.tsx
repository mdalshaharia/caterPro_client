import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = {
  title: "Contact Us — CaterPro",
  description: "Get in touch with CaterPro about bookings, partnerships, or support.",
};

const INFO_CARDS = [
  { icon: MapPin, title: "Visit us", value: "Dhaka, Bangladesh" },
  { icon: Phone, title: "Call us", value: "+880 1XXX-XXXXXX" },
  { icon: Mail, title: "Email us", value: "hello@caterpro.example" },
];

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
      <Eyebrow>Contact</Eyebrow>
      <h1 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
        Talk to the CaterPro team
      </h1>
      <p className="mt-3 max-w-[58ch] leading-relaxed text-ink-2">
        Questions about a booking, a payment, or becoming a catering partner? Send a message and
        we will reply by email.
      </p>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <ul className="space-y-4">
            {INFO_CARDS.map((card) => (
              <li key={card.title} className="flex items-center gap-4 rounded-lg border border-line bg-surface p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent">
                  <card.icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                </span>
                <span>
                  <span className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
                    {card.title}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-ink">{card.value}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed text-muted">
            Catering businesses interested in partnering with CaterPro can also reach out through
            the form — choose “Become a catering partner” as the subject.
          </p>

          {/* Map placeholder (§7.5) — replaces with an embedded map in production hosting. */}
          <div
            className="flex aspect-[16/9] flex-col items-center justify-center gap-2 rounded-lg border border-line bg-surface-2 text-center"
            role="img"
            aria-label="Map placeholder: CaterPro is based in Dhaka, Bangladesh"
          >
            <MapPin className="h-6 w-6 text-accent" aria-hidden />
            <p className="text-sm font-medium text-ink">Dhaka, Bangladesh</p>
            <p className="text-xs text-muted">Serving events across the city</p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
