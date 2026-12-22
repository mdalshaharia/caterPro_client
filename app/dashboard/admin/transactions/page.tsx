"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { AwaitingPaymentBooking, Payment } from "@/lib/types";
import { PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusChip } from "@/components/ui/StatusChip";
import { cn, formatBDT } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";
const dtClass = "text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

const STATUSES = ["", "paid", "pending", "failed", "refunded"];

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [awaiting, setAwaiting] = useState<AwaitingPaymentBooking[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [toRefund, setToRefund] = useState<Payment | null>(null);
  const [busy, setBusy] = useState(false);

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

  const loadAwaiting = useCallback(async () => {
    try {
      const data = await apiFetch<{ bookings: AwaitingPaymentBooking[] }>("/admin/awaiting-payments");
      setAwaiting(data.bookings);
    } catch {
      setAwaiting([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    void loadAwaiting();
  }, [load, loadAwaiting]);

  async function confirmRefund() {
    if (!toRefund) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/payments/${toRefund.id}/refund`, { method: "POST" });
      toast.success(`Refunded ${formatBDT(toRefund.amount)} for ${toRefund.packageName ?? "this booking"}.`);
      setToRefund(null);
      setExpandedId(null);
      await load();
      await loadAwaiting();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not refund this payment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Transactions</h1>
      <p className="mt-1 text-sm text-muted">
        Platform revenue received: <span className="font-medium tabular-nums text-ink">{formatBDT(totalRevenue)}</span>
      </p>

      {awaiting.length > 0 && (
        <div className="mt-6">
          <h2 className="text-base font-medium text-ink">
            Completed — Awaiting Payment <span className="text-muted">({awaiting.length})</span>
          </h2>
          <div className="mt-3 space-y-3">
            {awaiting.map((booking) => (
              <article key={booking.id} className={`flex flex-wrap items-center justify-between gap-3 ${cardClass}`}>
                <div>
                  <Link href={`/dashboard/admin/bookings/${booking.id}`} className="font-medium text-ink underline-offset-4 hover:underline">
                    {booking.packageName}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {booking.customer ? `${booking.customer.name} · ` : ""}
                    {booking.manager?.businessName ?? booking.manager?.name ?? ""} · {booking.eventDate} ·{" "}
                    {formatBDT(booking.totalAmount)}
                  </p>
                </div>
                <StatusChip tone="pending">Awaiting Payment</StatusChip>
              </article>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 max-w-xs">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter transactions by status" className={inputClass}>
          {STATUSES.map((s) => (
            <option key={s || "all"} value={s}>{s ? s.charAt(0).toUpperCase() + s.slice(1) : "All statuses"}</option>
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
          {payments.map((payment) => {
            const expanded = expandedId === payment.id;
            return (
              <article key={payment.id} className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3">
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
                      {payment.manager && (
                        <div>
                          <dt className={dtClass}>Catering Manager</dt>
                          <dd className="mt-0.5 text-ink-2">{payment.manager.businessName ?? payment.manager.name}</dd>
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
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`/dashboard/admin/bookings/${payment.bookingId}`} className={cn(buttonVariants.secondary, "px-3 text-xs")}>
                        View Booking
                      </Link>
                      {payment.status === "paid" && (
                        <button
                          type="button"
                          onClick={() => setToRefund(payment)}
                          className={cn(buttonVariants.ghost, "px-3 text-xs text-st-failed hover:text-st-failed")}
                        >
                          Refund Payment
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={toRefund !== null}
        title={toRefund ? `Refund ${formatBDT(toRefund.amount)}?` : "Refund payment"}
        description={
          toRefund
            ? `This returns the full payment for ${toRefund.packageName ?? "this booking"} via Stripe and marks it Refunded. This cannot be undone.`
            : undefined
        }
        confirmLabel="Refund payment"
        danger
        busy={busy}
        onConfirm={confirmRefund}
        onCancel={() => setToRefund(null)}
      />
    </section>
  );
}
