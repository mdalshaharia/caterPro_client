"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

const NEXT_STEP: Partial<Record<BookingStatus, { status: BookingStatus; label: string }>> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in_progress", label: "Mark In Progress" },
  in_progress: { status: "completed", label: "Mark Completed" },
};

const SECTIONS: { status: BookingStatus; title: string }[] = [
  { status: "confirmed", title: "Confirmed Events" },
  { status: "preparation", title: "In Preparation" },
  { status: "in_progress", title: "In Progress" },
  { status: "completed", title: "Completed Events" },
];

export default function ManagerEventsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ bookings: Booking[] }>("/manager/bookings");
      setBookings(data.bookings);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function advance(booking: Booking) {
    const next = NEXT_STEP[booking.status];
    if (!next) return;
    if (next.status === "completed" && !window.confirm("Mark this event as completed? The customer will then be able to pay.")) return;
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/bookings/${booking.id}/status`, { method: "PATCH", body: JSON.stringify({ status: next.status }) });
      setNotice("Event status updated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update event status.");
    }
  }

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Manage Events</h1>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading events" />
      ) : (
        SECTIONS.map((section) => {
          const items = bookings.filter((b) => b.status === section.status);
          return (
            <div key={section.status} className="mt-8">
              <h2 className="font-semibold text-brand-900">{section.title} ({items.length})</h2>
              {items.length === 0 ? (
                <p className="mt-3 text-sm text-stone-500">No events in this stage yet.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {items.map((booking) => {
                    const next = NEXT_STEP[booking.status];
                    return (
                      <article key={booking.id} className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <Link href={`/dashboard/manager/bookings/${booking.id}`} className="font-semibold text-brand-900 hover:underline">
                              {booking.packageName}
                            </Link>
                            <p className="mt-1 text-sm text-stone-600">
                              {booking.customer ? `${booking.customer.name} · ` : ""}
                              {booking.eventDate} · {booking.location} · {booking.guests} guests · {formatBDT(booking.totalAmount)}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <BookingStatusBadge status={booking.status} />
                            <PaymentStatusBadge status={booking.paymentStatus} />
                          </div>
                        </div>
                        {next && (
                          <button
                            type="button"
                            onClick={() => advance(booking)}
                            className="mt-4 rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-stone-950 transition-colors hover:bg-accent-400"
                          >
                            {next.label}
                          </button>
                        )}
                        {booking.status === "completed" && booking.paymentStatus === "pending" && (
                          <p className="mt-3 text-sm text-amber-700">Completed — awaiting customer payment.</p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </section>
  );
}
