"use client";

import { useState } from "react";
import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

/** §7.3/§9 — main image (16/10) + thumbnail strip when more images exist. */
export function PackageGallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const unique = [...new Set(images.filter(Boolean))];
  const [selected, setSelected] = useState(0);
  if (unique.length === 0) return null;
  const active = unique[Math.min(selected, unique.length - 1)];

  return (
    <div>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-line bg-surface-2">
        <span className="absolute inset-0 flex items-center justify-center text-muted" aria-hidden>
          <UtensilsCrossed className="h-10 w-10" strokeWidth={1.5} />
        </span>
        <Image
          src={active}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover"
        />
      </div>
      {unique.length > 1 && (
        <div className="mt-3 flex gap-3" role="tablist" aria-label="Package images">
          {unique.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={i === selected}
              aria-label={`View image ${i + 1} of ${unique.length}`}
              onClick={() => setSelected(i)}
              className={cn(
                "relative h-16 w-24 shrink-0 overflow-hidden rounded-sm border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                i === selected ? "border-accent" : "border-line opacity-70 hover:opacity-100",
              )}
            >
              <Image src={src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
