"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ManagerStats } from "@/lib/types";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { MonthlyRevenueChart, StatusDistributionChart } from "@/components/dashboard/Charts";
import { formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-6 shadow-1";

export default function ManagerOverviewPage() {
  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<ManagerStats>("/stats/manager")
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
        <StatCard label="Total Catering Packages" value={String(stats.totalPackages)} />
        <StatCard label="Total Booking Requests" value={String(stats.totalBookingRequests)} />
        <StatCard label="Confirmed Bookings" value={String(stats.confirmedBookings)} hint="Includes preparation / in progress" />
        <StatCard label="Completed Events" value={String(stats.completedEvents)} />
        <StatCard label="Total Revenue Received" value={formatBDT(stats.totalRevenue)} />
        <StatCard label="Successful Transactions" value={String(stats.successfulTransactions)} />
        <StatCard label="Completed Awaiting Payment" value={String(stats.awaitingPayment)} hint="Events delivered, payment not yet received" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="text-base font-medium text-ink">Monthly Revenue</h2>
          <div className="mt-4">
            <MonthlyRevenueChart data={stats.monthlyRevenue} />
          </div>
        </div>
        <div className={cardClass}>
          <h2 className="text-base font-medium text-ink">Booking Status Distribution</h2>
          <div className="mt-4">
            <StatusDistributionChart data={stats.statusDistribution} />
          </div>
        </div>
      </div>

      <div className={`mt-8 ${cardClass}`}>
        <h2 className="text-base font-medium text-ink">Most Popular Packages</h2>
        {stats.popularPackages.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No bookings yet — popular packages will rank here.</p>
        ) : (
          <ol className="mt-4 space-y-2">
            {stats.popularPackages.map((pkg, i) => (
              <li key={pkg.packageId ?? i} className="flex items-center justify-between rounded-sm border border-line bg-canvas px-4 py-3 text-sm">
                <span className="font-medium text-ink">
                  <span className="mr-2 font-mono font-light tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                  {pkg.packageName ?? "Deleted package"}
                </span>
                <span className="text-muted">
                  {pkg.bookings} booking{pkg.bookings === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
