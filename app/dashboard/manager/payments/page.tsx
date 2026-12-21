"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { StatusChip } from "@/components/ui/StatusChip";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatBDT } from "@/lib/utils";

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
const dtClass = "text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
          {data.payments.map((payment) => {
            const expanded = expandedId === payment.id;
            return (
              <article key={payment.id} className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3">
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
                  <div className="flex items-center gap-2">
                    <PaymentStatusBadge status={payment.status} />
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : payment.id)}
                      aria-expanded={expanded}
                      className={cn(buttonVariants.ghost, "px-2 text-xs")}
                    >
                      Details
                      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} aria-hidden />
                    </button>
                  </div>
                </div>
                {expanded && (
                  <div className="mt-4 border-t border-line pt-4">
                    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className={dtClass}>Transaction ID</dt>
                        <dd className="mt-0.5 break-all font-mono text-[13px] text-ink-2">{payment.tranId}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Gateway Payment ID</dt>
                        <dd className="mt-0.5 break-all font-mono text-[13px] text-ink-2">{payment.gatewayTranId ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Amount</dt>
                        <dd className="mt-0.5 tabular-nums text-ink-2">
                          {formatBDT(payment.amount)} · {payment.method ?? "stripe"}
                        </dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Status</dt>
                        <dd className="mt-0.5 text-ink-2">
                          {payment.paidAt ? `Paid ${new Date(payment.paidAt).toLocaleString()}` : "Not paid yet"}
                        </dd>
                      </div>
                      {payment.customer && (
                        <div>
                          <dt className={dtClass}>Customer</dt>
                          <dd className="mt-0.5 text-ink-2">
                            {payment.customer.name} ({payment.customer.email})
                          </dd>
                        </div>
                      )}
                      {payment.eventDate && (
                        <div>
                          <dt className={dtClass}>Event Date</dt>
                          <dd className="mt-0.5 text-ink-2">{payment.eventDate}</dd>
                        </div>
                      )}
                      {payment.status === "refunded" && (
                        <div>
                          <dt className={dtClass}>Refund</dt>
                          <dd className="mt-0.5 break-all font-mono text-[13px] text-ink-2">
                            {payment.refundId ?? "—"}
                            {payment.refundedAt ? ` · ${new Date(payment.refundedAt).toLocaleString()}` : ""}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
