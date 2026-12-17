"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

interface ManagerPaymentsResponse {
  payments: Payment[];
  totalReceived: number;
  awaitingPayments: {
    bookingId: string;
    packageName: string;
    eventDate: string;
    totalAmount: number;
    paymentStatus: string;
  }[];
  totalAwaiting: number;
}

export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<ManagerPaymentsResponse>("/manager/payments")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error && !data) {
    return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }
  if (!data) {
    return <div className="h-64 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading payments" />;
  }

  const paidCount = data.payments.filter((p) => p.status === "paid").length;

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Payments & Revenue</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Total revenue received</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">{formatBDT(data.totalReceived)}</p>
        </div>
        <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Successful transactions</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">{paidCount}</p>
        </div>
        <div className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
          <p className="text-sm text-stone-500">Awaiting payment</p>
          <p className="mt-1 text-2xl font-bold text-brand-900">{formatBDT(data.totalAwaiting)}</p>
          <p className="text-xs text-stone-500">{data.awaitingPayments.length} completed booking(s)</p>
        </div>
      </div>

      {data.awaitingPayments.length > 0 && (
        <div className="mt-8">
          <h2 className="font-semibold text-brand-900">Completed — Awaiting Customer Payment</h2>
          <div className="mt-3 space-y-3">
            {data.awaitingPayments.map((item) => (
              <article key={item.bookingId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div>
                  <Link href={`/dashboard/manager/bookings/${item.bookingId}`} className="font-semibold text-brand-900 hover:underline">
                    {item.packageName}
                  </Link>
                  <p className="text-sm text-stone-600">{item.eventDate} · {formatBDT(item.totalAmount)}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Awaiting Payment</span>
              </article>
            ))}
          </div>
        </div>
      )}

      <h2 className="mt-8 font-semibold text-brand-900">Transactions</h2>
      {data.payments.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-brand-700/30 bg-white p-8 text-center text-stone-500">
          No payment attempts yet. Transactions appear after customers pay for completed events.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {data.payments.map((payment) => (
            <article key={payment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm">
              <div>
                <Link href={`/dashboard/manager/bookings/${payment.bookingId}`} className="font-semibold text-brand-900 hover:underline">
                  {payment.packageName ?? "Catering booking"}
                </Link>
                <p className="text-sm text-stone-600">
                  {payment.customer ? `${payment.customer.name} · ` : ""}
                  {formatBDT(payment.amount)} · {payment.method ?? "sslcommerz"} · Tran {payment.tranId}
                </p>
              </div>
              <PaymentStatusBadge status={payment.status} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
