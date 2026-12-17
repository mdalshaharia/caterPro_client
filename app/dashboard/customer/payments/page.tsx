"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ payments: Payment[] }>("/payments/mine")
      .then((data) => setPayments(data.payments))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Payment History</h1>
      <p className="mt-1 text-sm text-stone-600">
        Total paid: <span className="font-semibold text-brand-900">{formatBDT(totalPaid)}</span>
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading payments" />
      ) : payments.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No payments yet. Payments become available after an event is completed.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {payments.map((payment) => (
            <article key={payment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
              <div>
                <Link href={`/dashboard/customer/bookings/${payment.bookingId}`} className="font-semibold text-brand-900 hover:underline">
                  {payment.packageName ?? "Catering booking"}
                </Link>
                <p className="mt-1 text-sm text-stone-600">
                  {formatBDT(payment.amount)} · {payment.method ?? "sslcommerz"} · Tran {payment.tranId}
                  {payment.paidAt ? ` · Paid ${new Date(payment.paidAt).toLocaleDateString()}` : ""}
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
