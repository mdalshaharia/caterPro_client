"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Booking, CateringPackage } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn, formatBDT } from "@/lib/utils";

// §7.4 field styles — token inputs matching the packages filter controls.
const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";
const hintClass = "mt-1.5 text-xs leading-relaxed text-muted";
const fieldErrorClass = "mt-1.5 text-xs font-medium text-st-failed";

const EVENT_SUGGESTIONS = ["Wedding", "Corporate Event", "Birthday Party", "Family Gathering", "Outdoor Event", "Anniversary"];

/** §7.4 — event date must be at least today + 2 days (ISO yyyy-mm-dd). */
function minEventDate() {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

export default function NewBookingPage() {
  const router = useRouter();
  const [pkg, setPkg] = useState<CateringPackage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guests, setGuests] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [minDate] = useState(minEventDate);

  useEffect(() => {
    const packageId = new URLSearchParams(window.location.search).get("packageId");
    if (!packageId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("No package selected. Please choose a package first.");
      return;
    }
    apiFetch<{ package: CateringPackage }>(`/packages/${packageId}`)
      .then((data) => setPkg(data.package))
      .catch((err: Error) => setError(err.message));
  }, []);

  const guestCount = Number(guests);
  const estimatedTotal = pkg && Number.isFinite(guestCount) && guestCount > 0 ? pkg.pricePerPerson * guestCount : null;
  const guestsTooFew = pkg !== null && guests !== "" && Number.isFinite(guestCount) && guestCount < pkg.minGuests;
  const dateTooSoon = eventDate !== "" && eventDate < minDate;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pkg) return;
    setError(null);
    setPending(true);
    try {
      const data = await apiFetch<{ booking: Booking }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId: pkg.id,
          eventType: eventType.trim(),
          eventDate,
          location: location.trim(),
          guests: guestCount,
          specialInstructions: specialInstructions.trim() || null,
        }),
      });
      router.push(`/dashboard/customer/bookings/${data.booking.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your booking request.");
      setPending(false);
    }
  }

  if (error && !pkg) {
    return (
      <div role="alert" className="rounded-lg border border-line bg-surface px-5 py-4 text-sm text-ink-2">
        <p>{error}</p>
        <Link href="/packages" className="mt-2 inline-block font-medium text-accent underline-offset-4 hover:underline">
          Browse packages
        </Link>
      </div>
    );
  }
  if (!pkg) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]" aria-label="Loading package">
        <div className="h-96 animate-pulse rounded-lg bg-surface-2" />
        <div className="h-72 animate-pulse rounded-lg bg-surface-2" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      {/* §7.4 — booking form */}
      <div className="rounded-lg border border-line bg-surface p-6">
        <Eyebrow>Booking request</Eyebrow>
        <h1 className="mt-2 text-xl font-medium tracking-tight text-ink">Book {pkg.name}</h1>
        <p className="mt-1 text-sm text-ink-2">
          {formatBDT(pkg.pricePerPerson)} per person · Minimum {pkg.minGuests} guests
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="eventType" className={labelClass}>
              Event type
            </label>
            <input
              id="eventType"
              required
              list="event-suggestions"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className={inputClass}
              placeholder="e.g. Wedding"
            />
            <datalist id="event-suggestions">
              {EVENT_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="eventDate" className={labelClass}>
              Event date
            </label>
            <input
              id="eventDate"
              required
              type="date"
              min={minDate}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={inputClass}
              aria-invalid={dateTooSoon}
              aria-describedby={dateTooSoon ? "eventDate-error" : "eventDate-hint"}
            />
            {dateTooSoon ? (
              <p id="eventDate-error" role="alert" className={fieldErrorClass}>
                Please choose a date at least 2 days from today.
              </p>
            ) : (
              <p id="eventDate-hint" className={hintClass}>
                Events can be booked from 2 days ahead.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="location" className={labelClass}>
              Event location
            </label>
            <input
              id="location"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
              placeholder="Venue / address"
            />
          </div>
          <div>
            <label htmlFor="guests" className={labelClass}>
              Number of guests
            </label>
            <input
              id="guests"
              required
              type="number"
              min={pkg.minGuests}
              step={1}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className={inputClass}
              placeholder={`Minimum ${pkg.minGuests}`}
              aria-invalid={guestsTooFew}
              aria-describedby={guestsTooFew ? "guests-error" : undefined}
            />
            {guestsTooFew && (
              <p id="guests-error" role="alert" className={fieldErrorClass}>
                This package requires at least {pkg.minGuests} guests.
              </p>
            )}
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="specialInstructions" className={labelClass}>
            Special instructions <span className="normal-case tracking-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="specialInstructions"
            rows={3}
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            className={textareaClass}
            placeholder="Anything the catering team should know?"
          />
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || guestsTooFew || dateTooSoon}
          className={cn(buttonVariants.primary, "mt-6 w-full sm:w-auto")}
        >
          {pending ? "Submitting…" : "Submit Booking Request"}
        </button>
      </div>

      {/* §7.4 — right summary panel (display-only estimate; server sets the total) */}
      <aside aria-label="Booking summary" className="rounded-lg border border-line bg-surface p-6 lg:sticky lg:top-24">
        <Eyebrow>Summary</Eyebrow>
        <p className="mt-3 text-[15px] font-medium text-ink">{pkg.name}</p>
        <p className="mt-0.5 text-sm text-muted">{pkg.manager?.businessName ?? pkg.manager?.name ?? "CaterPro partner"}</p>

        <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Price per person</dt>
            <dd className="font-medium tabular-nums text-ink">{formatBDT(pkg.pricePerPerson)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Guests</dt>
            <dd className="font-medium tabular-nums text-ink">{guests === "" ? "—" : guestCount}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
            <dt className="font-medium text-ink">Estimated total</dt>
            <dd className="text-base font-medium tabular-nums text-ink">
              {estimatedTotal !== null ? formatBDT(estimatedTotal) : "—"}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Final amount is calculated by the server when you submit. No payment is due until your event is completed.
        </p>
      </aside>
    </form>
  );
}
