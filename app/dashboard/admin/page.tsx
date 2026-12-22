"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { AdminStats } from "@/lib/types";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { MonthlyRevenueChart, StatusDistributionChart } from "@/components/dashboard/Charts";
import { formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-6 shadow-1";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<AdminStats>("/stats/admin")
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
        <StatCard label="Registered Customers" value={String(stats.totalCustomers)} />
        <StatCard label="Catering Managers" value={String(stats.totalManagers)} />
        <StatCard label="Total Packages" value={String(stats.totalPackages)} />
        <StatCard label="Total Bookings" value={String(stats.totalBookings)} />
        <StatCard label="Completed Events" value={String(stats.totalCompletedEvents)} />
        <StatCard label="Total Revenue Received" value={formatBDT(stats.totalRevenueReceived)} />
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
          <p className="mt-3 text-sm text-muted">No bookings yet.</p>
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

      <div className={`mt-8 ${cardClass}`}>
        <h2 className="text-base font-medium text-ink">Bookings by Catering Manager</h2>
        {stats.bookingsByManager.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No bookings yet.</p>
        ) : (
          <ol className="mt-4 space-y-2">
            {stats.bookingsByManager.map((row, i) => (
              <li key={row.managerId ?? i} className="flex items-center justify-between rounded-sm border border-line bg-canvas px-4 py-3 text-sm">
                <span className="font-medium text-ink">
                  <span className="mr-2 font-mono font-light tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                  {row.businessName ?? row.managerName ?? "Unknown manager"}
                </span>
                <span className="text-muted">
                  {row.bookings} booking{row.bookings === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
