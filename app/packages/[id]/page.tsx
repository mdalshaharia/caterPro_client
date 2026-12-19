import { notFound } from "next/navigation";
import { Building2, Info, Users, UtensilsCrossed } from "lucide-react";
import { API_URL } from "@/lib/config";
import type { CateringPackage } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { formatBDT } from "@/lib/utils";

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

export default async function PackageDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) notFound();

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pkg.image} alt={pkg.name} className="h-80 w-full rounded-2xl object-cover lg:h-[28rem]" />
        </div>
        <div>
          {pkg.categoryName && (
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800">
              {pkg.categoryName}
            </span>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-brand-900">{pkg.name}</h1>
          <p className="mt-3 leading-relaxed text-stone-600">{pkg.description}</p>

          <dl className="mt-6 space-y-3">
            <div className="flex items-center gap-2 text-stone-700">
              <dt className="font-semibold text-brand-900">Price per person:</dt>
              <dd>{formatBDT(pkg.pricePerPerson)}</dd>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <dt className="flex items-center gap-1.5 font-semibold text-brand-900">
                <Users className="h-4 w-4" aria-hidden /> Minimum guests:
              </dt>
              <dd>{pkg.minGuests}</dd>
            </div>
            {pkg.additionalInfo && (
              <div className="flex gap-2 text-stone-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <dd>{pkg.additionalInfo}</dd>
              </div>
            )}
          </dl>

          {pkg.manager && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-brand-900/10 bg-white p-4">
              {pkg.manager.businessImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pkg.manager.businessImage} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <Building2 className="h-5 w-5" aria-hidden />
                </span>
              )}
              <div>
                <p className="text-xs uppercase tracking-wide text-stone-500">Catered by</p>
                <p className="font-semibold text-brand-900">{pkg.manager.businessName ?? pkg.manager.name}</p>
                {pkg.manager.businessDescription && (
                  <p className="line-clamp-1 text-sm text-stone-600">{pkg.manager.businessDescription}</p>
                )}
              </div>
            </div>
          )}

          <div className="mt-8">
            <ButtonLink href={`/dashboard/customer/bookings/new?packageId=${pkg.id}`} variant="primary">
              Book This Package
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight text-brand-900">Included Menu Items</h2>
        {pkg.menuItems.length === 0 ? (
          <p className="mt-4 text-stone-500">No menu details listed for this package yet.</p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pkg.menuItems.map((item) => (
              <article key={item.name} className="overflow-hidden rounded-2xl border border-brand-900/10 bg-white shadow-sm">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="h-36 w-full object-cover" loading="lazy" />
                ) : (
                  <span className="flex h-36 w-full items-center justify-center bg-brand-50 text-brand-700">
                    <UtensilsCrossed className="h-8 w-8" aria-hidden />
                  </span>
                )}
                <div className="p-4">
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                    {item.foodCategory}
                  </span>
                  <h3 className="mt-3 font-semibold text-brand-900">{item.name}</h3>
                  {item.description && <p className="mt-1 text-sm leading-relaxed text-stone-600">{item.description}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
