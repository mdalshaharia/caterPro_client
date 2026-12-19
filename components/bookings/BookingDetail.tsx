"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, MapPin, Users, UtensilsCrossed } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Booking, Review } from "@/lib/types";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatBDT } from "@/lib/utils";

const NEXT_STEP: Partial<Record<Booking["status"], { status: Booking["status"]; label: string }>> = {
  confirmed: { status: "preparation", label: "Start Preparation" },
  preparation: { status: "in_progress", label: "Mark Service In Progress" },
  in_progress: { status: "completed", label: "Mark Event Completed" },
};

export function BookingDetail({ bookingId, variant }: { bookingId: string; variant: "customer" | "manager" | "admin" }) {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewPending, setReviewPending] = useState(false);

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
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ review: Review }>("/reviews", {
        method: "POST",
        body: JSON.stringify({ bookingId, rating, comment: comment.trim() || null }),
      });
      setReview(data.review);
      setNotice("Thank you — your review has been published.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your review.");
    } finally {
      setReviewPending(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function act(path: string, body?: unknown, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ booking: Booking }>(path, {
        method: "PATCH",
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      setBooking(data.booking);
      setNotice("Booking updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this booking.");
    } finally {
      setPending(false);
    }
  }

  if (error && !booking) {
    return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }
  if (!booking) {
    return <div className="h-64 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading booking" />;
  }

  const nextStep = NEXT_STEP[booking.status];
  const canPay =
    variant === "customer" &&
    booking.status === "completed" &&
    (booking.paymentStatus === "pending" || booking.paymentStatus === "failed");

  async function handlePay() {
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ gatewayUrl: string }>(`/payments/initiate/${bookingId}`, { method: "POST" });
      window.location.href = data.gatewayUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-brand-900">{booking.packageName}</h1>
            <p className="mt-1 text-sm text-stone-600">{booking.eventType} booking</p>
          </div>
          <div className="flex gap-2">
            <BookingStatusBadge status={booking.status} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div className="flex gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-brand-700" aria-hidden />
            <div>
              <dt className="font-semibold text-brand-900">Event date</dt>
              <dd className="text-stone-600">{booking.eventDate}</dd>
            </div>
          </div>
          <div className="flex gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-brand-700" aria-hidden />
            <div>
              <dt className="font-semibold text-brand-900">Location</dt>
              <dd className="text-stone-600">{booking.location}</dd>
            </div>
          </div>
          <div className="flex gap-2">
            <Users className="h-4 w-4 shrink-0 text-brand-700" aria-hidden />
            <div>
              <dt className="font-semibold text-brand-900">Guests</dt>
              <dd className="text-stone-600">{booking.guests}</dd>
            </div>
          </div>
          <div>
            <dt className="font-semibold text-brand-900">Price per person</dt>
            <dd className="text-stone-600">{formatBDT(booking.pricePerPerson)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-brand-900">Total amount</dt>
            <dd className="text-base font-bold text-brand-900">{formatBDT(booking.totalAmount)}</dd>
          </div>
          {booking.customer && (
            <div>
              <dt className="font-semibold text-brand-900">Customer</dt>
              <dd className="text-stone-600">{booking.customer.name} ({booking.customer.email})</dd>
            </div>
          )}
          {booking.manager && (
            <div>
              <dt className="font-semibold text-brand-900">Catering by</dt>
              <dd className="text-stone-600">{booking.manager.businessName ?? booking.manager.name}</dd>
            </div>
          )}
        </dl>

        {booking.specialInstructions && (
          <div className="mt-5 rounded-xl bg-cream p-4 text-sm">
            <p className="font-semibold text-brand-900">Special instructions</p>
            <p className="mt-1 text-stone-600">{booking.specialInstructions}</p>
          </div>
        )}

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

        <div className="mt-6 flex flex-wrap gap-2">
          {variant === "customer" && booking.status === "pending" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => act(`/bookings/${booking.id}/cancel`, undefined, "Cancel this booking request?")}
              className="rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              Cancel Request
            </button>
          )}
          {variant === "manager" && booking.status === "pending" && (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => act(`/bookings/${booking.id}/accept`)}
                className={cn(buttonVariants.primary, "disabled:opacity-50")}
              >
                Accept Booking
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => act(`/bookings/${booking.id}/reject`, undefined, "Reject this booking request?")}
                className="rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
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
                  nextStep.status === "completed" ? "Mark this event as completed? The customer will then be able to pay." : undefined,
                )
              }
              className={cn(buttonVariants.primary, "disabled:opacity-50")}
            >
              {pending ? "Updating…" : nextStep.label}
            </button>
          )}
        </div>

        {canPay && (
          <div className="mt-6">
            <button
              type="button"
              disabled={pending}
              onClick={handlePay}
              className={cn(buttonVariants.primary, "disabled:opacity-50")}
            >
              {pending ? "Redirecting to payment…" : `Pay ${formatBDT(booking.totalAmount)} Now`}
            </button>
            <p className="mt-2 text-sm text-stone-500">
              Your event is completed. Pay the full amount securely — payment opens only after completion.
            </p>
          </div>
        )}
        {booking.status === "completed" && booking.paymentStatus === "paid" && (
          <p className="mt-4 text-sm font-medium text-emerald-700">This booking has been paid in full.</p>
        )}
      </section>

      <section className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-brand-900">
          <UtensilsCrossed className="h-5 w-5 text-brand-700" aria-hidden /> Included Menu Items
        </h2>
        {booking.menuItems.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No menu snapshot stored for this booking.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {booking.menuItems.map((item) => (
              <li key={item.name} className="rounded-xl bg-cream p-4 text-sm">
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-800">{item.foodCategory}</span>
                <p className="mt-2 font-semibold text-brand-900">{item.name}</p>
                {item.description && <p className="mt-1 text-stone-600">{item.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {variant === "customer" && booking.status === "completed" && (
        <section className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-brand-900">Your Review</h2>
          {review ? (
            <div className="mt-3">
              <p className="text-amber-500" aria-label={`Rated ${review.rating} out of 5`}>
                {"★".repeat(review.rating)}
                <span className="text-stone-300">{"★".repeat(5 - review.rating)}</span>
              </p>
              {review.comment && <p className="mt-2 text-sm leading-relaxed text-stone-600">{review.comment}</p>}
              <p className="mt-2 text-xs text-stone-400">Thanks for sharing your experience.</p>
            </div>
          ) : (
            <form onSubmit={submitReview} className="mt-4 space-y-4">
              <div>
                <label htmlFor="review-rating" className="mb-1 block text-sm font-medium text-stone-700">Rating</label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-40 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                >
                  {[5, 4, 3, 2, 1].map((value) => (
                    <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="review-comment" className="mb-1 block text-sm font-medium text-stone-700">
                  Comment <span className="font-normal text-stone-400">(optional)</span>
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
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
    </div>
  );
}
