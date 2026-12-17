"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { AdminStats } from "@/lib/types";
import { StatCard, StatsLoading } from "@/components/dashboard/StatCard";
import { MonthlyRevenueChart, StatusDistributionChart } from "@/components/dashboard/Charts";
import { formatBDT } from "@/lib/utils";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<AdminStats>("/stats/admin")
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
        <StatCard label="Registered Customers" value={String(stats.totalCustomers)} />
        <StatCard label="Catering Managers" value={String(stats.totalManagers)} />
        <StatCard label="Total Packages" value={String(stats.totalPackages)} />
        <StatCard label="Total Bookings" value={String(stats.totalBookings)} />
        <StatCard label="Completed Events" value={String(stats.totalCompletedEvents)} />
        <StatCard label="Total Revenue Received" value={formatBDT(stats.totalRevenueReceived)} />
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
          <p className="mt-3 text-sm text-stone-500">No bookings yet.</p>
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
