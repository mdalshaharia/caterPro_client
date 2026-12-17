"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ManagerStats } from "@/lib/types";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { MonthlyRevenueChart, StatusDistributionChart } from "@/components/dashboard/Charts";
import { formatBDT } from "@/lib/utils";

export default function ManagerOverviewPage() {
  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<ManagerStats>("/stats/manager")
      .then(setStats)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error && !stats) {
    return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }
  if (!stats) return <StatsLoading />;

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Dashboard Overview</h1>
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
        <div className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-brand-900">Monthly Revenue</h2>
          <div className="mt-4">
            <MonthlyRevenueChart data={stats.monthlyRevenue} />
          </div>
        </div>
        <div className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-brand-900">Booking Status Distribution</h2>
          <div className="mt-4">
            <StatusDistributionChart data={stats.statusDistribution} />
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-brand-900">Most Popular Packages</h2>
        {stats.popularPackages.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No bookings yet — popular packages will rank here.</p>
        ) : (
          <ol className="mt-4 space-y-2">
            {stats.popularPackages.map((pkg, i) => (
              <li key={pkg.packageId ?? i} className="flex items-center justify-between rounded-xl bg-cream px-4 py-3 text-sm">
                <span className="font-medium text-brand-900">{i + 1}. {pkg.packageName ?? "Deleted package"}</span>
                <span className="text-stone-600">{pkg.bookings} booking{pkg.bookings === 1 ? "" : "s"}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
