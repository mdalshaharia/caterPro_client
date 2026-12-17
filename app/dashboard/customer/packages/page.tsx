"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { PackageCard } from "@/components/packages/PackageCard";

export default function CustomerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ packages: CateringPackage[] }>("/packages?limit=9")
      .then((data) => setPackages(data.packages))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-brand-900">Explore Catering Packages</h1>
        <Link href="/packages" className="text-sm font-semibold text-brand-700 hover:underline">
          Search & filter all packages
        </Link>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading packages">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-brand-50" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No packages available yet.
        </p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </section>
  );
}
