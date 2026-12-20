"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { CustomerStats } from "@/lib/types";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/BookingBadges";
import { formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<CustomerStats>("/stats/customer")
      .then(setStats)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error && !stats) {
    return (
      <p role="alert" className={errorClass}>
        {error}
      </p>
    );
  }
  if (!stats) return <StatsLoading />;

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Dashboard Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Bookings" value={String(stats.totalBookings)} />
        <StatCard label="Pending Requests" value={String(stats.pendingRequests)} />
        <StatCard label="Confirmed Bookings" value={String(stats.confirmedBookings)} hint="Includes events in preparation / in progress" />
        <StatCard label="Completed Events" value={String(stats.completedEvents)} />
        <StatCard label="Total Amount Paid" value={formatBDT(stats.totalAmountPaid)} />
      </div>

      <div className="mt-8 rounded-lg border border-line bg-surface p-6 shadow-1">
        <h2 className="text-base font-medium text-ink">Recent Bookings</h2>
        {stats.recentBookings.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No bookings yet.{" "}
            <Link href="/packages" className="font-medium text-accent underline-offset-4 hover:underline">
              Explore packages
            </Link>
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {stats.recentBookings.map((booking) => (
              <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link
                    href={`/dashboard/customer/bookings/${booking.id}`}
                    className="font-medium text-ink underline-offset-4 hover:underline"
                  >
                    {booking.packageName}
                  </Link>
                  <p className="mt-0.5 text-sm text-muted">
                    {booking.eventType} · {booking.eventDate} · {formatBDT(booking.totalAmount)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <BookingStatusBadge status={booking.status} />
                  <PaymentStatusBadge status={booking.paymentStatus} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
