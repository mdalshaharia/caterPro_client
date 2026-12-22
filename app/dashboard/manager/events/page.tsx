"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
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

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-5 shadow-1";

export default function ManagerEventsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toAdvance, setToAdvance] = useState<{ booking: Booking; status: BookingStatus; label: string } | null>(null);
  const [busy, setBusy] = useState(false);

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

  // Every progress step goes through the same confirmation dialog.
  function advance(booking: Booking) {
    const next = NEXT_STEP[booking.status];
    if (!next) return;
    setToAdvance({ booking, status: next.status, label: next.label });
  }

  async function confirmAdvance() {
    if (!toAdvance) return;
    setBusy(true);
    try {
      await apiFetch(`/bookings/${toAdvance.booking.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: toAdvance.status }),
      });
      toast.success(
        toAdvance.status === "completed"
          ? "Event marked completed — the customer can now pay."
          : toAdvance.status === "preparation"
            ? "Preparation started."
            : "Event is now in progress.",
      );
      setToAdvance(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update event status.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Manage Events</h1>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading events" />
      ) : (
        SECTIONS.map((section) => {
          const items = bookings.filter((b) => b.status === section.status);
          return (
            <div key={section.status} className="mt-8">
              <h2 className="text-base font-medium text-ink">
                {section.title} <span className="text-muted">({items.length})</span>
              </h2>
              {items.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No events in this stage yet.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {items.map((booking) => {
                    const next = NEXT_STEP[booking.status];
                    return (
                      <article key={booking.id} className={cardClass}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <Link
                              href={`/dashboard/manager/bookings/${booking.id}`}
                              className="font-medium text-ink underline-offset-4 hover:underline"
                            >
                              {booking.packageName}
                            </Link>
                            <p className="mt-1 text-sm text-muted">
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
                          <button type="button" onClick={() => advance(booking)} className={`${buttonVariants.primary} mt-4`}>
                            {next.label}
                          </button>
                        )}
                        {booking.status === "completed" &&
                          (booking.paymentStatus === "pending" || booking.paymentStatus === "failed" || booking.paymentStatus === "refunded") && (
                            <p className="mt-3 text-sm text-st-pending">Completed — awaiting customer payment.</p>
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

      <ConfirmDialog
        open={toAdvance !== null}
        title={
          toAdvance?.status === "completed"
            ? "Mark this event as completed?"
            : toAdvance?.status === "preparation"
              ? "Start preparation for this event?"
              : "Mark this event as in progress?"
        }
        description={
          toAdvance?.status === "completed"
            ? "The customer will then be able to pay for this booking."
            : toAdvance?.status === "preparation"
              ? "The event moves to Preparation and the customer can track this progress."
              : "The catering service is now being provided for this event."
        }
        confirmLabel={toAdvance?.label ?? "Confirm"}
        busy={busy}
        onConfirm={confirmAdvance}
        onCancel={() => setToAdvance(null)}
      />
    </section>
  );
}
