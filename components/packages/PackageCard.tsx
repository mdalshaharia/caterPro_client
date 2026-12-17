import Link from "next/link";
import { Users } from "lucide-react";
import type { CateringPackage } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatBDT } from "@/lib/utils";

export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-brand-900/10 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pkg.image} alt={pkg.name} className="h-44 w-full object-cover" loading="lazy" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          {pkg.categoryName && (
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
              {pkg.categoryName}
            </span>
          )}
          <span className="ml-auto text-sm font-bold text-brand-800">
            {formatBDT(pkg.pricePerPerson)}
            <span className="font-normal text-stone-500"> /person</span>
          </span>
        </div>
        <h3 className="mt-3 font-semibold text-brand-900">{pkg.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-stone-600">{pkg.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-stone-500">
          <Users className="h-3.5 w-3.5" aria-hidden /> Minimum {pkg.minGuests} guests
        </p>
        <Link href={`/packages/${pkg.id}`} className={cn(buttonVariants.primary, "mt-4 w-full")}>
          View Details
        </Link>
      </div>
    </article>
  );
}
