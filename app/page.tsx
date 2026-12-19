import { Suspense } from "react";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CreditCard,
  HandCoins,
  LayoutGrid,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { API_URL } from "@/lib/config";
import type { CateringPackage, Category, Review } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { HeroDish } from "@/components/home/HeroDish";
import { CategoryCard } from "@/components/packages/CategoryCard";
import { PackageCard } from "@/components/packages/PackageCard";
import { Reveal } from "@/components/shared/Reveal";

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const steps = [
  { icon: Search, title: "Explore packages", text: "Browse catering packages with full menus and transparent per-person pricing." },
  { icon: CalendarCheck2, title: "Submit your event", text: "Send your event date, location, and guest count — the total is calculated for you." },
  { icon: BadgeCheck, title: "Confirm your booking", text: "The catering manager accepts your request and prepares for your event." },
  { icon: Sparkles, title: "Enjoy, then pay", text: "After the event is completed, pay the full amount securely online." },
];

const benefits = [
  { icon: ShieldCheck, title: "Verified partners", text: "Managers are authorized by the platform before they can sell." },
  { icon: LayoutGrid, title: "Flexible packages", text: "Weddings, corporate events, birthdays, and family gatherings." },
  { icon: HandCoins, title: "Transparent pricing", text: "Fixed price per person — no quotation haggling or surprise totals." },
  { icon: CalendarCheck2, title: "Easy booking management", text: "Track every request from pending to completed in your dashboard." },
  { icon: CreditCard, title: "Secure online payments", text: "Pay only after your event is completed, verified server-side." },
];

// §7.1.4 static fallback when the categories API is unreachable/empty.
const FALLBACK_CATEGORIES: { name: string; description: string }[] = [
  { name: "Wedding", description: "Receptions and ceremonies, plated to buffet." },
  { name: "Corporate", description: "Office lunches, conferences and launches." },
  { name: "Birthday Party", description: "Cakes, snacks and crowd-pleasing mains." },
  { name: "Outdoor Event", description: "Festivals and garden gatherings at scale." },
  { name: "Family Gathering", description: "Comfort food for the people you love." },
];

