"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ bookings: Booking[] }>("/bookings/mine");
      setBookings(data.bookings);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function handleCancel(booking: Booking) {
    if (!window.confirm(`Cancel your ${booking.eventType} booking request for ${booking.packageName}?`)) return;
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/bookings/${booking.id}/cancel`, { method: "PATCH" });
      setNotice("Booking request cancelled.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel this booking.");
    }
  }

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">My Bookings</h1>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading bookings" />
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No bookings yet.{" "}
          <Link href="/packages" className="font-semibold text-brand-700 hover:underline">
            Explore catering packages
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {bookings.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/dashboard/customer/bookings/${booking.id}`} className="font-semibold text-brand-900 hover:underline">
                    {booking.packageName}
                  </Link>
                  <p className="mt-1 text-sm text-stone-600">
                    {booking.eventType} · {booking.eventDate} · {booking.guests} guests · {formatBDT(booking.totalAmount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <BookingStatusBadge status={booking.status} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/customer/bookings/${booking.id}`}
                  className="rounded-full border border-brand-700/30 bg-white px-4 py-2 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"
                >
                  View Details
                </Link>
                {booking.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleCancel(booking)}
                    className="rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
