"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import type { SessionUser } from "@/lib/auth-client";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { StatusChip } from "@/components/ui/StatusChip";
import { formatBDT } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-5 shadow-1";

const STATUSES = ["", "pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];
const PAYMENTS = ["", "pending", "paid", "failed", "refunded"];

function titleCaseEnum(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [managerId, setManagerId] = useState("");
  const [date, setDate] = useState("");
  const [reportedOnly, setReportedOnly] = useState(false);
  const [managers, setManagers] = useState<SessionUser[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("managerId");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl) setManagerId(fromUrl);
    apiFetch<{ users: SessionUser[] }>("/admin/users?role=manager&limit=100")
      .then((data) => setManagers(data.users))
      .catch(() => setManagers([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (managerId) params.set("managerId", managerId);
    if (date) params.set("date", date);
    if (reportedOnly) params.set("reported", "true");
    try {
      const data = await apiFetch<{ bookings: Booking[] }>(`/admin/bookings${params.toString() ? `?${params}` : ""}`);
      setBookings(data.bookings);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, managerId, date, reportedOnly]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">All Bookings</h1>

      <div className="mt-6 grid gap-3 rounded-lg border border-line bg-surface p-4 shadow-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by customer name" aria-label="Search bookings by customer name" className={inputClass} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by booking status" className={inputClass}>
          {STATUSES.map((s) => (
            <option key={s || "all"} value={s}>{s ? titleCaseEnum(s) : "All statuses"}</option>
          ))}
        </select>
        <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} aria-label="Filter by payment status" className={inputClass}>
          {PAYMENTS.map((s) => (
            <option key={s || "all-payments"} value={s}>{s ? titleCaseEnum(s) : "All payment statuses"}</option>
          ))}
        </select>
        <select value={managerId} onChange={(e) => setManagerId(e.target.value)} aria-label="Filter by catering manager" className={inputClass}>
          <option value="">All managers</option>
          {managers.map((manager) => (
            <option key={manager.id} value={manager.id}>{manager.businessName ?? manager.name}</option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter by event date" className={inputClass} />
        <select value={reportedOnly ? "true" : ""} onChange={(e) => setReportedOnly(e.target.value === "true")} aria-label="Filter by reported issues" className={inputClass}>
          <option value="">All bookings</option>
          <option value="true">Reported only</option>
        </select>
      </div>

      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading bookings" />
      ) : bookings.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No bookings match these filters.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {bookings.map((booking) => (
            <article key={booking.id} className={cardClass}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/dashboard/admin/bookings/${booking.id}`} className="font-medium text-ink underline-offset-4 hover:underline">
                    {booking.packageName}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {booking.customer ? `${booking.customer.name} · ` : ""}
                    {booking.eventType} · {booking.eventDate} · {booking.guests} guests · {formatBDT(booking.totalAmount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <BookingStatusBadge status={booking.status} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                  {booking.reportedAt && <StatusChip tone="failed">Reported</StatusChip>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