async function FeaturedPackages() {
  const featuredData = await fetchJson<{ packages: CateringPackage[] }>("/packages/featured");
  const featured = featuredData?.packages ?? [];
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-16 md:px-8 md:py-24" aria-label="Featured catering packages">
      <SectionHeader
        eyebrow="Hand-picked for you"
        numeral="01"
        title="Featured catering packages"
        description="Packages from verified catering partners, with full menus and per-person pricing."
        href="/packages"
        linkLabel="View all packages"
      />
      {featured.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No featured packages yet"
          description="New packages are on the way. Browse all catering services in the meantime."
          action={<ButtonLink href="/packages" variant="secondary">Browse all packages</ButtonLink>}
          className="mt-10"
        />
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((pkg, i) => (
            <Reveal key={pkg.id} delay={i * 0.06}>
              <PackageCard pkg={pkg} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

function FeaturedFallback() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-16 md:px-8 md:py-24" aria-label="Loading featured packages">
      <SectionHeader eyebrow="Hand-picked for you" numeral="01" title="Featured catering packages" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </section>
  );
}

async function PopularCategories() {
  const categoriesData = await fetchJson<{ categories: Category[] }>("/categories");
  const categories = categoriesData?.categories ?? [];
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-16 md:px-8 md:py-24" aria-label="Popular categories">
      <SectionHeader
        eyebrow="Browse by occasion"
        title="Popular categories"
        description="Start from the occasion — every package lists its full menu up front."
        href="/packages"
        linkLabel="All catering services"
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {categories.length > 0
          ? categories.map((category, i) => (
              <Reveal key={category.id} delay={i * 0.06}>
                <CategoryCard category={category} index={i} />
              </Reveal>
            ))
          : FALLBACK_CATEGORIES.map((category, i) => (
              <Reveal key={category.name} delay={i * 0.06}>
                <CategoryCard
                  category={{ id: "", name: category.name, description: category.description, image: null, isActive: true }}
                  index={i}
                  href={`/packages?q=${encodeURIComponent(category.name)}`}
                />
              </Reveal>
            ))}
      </div>
    </section>
  );
}

async function Testimonials() {
  const data = await fetchJson<{ reviews: Review[] }>("/reviews/testimonials?limit=3");
  const reviews = data?.reviews ?? [];
  if (reviews.length === 0) return null;
  return (
    <section className="border-y border-line bg-surface" aria-label="Customer testimonials">
      <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
        <SectionHeader eyebrow="Customer reviews" title="What customers say" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {reviews.map((review, i) => (
            <Reveal key={review.id} delay={i * 0.06}>
              <figure className="flex h-full flex-col rounded-lg border border-line bg-canvas p-6">
                <p className="flex gap-0.5" aria-label={`Rated ${review.rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      aria-hidden
                      className={
                        s < review.rating
                          ? "h-3.5 w-3.5 fill-saffron text-saffron"
                          : "h-3.5 w-3.5 text-line"
                      }
                    />
                  ))}
                </p>
                {review.comment && (
                  <blockquote className="mt-3 text-sm leading-relaxed text-ink-2">
                    “{review.comment}”
                  </blockquote>
                )}
                <figcaption className="mt-auto pt-4 text-sm">
                  <span className="font-medium text-ink">{review.customerName ?? "Customer"}</span>
                  {review.packageName && (
                    <span className="block text-xs text-muted">{review.packageName}</span>
                  )}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      {/* §7.1.1 Hero — TUFT-derived measurements in docs/design-analysis.md */}
      <section className="relative overflow-hidden bg-canvas">
        <div aria-hidden className="pointer-events-none absolute inset-3 hidden border border-line md:block" />
        <p
          aria-hidden
          className="absolute bottom-28 left-6 hidden rotate-180 text-[9px] font-medium uppercase tracking-[0.22em] text-muted [writing-mode:vertical-rl] lg:block"
        >
          Prepared, plated and served — event after event
        </p>

        <div className="relative mx-auto max-w-[1200px] px-5 pb-32 pt-12 md:px-8 md:pt-16">
          <div className="flex items-start justify-between gap-6">
            <Eyebrow>Collection N°1 · Verified partners</Eyebrow>
            <p className="hidden text-right text-[10.5px] font-medium uppercase leading-[1.7] tracking-[0.18em] text-muted md:block">
              Weddings, corporate
              <br />
              &amp; birthdays
            </p>
          </div>

          <div className="mt-10 grid items-center gap-14 lg:mt-14 lg:grid-cols-2 lg:gap-8">
            <div>
              <Eyebrow numeral="01">Professional event catering</Eyebrow>
              <h1 className="mt-4 max-w-[16ch] text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
                Catering planned, priced and delivered — in one place.
              </h1>
              <p className="mt-5 max-w-[58ch] text-sm leading-[1.65] text-ink-2">
                Compare verified catering packages with clear per-person pricing and full menus,
                then book your event in a few steps.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/packages" variant="primary">
                  Explore Catering Services <ArrowRight className="h-4 w-4" aria-hidden />
                </ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                  Become a Catering Partner
                </ButtonLink>
              </div>
            </div>
            <HeroDish />
          </div>

          {/* Bottom micro-row: numeral block, scroll cue, counter */}
          <div className="absolute inset-x-5 bottom-8 flex items-end justify-between md:inset-x-8">
            <div className="flex items-center gap-3">
              <span className="font-mono text-4xl font-light leading-none tracking-[-0.02em] text-ink">
                01
              </span>
              <span className="block border-l border-line pl-3 text-[9px] font-medium uppercase leading-[1.7] tracking-[0.22em] text-muted">
                Featured
                <br />
                Packages
              </span>
            </div>
            <div className="hidden flex-col items-center gap-2 sm:flex" aria-hidden>
              <span className="flex items-center gap-1.5">
                <span className="h-px w-6 bg-ink" />
                <span className="h-1 w-1 rounded-full bg-ink/40" />
                <span className="h-1 w-1 rounded-full bg-ink/40" />
                <span className="h-1 w-1 rounded-full bg-ink/40" />
              </span>
              <span className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-muted">
                <ArrowDown className="h-3 w-3" /> Scroll for the story
              </span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-muted">01 / 04</span>
          </div>
        </div>
      </section>

      {/* §7.1.2 Featured packages */}
      <Suspense fallback={<FeaturedFallback />}>
        <FeaturedPackages />
      </Suspense>

      {/* §7.1.3 How CaterPro works — hairline-joined steps with light numerals */}
      <section className="border-y border-line bg-surface" aria-label="How CaterPro works">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
          <SectionHeader
            eyebrow="The process"
            title="How CaterPro works"
            description="Four steps from browsing to a completed event — no quotation emails, no surprises."
          />
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-line bg-line shadow-1 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <article key={step.title} className="bg-surface p-6">
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[2.25rem] font-light leading-none tracking-[-0.02em] text-ink/50">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-ink-2">
                    <step.icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                  </span>
                </div>
                <h3 className="mt-5 text-base font-medium tracking-[-0.01em] text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* §7.1.4 Popular categories */}
      <Suspense fallback={null}>
        <PopularCategories />
      </Suspense>

      {/* §7.1.5 Why choose CaterPro */}
      <section className="border-t border-line" aria-label="Why choose CaterPro">
        <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-8 md:py-24">
          <SectionHeader
            eyebrow="Why CaterPro"
            title="Why choose CaterPro?"
            description="Fixed per-person pricing and verified managers — the details are settled before you book."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {benefits.map((benefit, i) => (
              <Reveal key={benefit.title} delay={i * 0.06}>
                <article className="h-full rounded-lg border border-line bg-surface p-6 shadow-1 transition-all duration-200 hover:-translate-y-1 hover:shadow-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-ink">
                    <benefit.icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-[15px] font-medium tracking-[-0.01em] text-ink">{benefit.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{benefit.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* §7.1.6 Testimonials */}
      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

      {/* §7.1.7 Partner CTA band — olive, cream text, single button */}
      <section className="bg-olive text-accent-ink" aria-label="Become a catering partner">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 px-5 py-16 md:px-8 md:py-20">
          <div className="max-w-[58ch]">
            <Eyebrow className="text-accent-ink/70">For catering businesses</Eyebrow>
            <h2 className="mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em]">
              Run a catering business?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-accent-ink/85">
              Join CaterPro to publish packages, receive booking requests, and manage your events
              in one dashboard.
            </p>
          </div>
          <ButtonLink
            href="/contact"
            variant="secondary"
            className="border-transparent bg-accent-ink text-ink hover:bg-accent-ink/90"
          >
            Become a Catering Partner
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
