"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { formatBDT } from "@/lib/utils";

/** §7.3 — live total estimate preview. Display-only: the server always
    recalculates the final amount from the package price at booking time. */
export function BookingEstimate({
  pricePerPerson,
  minGuests,
}: {
  pricePerPerson: number;
  minGuests: number;
}) {
  const [guests, setGuests] = useState(minGuests);
  const valid = Number.isFinite(guests) && guests >= minGuests;
  const total = valid ? pricePerPerson * guests : 0;

  return (
    <div>
      <label htmlFor="estimate-guests" className="block">
        <Eyebrow>Estimate your guests</Eyebrow>
      </label>
      <div className="relative mt-2.5">
        <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.5} aria-hidden />
        <input
          id="estimate-guests"
          type="number"
          min={minGuests}
          step={1}
          value={Number.isFinite(guests) ? guests : ""}
          onChange={(e) => setGuests(e.target.value === "" ? NaN : Number(e.target.value))}
          aria-describedby="estimate-hint estimate-total"
          className="h-10 w-full rounded-sm border border-line bg-surface pl-9 pr-3 text-sm tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>
      <p id="estimate-hint" className="mt-1.5 text-xs text-muted">
        Minimum {minGuests} guests
      </p>
      <p id="estimate-total" aria-live="polite" className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Estimated total</span>
        <span className="font-mono text-lg tabular-nums text-ink">
          {valid ? formatBDT(total) : "—"}
        </span>
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Estimate only — the final amount is calculated by the server when you book.
      </p>
    </div>
  );
}
