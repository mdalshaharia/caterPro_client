"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn, formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const noticeClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-olive";
const cardClass = "rounded-lg border border-line bg-surface p-5 shadow-1";

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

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

  async function confirmCancel() {
    if (!toCancel) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/bookings/${toCancel.id}/cancel`, { method: "PATCH" });
      setNotice("Booking request cancelled.");
      setToCancel(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel this booking.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">My Bookings</h1>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className={`mt-4 ${noticeClass}`}>
          {notice}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading bookings" />
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No bookings yet.{" "}
          <Link href="/packages" className="font-medium text-accent underline-offset-4 hover:underline">
            Explore catering packages
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {bookings.map((booking) => (
            <article key={booking.id} className={cardClass}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/dashboard/customer/bookings/${booking.id}`}
                    className="font-medium text-ink underline-offset-4 hover:underline"
                  >
                    {booking.packageName}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {booking.eventType} · {booking.eventDate} · {booking.guests} guests · {formatBDT(booking.totalAmount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <BookingStatusBadge status={booking.status} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/dashboard/customer/bookings/${booking.id}`} className={buttonVariants.secondary}>
                  View Details
                </Link>
                {booking.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => setToCancel(booking)}
                    className={cn(buttonVariants.ghost, "text-st-failed hover:text-st-failed")}
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={toCancel !== null}
        title="Cancel this booking request?"
        description={
          toCancel ? `Your ${toCancel.eventType} booking for ${toCancel.packageName} will be cancelled.` : undefined
        }
        confirmLabel="Cancel booking"
        danger
        busy={busy}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </section>
  );
}
