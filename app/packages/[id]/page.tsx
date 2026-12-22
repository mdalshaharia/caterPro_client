import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, Info, Users } from "lucide-react";
import { API_URL } from "@/lib/config";
import type { CateringPackage } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BookingEstimate } from "@/components/packages/BookingEstimate";
import { MenuItemCard } from "@/components/packages/MenuItemCard";
import { PackageGallery } from "@/components/packages/PackageGallery";
import { cn, formatBDT } from "@/lib/utils";

// Package data is fetched per-request from the API.
export const instant = false;

async function getPackage(id: string): Promise<CateringPackage | null> {
  try {
    const res = await fetch(`${API_URL}/packages/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.package as CateringPackage;
  } catch {
    return null;
  }
}

const MENU_ORDER = ["Appetizer", "Main Course", "Beverage", "Dessert", "Other"];

export default async function PackageDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) notFound();

  const galleryImages = [
    pkg.image,
    ...pkg.menuItems.map((item) => item.image).filter((src): src is string => Boolean(src)),
  ];

  const groupedMenu = MENU_ORDER.map((foodCategory) => ({
    foodCategory,
    items: pkg.menuItems.filter((item) => item.foodCategory === foodCategory),
  })).filter((group) => group.items.length > 0);
  // Any unexpected category labels still show up, after the known ones.
  const known = new Set(MENU_ORDER);
  const extras = pkg.menuItems.filter((item) => !known.has(item.foodCategory));
  if (extras.length > 0) groupedMenu.push({ foodCategory: "Other", items: extras });

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-10 md:px-8 md:py-14">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> All packages
      </Link>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div className="min-w-0">
          <PackageGallery name={pkg.name} images={galleryImages} />

          <div className="mt-10">
            <Eyebrow numeral="01">About this package</Eyebrow>
            <p className="mt-3 max-w-[65ch] text-sm leading-[1.65] text-ink-2">{pkg.description}</p>
            {pkg.additionalInfo && (
              <p className="mt-4 flex max-w-[65ch] gap-2 text-sm leading-relaxed text-ink-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
                <span>
                  <span className="font-medium text-ink">Additional information:</span> {pkg.additionalInfo}
                </span>
              </p>
            )}
          </div>

          <div className="mt-12">
            <Eyebrow numeral="02">What&rsquo;s included</Eyebrow>
            <h2 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
              Included menu
            </h2>
            {groupedMenu.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No menu details listed for this package yet.</p>
            ) : (
              groupedMenu.map((group) => (
                <div key={group.foodCategory} className="mt-8">
                  <p className="flex items-baseline gap-2.5">
                    <Eyebrow>{group.foodCategory}</Eyebrow>
                    <span className="font-mono text-[11px] tabular-nums text-muted">
                      {String(group.items.length).padStart(2, "0")}
                    </span>
                    <span aria-hidden className="h-px flex-1 bg-line" />
                  </p>
                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <MenuItemCard key={`${group.foodCategory}-${item.name}`} item={item} />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sticky booking card */}
        <aside
          className="rounded-lg border border-line bg-surface p-6 shadow-1 lg:sticky lg:top-24"
          aria-label="Booking summary"
        >
          {pkg.categoryName && <Eyebrow>{pkg.categoryName}</Eyebrow>}
          <h1 className="mt-2 text-xl font-medium leading-snug tracking-[-0.02em] text-ink">{pkg.name}</h1>

          <p className="mt-4 font-mono text-2xl tabular-nums text-ink">
            {formatBDT(pkg.pricePerPerson)}
            <span className="font-sans text-sm text-muted"> / person</span>
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-2">
            <Users className="h-4 w-4 text-muted" strokeWidth={1.5} aria-hidden />
            Minimum {pkg.minGuests} guests
          </p>

          {pkg.manager && (
            <div className="mt-5 flex items-center gap-3 border-t border-line pt-5">
              {pkg.manager.businessImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pkg.manager.businessImage} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted">
                  <Building2 className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                </span>
              )}
              <div className="min-w-0">
                <Eyebrow>Catered by</Eyebrow>
                <p className="truncate text-sm font-medium text-ink">
                  {pkg.manager.businessName ?? pkg.manager.name}
                </p>
                {pkg.manager.businessDescription && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                    {pkg.manager.businessDescription}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-line pt-5">
            <BookingEstimate pricePerPerson={pkg.pricePerPerson} minGuests={pkg.minGuests} />
          </div>

          <ButtonLink
            href={`/dashboard/customer/bookings/new?packageId=${pkg.id}`}
            variant="primary"
            className={cn("mt-6 w-full")}
          >
            Book This Package
          </ButtonLink>
          <p className="mt-3 text-center text-xs text-muted">
            No payment due until your event is completed.
          </p>
        </aside>
      </div>
    </section>
  );
}
