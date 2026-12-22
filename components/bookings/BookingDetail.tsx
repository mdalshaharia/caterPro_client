"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Loader2, MapPin, Star, Users, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Booking, Review } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { BookingStepper } from "@/components/bookings/BookingStepper";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn, formatBDT } from "@/lib/utils";

const NEXT_STEP: Partial<Record<Booking["status"], { status: Booking["status"]; label: string }>> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in_progress", label: "Mark Service In Progress" },
  in_progress: { status: "completed", label: "Mark Event Completed" },
};

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";
const dtClass = "text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

export function BookingDetail({ bookingId, variant }: { bookingId: string; variant: "customer" | "manager" | "admin" }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewPending, setReviewPending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [confirmReq, setConfirmReq] = useState<{
    title: string;
    description?: string;
    confirmLabel: string;
    run: () => Promise<void>;
  } | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ booking: Booking }>(`/bookings/${bookingId}`);
      setBooking(data.booking);
      setError(null);
      if (variant === "customer") {
        const reviewData = await apiFetch<{ review: Review | null }>(`/reviews/booking/${bookingId}`).catch(() => null);
        if (reviewData) setReview(reviewData.review);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this booking.");
    }
  }, [bookingId, variant]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewPending(true);
    try {
      const data = await apiFetch<{ review: Review }>("/reviews", {
        method: "POST",
        body: JSON.stringify({ bookingId, rating, comment: comment.trim() || null }),
      });
      setReview(data.review);
      toast.success("Thank you — your review has been published.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit your review.");
    } finally {
      setReviewPending(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function runAction(path: string, body?: unknown, successMessage = "Booking updated.") {
    setPending(true);
    try {
      const data = await apiFetch<{ booking: Booking }>(path, {
        method: "PATCH",
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      setBooking(data.booking);
      toast.success(successMessage);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this booking.");
    } finally {
      setPending(false);
    }
  }

  /** Destructive/confirmable actions go through ConfirmDialog (§5.11); others run directly. */
  function act(
    path: string,
    body?: unknown,
    confirm?: { title: string; description?: string; confirmLabel: string },
    successMessage?: string,
  ) {
    if (confirm) {
      setConfirmReq({ ...confirm, run: () => runAction(path, body, successMessage) });
    } else {
      void runAction(path, body, successMessage);
    }
  }

  if (error && !booking) {
    return (
      <p role="alert" className="rounded-lg border border-line bg-surface px-5 py-4 text-sm text-st-failed">
        {error}
      </p>
    );
  }
  if (!booking) {
    return <div className="h-64 animate-pulse rounded-lg bg-surface-2" aria-label="Loading booking" />;
  }

  const nextStep = NEXT_STEP[booking.status];
  const canPay =
    variant === "customer" &&
    booking.status === "completed" &&
    (booking.paymentStatus === "pending" || booking.paymentStatus === "failed" || booking.paymentStatus === "refunded");

  async function handlePay() {
    setPending(true);
    setRedirecting(true);
    try {
      const data = await apiFetch<{ gatewayUrl: string }>(`/payments/initiate/${bookingId}`, { method: "POST" });
      window.location.href = data.gatewayUrl;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not start payment. Please try again.");
      setPending(false);
      setRedirecting(false);
    }
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    const reason = reportReason.trim();
    if (!reason) return;
    setReportBusy(true);
    try {
      const data = await apiFetch<{ booking: Booking }>(`/bookings/${bookingId}/report`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      setBooking(data.booking);
      setReportOpen(false);
      setReportReason("");
      toast.success("Report submitted. Our team will review this booking.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit your report.");
    } finally {
      setReportBusy(false);
    }
  }

  async function dismissReport() {
    setReportBusy(true);
    try {
      const data = await apiFetch<{ booking: Booking }>(`/admin/bookings/${bookingId}/report/dismiss`, { method: "PATCH" });
      setBooking(data.booking);
      toast.success("Report dismissed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not dismiss this report.");
    } finally {
      setReportBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-line bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-ink">{booking.packageName}</h1>
            <p className="mt-1 text-sm text-ink-2">{booking.eventType} booking</p>
          </div>
          <div className="flex gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <div className="flex gap-2.5">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
            <div>
              <dt className={dtClass}>Event date</dt>
              <dd className="mt-0.5 text-sm text-ink-2">{booking.eventDate}</dd>
            </div>
          </div>
          <div className="flex gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
            <div>
              <dt className={dtClass}>Location</dt>
              <dd className="mt-0.5 text-sm text-ink-2">{booking.location}</dd>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
            <div>
              <dt className={dtClass}>Guests</dt>
              <dd className="mt-0.5 text-sm text-ink-2">{booking.guests}</dd>
            </div>
          </div>
          <div>
            <dt className={dtClass}>Price per person</dt>
            <dd className="mt-0.5 text-sm text-ink-2">{formatBDT(booking.pricePerPerson)}</dd>
          </div>
          <div>
            <dt className={dtClass}>Total amount</dt>
            <dd className="mt-0.5 text-base font-medium tabular-nums text-ink">{formatBDT(booking.totalAmount)}</dd>
          </div>
          {booking.customer && (
            <div>
              <dt className={dtClass}>Customer</dt>
              <dd className="mt-0.5 text-sm text-ink-2">
                {booking.customer.name} ({booking.customer.email})
              </dd>
            </div>
          )}
          {booking.manager && (
            <div>
              <dt className={dtClass}>Catering by</dt>
              <dd className="mt-0.5 text-sm text-ink-2">{booking.manager.businessName ?? booking.manager.name}</dd>
            </div>
          )}
        </dl>

        <BookingStepper booking={booking} />

        {variant === "admin" && booking.reportedAt && (
          <div className="mt-6 rounded-sm border border-line bg-surface-2 p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-st-failed">Reported issue</p>
                <p className="mt-1 text-ink-2">{booking.reportReason}</p>
                <p className="mt-1 text-xs text-muted">
                  Reported {new Date(booking.reportedAt).toLocaleString()}
                  {booking.customer ? ` by ${booking.customer.name}` : ""}
                </p>
              </div>
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => void dismissReport()}
                className={cn(buttonVariants.secondary, "px-3 text-xs disabled:opacity-50")}
              >
                Dismiss Report
              </button>
            </div>
          </div>
        )}

        {booking.specialInstructions && (
          <div className="mt-6 rounded-sm bg-surface-2 p-4 text-sm">
            <p className="font-medium text-ink">Special instructions</p>
            <p className="mt-1 text-ink-2">{booking.specialInstructions}</p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {variant === "customer" && booking.status === "pending" && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                act(
                  `/bookings/${booking.id}/cancel`,
                  undefined,
                  {
                    title: "Cancel this booking request?",
                    confirmLabel: "Cancel booking",
                  },
                  "Booking request cancelled.",
                )
              }
              className={cn(buttonVariants.ghost, "text-st-failed hover:text-st-failed disabled:opacity-50")}
            >
              Cancel Request
            </button>
          )}
          {variant === "customer" && booking.reportedAt && (
            <span className="self-center text-sm text-muted">
              Issue reported {new Date(booking.reportedAt).toLocaleDateString()} — our team will review this booking.
            </span>
          )}
          {variant === "customer" &&
            !booking.reportedAt &&
            booking.status !== "cancelled" &&
            booking.status !== "rejected" && (
              <button
                type="button"
                disabled={pending}
                onClick={() => setReportOpen((v) => !v)}
                aria-expanded={reportOpen}
                className={buttonVariants.ghost}
              >
                Report an issue
              </button>
            )}
          {variant === "admin" &&
            (booking.status === "pending" ||
              booking.status === "confirmed" ||
              booking.status === "preparation" ||
              booking.status === "in_progress") && (
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  act(
                    `/admin/bookings/${booking.id}/cancel`,
                    undefined,
                    {
                      title: "Cancel this booking (admin)?",
                      description: "The customer will be notified. Completed or paid bookings cannot be cancelled.",
                      confirmLabel: "Cancel booking",
                    },
                    "Booking cancelled.",
                  )
                }
                className={cn(buttonVariants.ghost, "text-st-failed hover:text-st-failed disabled:opacity-50")}
              >
                Cancel Booking (Admin)
              </button>
            )}
          {variant === "manager" && booking.status === "pending" && (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  act(
                    `/bookings/${booking.id}/accept`,
                    undefined,
                    {
                      title: "Accept this booking request?",
                      description: "The customer will be notified and the booking becomes Confirmed. No payment is due yet.",
                      confirmLabel: "Accept booking",
                    },
                    "Booking confirmed.",
                  )
                }
                className={cn(buttonVariants.primary, "disabled:opacity-50")}
              >
                Accept Booking
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  act(
                    `/bookings/${booking.id}/reject`,
                    undefined,
                    {
                      title: "Reject this booking request?",
                      confirmLabel: "Reject booking",
                    },
                    "Booking rejected.",
                  )
                }
                className={cn(buttonVariants.ghost, "text-st-failed hover:text-st-failed disabled:opacity-50")}
              >
                Reject
              </button>
            </>
          )}
          {variant === "manager" && nextStep && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                act(
                  `/bookings/${booking.id}/status`,
                  { status: nextStep.status },
                  nextStep.status === "completed"
                    ? {
                        title: "Mark this event as completed?",
                        description: "The customer will then be able to pay.",
                        confirmLabel: "Mark completed",
                      }
                    : undefined,
                  nextStep.status === "preparation"
                    ? "Preparation started."
                    : nextStep.status === "in_progress"
                      ? "Event is now in progress."
                      : "Event marked completed — the customer can now pay.",
                )
              }
              className={cn(buttonVariants.primary, "disabled:opacity-50")}
            >
              {pending ? "Updating…" : nextStep.label}
            </button>
          )}
        </div>

        {variant === "customer" && reportOpen && !booking.reportedAt && (
          <form onSubmit={submitReport} className="mt-4 rounded-sm border border-line bg-surface-2 p-4">
            <label htmlFor="report-reason" className="text-sm font-medium text-ink">
              What went wrong with this booking?
            </label>
            <textarea
              id="report-reason"
              required
              rows={3}
              maxLength={500}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the issue for the CaterPro team…"
              className="mt-2 w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="submit" disabled={reportBusy || !reportReason.trim()} className={cn(buttonVariants.primary, "px-3 text-xs disabled:opacity-50")}>
                {reportBusy ? "Submitting…" : "Submit Report"}
              </button>
              <button type="button" onClick={() => setReportOpen(false)} className={cn(buttonVariants.ghost, "px-3 text-xs")}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {canPay && (
          <div className="mt-6 border-t border-line pt-5">
            <button
              type="button"
              disabled={pending}
              onClick={handlePay}
              className={cn(buttonVariants.primary, "disabled:opacity-50")}
            >
              {pending ? "Redirecting to payment…" : `Pay ${formatBDT(booking.totalAmount)} Now`}
            </button>
            <p className="mt-2 text-sm text-muted">
              Your event is completed. Pay the full amount securely — payment opens only after completion.
            </p>
          </div>
        )}
        {booking.status === "completed" && booking.paymentStatus === "paid" && (
          <p className="mt-4 text-sm font-medium text-st-paid">This booking has been paid in full.</p>
        )}
      </section>

      <section className="rounded-lg border border-line bg-surface p-6">
        <Eyebrow>Included menu</Eyebrow>
        <h2 className="mt-2 flex items-center gap-2 text-base font-medium text-ink">
          <UtensilsCrossed className="h-5 w-5 text-accent" aria-hidden /> Menu items in this booking
        </h2>
        {booking.menuItems.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No menu snapshot stored for this booking.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {booking.menuItems.map((item) => (
              <li key={item.name} className="rounded-sm border border-line bg-canvas p-4 text-sm">
                <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">{item.foodCategory}</span>
                <p className="mt-1.5 font-medium text-ink">{item.name}</p>
                {item.description && <p className="mt-1 text-ink-2">{item.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {variant === "customer" && booking.status === "completed" && (
        <section className="rounded-lg border border-line bg-surface p-6">
          <Eyebrow>Your review</Eyebrow>
          <h2 className="mt-2 text-base font-medium text-ink">How was the event?</h2>
          {review ? (
            <div className="mt-3">
              <p className="flex gap-0.5" aria-label={`Rated ${review.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    aria-hidden
                    className={cn("h-4 w-4", i < review.rating ? "fill-saffron text-saffron" : "text-line")}
                  />
                ))}
              </p>
              {review.comment && <p className="mt-2 text-sm leading-relaxed text-ink-2">{review.comment}</p>}
              <p className="mt-2 text-xs text-muted">Thanks for sharing your experience.</p>
            </div>
          ) : (
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div>
                <label htmlFor="review-rating" className={labelClass}>
                  Rating
                </label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className={cn(inputClass, "w-44")}
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>
                      {value} star{value === 1 ? "" : "s"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="review-comment" className={labelClass}>
                  Comment <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className={textareaClass}
                  placeholder="How was the food and service?"
                />
              </div>
              <button type="submit" disabled={reviewPending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
                {reviewPending ? "Submitting…" : "Submit Review"}
              </button>
            </form>
          )}
        </section>
      )}

      <ConfirmDialog
        open={confirmReq !== null}
        title={confirmReq?.title ?? "Confirm"}
        description={confirmReq?.description}
        confirmLabel={confirmReq?.confirmLabel ?? "Confirm"}
        danger={confirmReq?.confirmLabel.startsWith("Cancel") || confirmReq?.confirmLabel.startsWith("Reject")}
        busy={pending}
        onConfirm={() => {
          const req = confirmReq;
          setConfirmReq(null);
          if (req) void req.run();
        }}
        onCancel={() => setConfirmReq(null)}
      />

      {/* §7.8 — full-screen-safe loading overlay during payment redirect. */}
      {redirecting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-canvas/85 px-6 text-center backdrop-blur-sm" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-accent" aria-hidden />
          <p className="text-base font-medium text-ink">Redirecting to secure payment…</p>
          <p className="text-sm text-muted">Please don’t close this page.</p>
        </div>
      )}
    </div>
  );
}
