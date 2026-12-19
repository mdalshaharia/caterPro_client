"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Booking, CateringPackage } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatBDT } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

const EVENT_SUGGESTIONS = ["Wedding", "Corporate Event", "Birthday Party", "Family Gathering", "Outdoor Event", "Anniversary"];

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
      <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        <p role="alert">{error}</p>
        <Link href="/packages" className="mt-2 inline-block font-semibold text-brand-800 hover:underline">
          Browse packages
        </Link>
      </div>
    );
  }
  if (!pkg) {
    return <div className="h-64 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading package" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
      <div>
        <h1 className="text-xl font-bold text-brand-900">Book {pkg.name}</h1>
        <p className="mt-1 text-sm text-stone-600">
          {formatBDT(pkg.pricePerPerson)} per person · Minimum {pkg.minGuests} guests
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="eventType" className="mb-1 block text-sm font-medium text-stone-700">Event type</label>
          <input id="eventType" required list="event-suggestions" value={eventType} onChange={(e) => setEventType(e.target.value)} className={inputClass} placeholder="e.g. Wedding" />
          <datalist id="event-suggestions">
            {EVENT_SUGGESTIONS.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="eventDate" className="mb-1 block text-sm font-medium text-stone-700">Event date</label>
          <input
            id="eventDate"
            required
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="location" className="mb-1 block text-sm font-medium text-stone-700">Event location</label>
          <input id="location" required value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} placeholder="Venue / address" />
        </div>
        <div>
          <label htmlFor="guests" className="mb-1 block text-sm font-medium text-stone-700">
            Number of guests (min {pkg.minGuests})
          </label>
          <input id="guests" required type="number" min={pkg.minGuests} step={1} value={guests} onChange={(e) => setGuests(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="specialInstructions" className="mb-1 block text-sm font-medium text-stone-700">
          Special instructions <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <textarea id="specialInstructions" rows={3} value={specialInstructions} onChange={(e) => setSpecialInstructions(e.target.value)} className={inputClass} />
      </div>

      {estimatedTotal !== null && (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-900">
          Estimated total: <strong>{formatBDT(estimatedTotal)}</strong> — confirmed by the server when you submit.
          No payment is due until your event is completed.
        </p>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
        {pending ? "Submitting…" : "Submit Booking Request"}
      </button>
    </form>
  );
}
