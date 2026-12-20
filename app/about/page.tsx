import type { Metadata } from "next";
import Image from "next/image";
import { LayoutDashboard, Lock, ShieldCheck, Tags } from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us — CaterPro",
  description: "Learn how CaterPro connects customers with verified catering businesses.",
};

const NUMBERS = [
  { value: "100%", label: "Pay only after your event is completed" },
  { value: "6", label: "Steps from booking request to paid" },
  { value: "3", label: "Dashboards — customer, manager, admin" },
  { value: "0", label: "Hidden charges — one fixed price per person" },
];

const VALUES = [
  {
    icon: Tags,
    title: "Transparent pricing",
    text: "Every package shows a fixed price per person with its full menu. The server calculates your total — no quotes changing after the fact.",
  },
  {
    icon: ShieldCheck,
    title: "Verified partners",
    text: "Catering managers are approved by the platform admin, so every package on CaterPro comes from a checked, accountable business.",
  },
  {
    icon: Lock,
    title: "Pay after completion",
    text: "You pay only once your event is done and marked completed. Online payment opens at that point — never before.",
  },
  {
    icon: LayoutDashboard,
    title: "One place to manage it",
    text: "Customers track requests to paid; managers run packages and events; admins oversee the platform. No phone-tag or scattered messages.",
  },
];

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
      {/* Story block */}
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <Eyebrow>About CaterPro</Eyebrow>
          <h1 className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
            Catering, planned and paid — without the phone tag.
          </h1>
          <p className="mt-4 max-w-[58ch] leading-relaxed text-ink-2">
            CaterPro connects customers with professional catering businesses in one place: explore
            packages, review full menus, and manage bookings without chasing multiple quotes over
            phone calls and messages.
          </p>
          <p className="mt-4 max-w-[58ch] leading-relaxed text-ink-2">
            Catering businesses manage their packages, customer requests, and events through their
            own dashboard, while pricing stays fixed and transparent per person. Nothing is paid
            until the event is complete — a lifecycle both sides can follow step by step.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href="/packages" variant="primary">
              Explore Catering Services
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Talk to us
            </ButtonLink>
          </div>
        </div>
        <Reveal>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-2">
            <Image
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1200&auto=format&fit=crop"
              alt="A plated catering dinner setting"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </figure>
        </Reveal>
      </div>

      {/* Numbers strip */}
      <div className="mt-16 grid grid-cols-2 border-y border-line lg:grid-cols-4">
        {NUMBERS.map((item, i) => (
          <div
            key={item.label}
            className={cn(
              "border-line px-5 py-7",
              i % 2 === 1 && "border-l",
              i >= 2 && "border-t lg:border-t-0",
              i === 2 && "lg:border-l",
            )}
          >
            <p className="font-mono text-3xl font-light tabular-nums text-ink">{item.value}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Values grid */}
      <div className="mt-14">
        <Eyebrow>What we stand for</Eyebrow>
        <h2 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
          Built on clear prices and confirmed bookings
        </h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value, i) => (
            <Reveal key={value.title} delay={i * 0.06}>
              <div className="h-full bg-surface p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-accent">
                  <value.icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                </span>
                <h3 className="mt-4 text-[15px] font-medium text-ink">{value.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{value.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
