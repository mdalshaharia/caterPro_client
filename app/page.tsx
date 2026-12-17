import { ArrowRight, CalendarCheck2, Search, Sparkles, UtensilsCrossed } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const steps = [
  { icon: Search, title: "Explore packages", text: "Browse catering packages with menus and per-person pricing." },
  { icon: CalendarCheck2, title: "Submit your event", text: "Booking requests carry a fixed, transparent total — no negotiation." },
  { icon: Sparkles, title: "Confirm & enjoy", text: "The caterer confirms, prepares, and completes your event." },
];

export default function HomePage() {
  return (
    <>
      <section className="bg-brand-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium">
            <UtensilsCrossed className="h-4 w-4 text-accent-400" aria-hidden />
            Weddings · Corporate · Birthdays · Family gatherings
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Great catering for your event, without the runaround.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-brand-100/90">
            Compare verified catering packages with clear per-person pricing and full menus, then book in a few steps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/packages" variant="accent">
              Explore Catering Services <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/contact" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10">
              Become a Catering Partner
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-brand-900">How CaterPro Works</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {steps.map((step) => (
            <article key={step.title} className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <step.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold text-brand-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
