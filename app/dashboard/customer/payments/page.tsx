"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-5 shadow-1";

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
      <h1 className="text-xl font-medium tracking-tight text-ink">Payment History</h1>
      <p className="mt-1 text-sm text-muted">
        Total paid: <span className="font-medium tabular-nums text-ink">{formatBDT(totalPaid)}</span>
      </p>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading payments" />
      ) : payments.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No payments yet. Payments become available after an event is completed.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {payments.map((payment) => (
            <article key={payment.id} className={`flex flex-wrap items-center justify-between gap-3 ${cardClass}`}>
              <div>
                <Link
                  href={`/dashboard/customer/bookings/${payment.bookingId}`}
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  {payment.packageName ?? "Catering booking"}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {formatBDT(payment.amount)} · {payment.method ?? "stripe"} · Tran {payment.tranId}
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
