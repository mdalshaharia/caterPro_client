import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users, UtensilsCrossed } from "lucide-react";
import type { CateringPackage } from "@/lib/types";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { formatBDT } from "@/lib/utils";

/** §5.5 — fixed 4/3 image, category eyebrow, 1-line truncated name, 2-line
    clamp description, meta row, ghost footer pinned with mt-auto.
    All cards equal height (h-full flex flex-col). */
export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-1 transition-all duration-200 hover:-translate-y-1 hover:shadow-2">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-2">
        <span className="absolute inset-0 flex items-center justify-center text-muted" aria-hidden>
          <UtensilsCrossed className="h-8 w-8" strokeWidth={1.5} />
        </span>
        {pkg.image && (
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          {pkg.categoryName ? (
            <Eyebrow>{pkg.categoryName}</Eyebrow>
          ) : (
            <span />
          )}
          <p className="shrink-0 font-mono text-sm tabular-nums text-ink">
            {formatBDT(pkg.pricePerPerson)}
            <span className="font-sans text-xs text-muted"> / person</span>
          </p>
        </div>
        <h3 className="mt-2 truncate text-base font-medium tracking-[-0.01em] text-ink">
          {pkg.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-2">{pkg.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <Users className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden /> Minimum {pkg.minGuests} guests
        </p>
        <Link
          href={`/packages/${pkg.id}`}
          className="mt-auto inline-flex items-center gap-1.5 self-start pt-4 text-[13px] font-medium text-ink underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          View details
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
