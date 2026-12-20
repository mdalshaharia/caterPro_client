"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { StatusChip } from "@/components/ui/StatusChip";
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

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";

export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<ManagerPaymentsResponse>("/manager/payments")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error && !data) {
    return (
      <p role="alert" className={errorClass}>
        {error}
      </p>
    );
  }
  if (!data) return <StatsLoading />;

  const paidCount = data.payments.filter((p) => p.status === "paid").length;

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Payments &amp; Revenue</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Revenue Received" value={formatBDT(data.totalReceived)} />
        <StatCard label="Successful Transactions" value={String(paidCount)} />
        <StatCard
          label="Awaiting Payment"
          value={formatBDT(data.totalAwaiting)}
          hint={`${data.awaitingPayments.length} completed booking(s)`}
        />
      </div>

      {data.awaitingPayments.length > 0 && (
        <div className="mt-8">
          <h2 className="text-base font-medium text-ink">Completed — Awaiting Customer Payment</h2>
          <div className="mt-3 space-y-3">
            {data.awaitingPayments.map((item) => (
              <article key={item.bookingId} className={`flex flex-wrap items-center justify-between gap-3 ${cardClass}`}>
                <div>
                  <Link
                    href={`/dashboard/manager/bookings/${item.bookingId}`}
                    className="font-medium text-ink underline-offset-4 hover:underline"
                  >
                    {item.packageName}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {item.eventDate} · {formatBDT(item.totalAmount)}
                  </p>
                </div>
                <StatusChip tone="pending">Awaiting Payment</StatusChip>
              </article>
            ))}
          </div>
        </div>
      )}

      <h2 className="mt-8 text-base font-medium text-ink">Transactions</h2>
      {data.payments.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
          No payment attempts yet. Transactions appear after customers pay for completed events.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {data.payments.map((payment) => (
            <article key={payment.id} className={`flex flex-wrap items-center justify-between gap-3 ${cardClass}`}>
              <div>
                <Link
                  href={`/dashboard/manager/bookings/${payment.bookingId}`}
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  {payment.packageName ?? "Catering booking"}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {payment.customer ? `${payment.customer.name} · ` : ""}
                  {formatBDT(payment.amount)} · {payment.method ?? "stripe"} · Tran {payment.tranId}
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
