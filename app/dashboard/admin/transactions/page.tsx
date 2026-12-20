"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";

const STATUSES = ["", "paid", "pending", "failed", "refunded"];

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ payments: Payment[]; totalRevenue: number }>(
        `/admin/transactions${status ? `?status=${status}` : ""}`,
      );
      setPayments(data.payments);
      setTotalRevenue(data.totalRevenue);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load transactions.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Transactions</h1>
      <p className="mt-1 text-sm text-muted">
        Platform revenue received: <span className="font-medium tabular-nums text-ink">{formatBDT(totalRevenue)}</span>
      </p>

      <div className="mt-6 max-w-xs">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter transactions by status" className={inputClass}>
          {STATUSES.map((s) => (
            <option key={s || "all"} value={s}>{s ? s : "All statuses"}</option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading transactions" />
      ) : payments.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No transactions in this view yet.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {payments.map((payment) => (
            <article key={payment.id} className={`flex flex-wrap items-center justify-between gap-3 ${cardClass}`}>
              <div>
                <Link href={`/dashboard/admin/bookings/${payment.bookingId}`} className="font-medium text-ink underline-offset-4 hover:underline">
                  {payment.packageName ?? "Catering booking"}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {payment.customer ? `${payment.customer.name} · ` : ""}
                  {payment.manager?.businessName ?? payment.manager?.name ?? ""} · {formatBDT(payment.amount)} ·{" "}
                  {payment.method ?? "stripe"} · Tran {payment.tranId}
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
