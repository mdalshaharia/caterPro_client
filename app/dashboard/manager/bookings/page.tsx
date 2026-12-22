"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn, formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-5 shadow-1";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toReject, setToReject] = useState<Booking | null>(null);
  const [toAccept, setToAccept] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ bookings: Booking[] }>("/manager/bookings");
      setBookings(data.bookings);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load booking requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function act(booking: Booking, action: "accept" | "reject") {
    try {
      await apiFetch(`/bookings/${booking.id}/${action}`, { method: "PATCH" });
      toast.success(action === "accept" ? "Booking confirmed." : "Booking rejected.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this booking.");
    }
  }

  async function confirmReject() {
    if (!toReject) return;
    setBusy(true);
    await act(toReject, "reject");
    setToReject(null);
    setBusy(false);
  }

  async function confirmAccept() {
    if (!toAccept) return;
    setBusy(true);
    await act(toAccept, "accept");
    setToAccept(null);
    setBusy(false);
  }

  const pending = bookings.filter((b) => b.status === "pending");
  // Pending requests are already listed in their own section above; the second
  // list shows the rest so no booking is rendered twice on this page.
  const rest = pending.length > 0 ? bookings.filter((b) => b.status !== "pending") : bookings;

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Booking Requests</h1>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading booking requests" />
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No booking requests yet. When customers book your packages, they will appear here.
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="mt-6 space-y-3">
              <h2 className="text-base font-medium text-ink">Pending Requests ({pending.length})</h2>
              {pending.map((booking) => (
                <BookingRow key={booking.id} booking={booking} onAccept={() => setToAccept(booking)} onReject={() => setToReject(booking)} />
              ))}
            </div>
          )}
          <div className="mt-8 space-y-3">
            <h2 className="text-base font-medium text-ink">{pending.length > 0 ? "Other Requests" : "All Requests"}</h2>
            {rest.map((booking) => (
              <BookingRow key={booking.id} booking={booking} onAccept={() => setToAccept(booking)} onReject={() => setToReject(booking)} />
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={toAccept !== null}
        title="Accept this booking request?"
        description={toAccept ? `The customer booking ${toAccept.packageName} will be notified as confirmed. No payment is due yet.` : undefined}
        confirmLabel="Accept booking"
        busy={busy}
        onConfirm={confirmAccept}
        onCancel={() => setToAccept(null)}
      />

      <ConfirmDialog
        open={toReject !== null}
        title="Reject this booking request?"
        description={toReject ? `The customer booking ${toReject.packageName} will be notified as rejected.` : undefined}
        confirmLabel="Reject booking"
        danger
        busy={busy}
        onConfirm={confirmReject}
        onCancel={() => setToReject(null)}
      />
    </section>
  );
}

function BookingRow({
  booking,
  onAccept,
  onReject,
}: {
  booking: Booking;
  onAccept: () => void;
  onReject: () => void;
}) {
  return (
    <article className={cardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href={`/dashboard/manager/bookings/${booking.id}`} className="font-medium text-ink underline-offset-4 hover:underline">
            {booking.packageName}
          </Link>
          <p className="mt-1 text-sm text-muted">
            {booking.customer ? `${booking.customer.name} · ` : ""}
            {booking.eventType} · {booking.eventDate} · {booking.location} · {booking.guests} guests · {formatBDT(booking.totalAmount)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BookingStatusBadge status={booking.status} />
          <PaymentStatusBadge status={booking.paymentStatus} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={`/dashboard/manager/bookings/${booking.id}`} className={buttonVariants.secondary}>
          View Details
        </Link>
        {booking.status === "pending" && (
          <>
            <button type="button" onClick={onAccept} className={buttonVariants.primary}>
              Accept
            </button>
            <button
              type="button"
              onClick={onReject}
              className={cn(buttonVariants.ghost, "text-st-failed hover:text-st-failed")}
            >
              Reject
            </button>
          </>
        )}
      </div>
    </article>
  );
}
