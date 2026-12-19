import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import type { MenuItem } from "@/lib/types";

/** §5.6 — 72px square thumb (or placeholder icon), name, 1-line description, food-category chip. */
export function MenuItemCard({ item }: { item: MenuItem }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3">
      <span className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-2 text-muted">
        <UtensilsCrossed className="h-6 w-6" strokeWidth={1.5} aria-hidden />
        {item.image && (
          <Image src={item.image} alt={item.name} fill sizes="72px" className="object-cover" />
        )}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-medium text-ink">{item.name}</p>
          {item.foodCategory && (
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-ink-2">
              {item.foodCategory}
            </span>
          )}
        </div>
        {item.description && (
          <p className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-muted">{item.description}</p>
        )}
      </div>
    </div>
  );
}
