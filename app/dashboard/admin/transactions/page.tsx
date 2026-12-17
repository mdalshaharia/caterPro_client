"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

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
      <h1 className="text-xl font-bold text-brand-900">Transactions</h1>
      <p className="mt-1 text-sm text-stone-600">
        Platform revenue received: <span className="font-semibold text-brand-900">{formatBDT(totalRevenue)}</span>
      </p>

      <div className="mt-6 max-w-xs">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter transactions by status" className={inputClass}>
          {STATUSES.map((s) => (
            <option key={s || "all"} value={s}>{s ? s : "All statuses"}</option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading transactions" />
      ) : payments.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No transactions in this view yet.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {payments.map((payment) => (
            <article key={payment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm">
              <div>
                <Link href={`/dashboard/admin/bookings/${payment.bookingId}`} className="font-semibold text-brand-900 hover:underline">
                  {payment.packageName ?? "Catering booking"}
                </Link>
                <p className="text-sm text-stone-600">
                  {payment.customer ? `${payment.customer.name} · ` : ""}
                  {payment.manager?.businessName ?? payment.manager?.name ?? ""} · {formatBDT(payment.amount)} ·{" "}
                  {payment.method ?? "sslcommerz"} · Tran {payment.tranId}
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
