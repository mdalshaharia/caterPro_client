"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { cn, formatBDT } from "@/lib/utils";

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ packages: CateringPackage[] }>("/manager/packages");
      setPackages(data.packages);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function handleDelete(pkg: CateringPackage) {
    if (!window.confirm(`Delete “${pkg.name}”? Packages with bookings will be deactivated instead.`)) return;
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ message: string }>("/packages/" + pkg.id, { method: "DELETE" });
      setNotice(data.message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this package.");
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-brand-900">My Catering Packages</h1>
        <ButtonLink href="/dashboard/manager/packages/new">
          <Plus className="h-4 w-4" aria-hidden /> Create Package
        </ButtonLink>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading packages" />
      ) : packages.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          You have not created any packages yet.{" "}
          <Link href="/dashboard/manager/packages/new" className="font-semibold text-brand-700 hover:underline">
            Create your first package
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {packages.map((pkg) => (
            <article key={pkg.id} className="flex flex-col gap-4 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pkg.image} alt="" className="h-20 w-full rounded-xl object-cover sm:w-28" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-brand-900">{pkg.name}</h2>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", pkg.isActive ? "bg-brand-50 text-brand-800" : "bg-stone-100 text-stone-500")}>
                    {pkg.isActive ? "Active" : "Inactive"}
                  </span>
                  {pkg.isFeatured && (
                    <span className="rounded-full bg-accent-500/15 px-2.5 py-0.5 text-xs font-semibold text-accent-600">Featured</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-stone-600">
                  {formatBDT(pkg.pricePerPerson)}/person · Min {pkg.minGuests} guests · {pkg.menuItems.length} menu items
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/manager/packages/${pkg.id}/edit`} className={cn(buttonVariants.secondary, "px-3 py-2")}>
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(pkg)}
                  aria-label={`Delete ${pkg.name}`}
                  className="rounded-full border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
