"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Booking } from "@/lib/types";
import type { SessionUser } from "@/lib/auth-client";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

const STATUSES = ["", "pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];
const PAYMENTS = ["", "pending", "paid", "failed", "refunded"];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [managerId, setManagerId] = useState("");
  const [date, setDate] = useState("");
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
    try {
      const data = await apiFetch<{ bookings: Booking[] }>(`/admin/bookings${params.toString() ? `?${params}` : ""}`);
      setBookings(data.bookings);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, managerId, date]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">All Bookings</h1>

      <div className="mt-6 grid gap-3 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by customer name" aria-label="Search bookings by customer name" className={inputClass} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by booking status" className={inputClass}>
          {STATUSES.map((s) => (
            <option key={s || "all"} value={s}>{s ? s.replace("_", " ") : "All statuses"}</option>
          ))}
        </select>
        <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} aria-label="Filter by payment status" className={inputClass}>
          {PAYMENTS.map((s) => (
            <option key={s || "all-payments"} value={s}>{s ? s : "All payment statuses"}</option>
          ))}
        </select>
        <select value={managerId} onChange={(e) => setManagerId(e.target.value)} aria-label="Filter by catering manager" className={inputClass}>
          <option value="">All managers</option>
          {managers.map((manager) => (
            <option key={manager.id} value={manager.id}>{manager.businessName ?? manager.name}</option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter by event date" className={inputClass} />
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading bookings" />
      ) : bookings.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No bookings match these filters.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {bookings.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-brand-900/10 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/dashboard/admin/bookings/${booking.id}`} className="font-semibold text-brand-900 hover:underline">
                    {booking.packageName}
                  </Link>
                  <p className="mt-1 text-sm text-stone-600">
                    {booking.customer ? `${booking.customer.name} · ` : ""}
                    {booking.eventType} · {booking.eventDate} · {booking.guests} guests · {formatBDT(booking.totalAmount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <BookingStatusBadge status={booking.status} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
