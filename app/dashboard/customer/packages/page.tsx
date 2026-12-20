"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { PackageCard } from "@/components/packages/PackageCard";
import { SkeletonCard } from "@/components/ui/Skeleton";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";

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
        <h1 className="text-xl font-medium tracking-tight text-ink">Explore Catering Packages</h1>
        <Link href="/packages" className="text-[13px] font-medium text-accent underline-offset-4 hover:underline">
          Search &amp; filter all packages
        </Link>
      </div>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}
      {loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading packages">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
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
