import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CreditCard,
  HandCoins,
  LayoutGrid,
  Search,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { API_URL } from "@/lib/config";
import type { CateringPackage, Category, Review } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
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
  { icon: ShieldCheck, title: "Verified Catering Partners", text: "Managers are authorized by the platform before they can sell." },
  { icon: LayoutGrid, title: "Flexible Catering Packages", text: "Weddings, corporate events, birthdays, and family gatherings." },
  { icon: HandCoins, title: "Transparent Pricing", text: "Fixed price per person — no quotation haggling or surprise totals." },
  { icon: CalendarCheck2, title: "Easy Booking Management", text: "Track every request from pending to completed in your dashboard." },
  { icon: CreditCard, title: "Secure Online Payments", text: "Pay only after your event is completed, verified server-side." },
];

async function FeaturedPackages() {
  const featuredData = await fetchJson<{ packages: CateringPackage[] }>("/packages/featured");
  const featured = featuredData?.packages ?? [];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-brand-900">Featured Catering Packages</h2>
          <p className="mt-1 text-sm text-stone-600">Hand-picked packages from our catering partners.</p>
        </div>
        <ButtonLink href="/packages" variant="secondary">View All Packages</ButtonLink>
      </div>
      {featured.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No featured packages yet — new packages are on the way.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

async function PopularCategories() {
  const categoriesData = await fetchJson<{ categories: Category[] }>("/categories");
  const categories = categoriesData?.categories ?? [];
  if (categories.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-bold tracking-tight text-brand-900">Popular Catering Categories</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/packages?categoryId=${category.id}`}
            className="group overflow-hidden rounded-2xl border border-brand-900/10 bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            {category.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={category.image} alt={category.name} className="h-32 w-full object-cover" loading="lazy" />
            ) : (
              <span className="flex h-32 w-full items-center justify-center bg-brand-50 text-brand-700">
                <UtensilsCrossed className="h-8 w-8" aria-hidden />
              </span>
            )}
            <span className="block p-4">
              <span className="font-semibold text-brand-900 group-hover:underline">{category.name}</span>
              {category.description && (
                <span className="mt-1 line-clamp-2 block text-sm text-stone-600">{category.description}</span>
              )}
            </span>
          </Link>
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
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-brand-900">What Customers Say</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {reviews.map((review) => (
            <figure key={review.id} className="rounded-2xl border border-brand-900/10 bg-cream p-6">
              <p className="text-amber-500" aria-label={`Rated ${review.rating} out of 5`}>
                {"★".repeat(review.rating)}
                <span className="text-stone-300">{"★".repeat(5 - review.rating)}</span>
              </p>
              {review.comment && (
                <blockquote className="mt-3 text-sm leading-relaxed text-stone-700">“{review.comment}”</blockquote>
              )}
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold text-brand-900">{review.customerName ?? "Customer"}</span>
                {review.packageName && <span className="block text-xs text-stone-500">{review.packageName}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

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
            <ButtonLink href="/packages" variant="primary">
              Explore Catering Services <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" className="border-white/40 bg-transparent text-white hover:bg-white/10">
              Become a Catering Partner
            </ButtonLink>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-label="Loading featured packages">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-brand-50" />
              ))}
            </div>
          </section>
        }
      >
        <FeaturedPackages />
      </Suspense>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-brand-900">How CaterPro Works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.06}>
                <article className="h-full rounded-2xl border border-brand-900/10 bg-cream p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <step.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-semibold text-brand-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <PopularCategories />
      </Suspense>

      <section className="bg-brand-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-brand-900">Why Choose CaterPro?</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="rounded-2xl bg-white p-6 shadow-sm">
                <benefit.icon className="h-6 w-6 text-brand-700" aria-hidden />
                <h3 className="mt-3 text-sm font-semibold text-brand-900">{benefit.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{benefit.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

      <section className="bg-brand-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight">Run a catering business?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100/90">
            Join CaterPro to publish packages, receive booking requests, and manage your events in one dashboard.
          </p>
          <div className="mt-6">
            <ButtonLink href="/contact" variant="primary">Become a Catering Partner</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
