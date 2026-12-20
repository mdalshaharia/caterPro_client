"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PaymentResultPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus(params.get("status"));
    setBookingId(params.get("bookingId"));
  }, []);

  const paid = status === "paid";
  const bookingHref = bookingId ? `/dashboard/customer/bookings/${bookingId}` : "/dashboard/customer/bookings";

  return (
    <section className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
      {paid ? (
        <CheckCircle2 className="mx-auto h-14 w-14 text-st-paid" aria-hidden />
      ) : (
        <XCircle className="mx-auto h-14 w-14 text-st-failed" aria-hidden />
      )}
      <h1 className="mt-4 text-2xl font-medium tracking-tight text-ink">
        {status === null ? "Checking payment…" : paid ? "Payment successful" : "Payment not completed"}
      </h1>
      <p className="mt-3 text-ink-2">
        {paid
          ? "Thank you — your payment has been verified and this booking is marked as paid."
          : "Your payment was not completed. You can try again from your booking details — no amount has been charged for this attempt."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={bookingHref} className={buttonVariants.primary}>
          View Booking
        </Link>
        <Link href="/dashboard/customer/payments" className={cn(buttonVariants.secondary)}>
          Payment History
        </Link>
      </div>
    </section>
  );
}
