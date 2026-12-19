"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { CateringPackage, Category } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatBDT } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

interface AdminPackage extends CateringPackage {
  managerName?: string | null;
  managerBusinessName?: string | null;
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isActive, setIsActive] = useState("");
  const [managerId, setManagerId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("managerId");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl) setManagerId(fromUrl);
    apiFetch<{ categories: Category[] }>("/categories")
      .then((data) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search.trim()) params.set("search", search.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (isActive) params.set("isActive", isActive);
    if (managerId) params.set("managerId", managerId);
    try {
      const data = await apiFetch<{ packages: AdminPackage[]; total: number; totalPages: number }>(
        `/admin/packages?${params}`,
      );
      setPackages(data.packages);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load packages.");
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryId, isActive, managerId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function toggleVisibility(pkg: AdminPackage) {
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/admin/packages/${pkg.id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });
      setNotice(`${pkg.name} is now ${pkg.isActive ? "hidden from the public site" : "visible on the public site"}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update visibility.");
    }
  }

  async function handleDelete(pkg: AdminPackage) {
    if (!window.confirm(`Remove “${pkg.name}”? Packages with bookings will be deactivated instead of deleted.`)) return;
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ message: string }>(`/packages/${pkg.id}`, { method: "DELETE" });
      setNotice(data.message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove this package.");
    }
  }

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Manage Packages</h1>
      <p className="mt-1 text-sm text-stone-600">
        {loading ? "Loading…" : `${total} package${total === 1 ? "" : "s"} on the platform`}
      </p>

      <div className="mt-6 grid gap-3 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm sm:grid-cols-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by package name" aria-label="Search packages" className={inputClass} />
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} aria-label="Filter by category" className={inputClass}>
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <select value={isActive} onChange={(e) => { setIsActive(e.target.value); setPage(1); }} aria-label="Filter by visibility" className={inputClass}>
          <option value="">All visibility</option>
          <option value="true">Active (visible)</option>
          <option value="false">Inactive (hidden)</option>
        </select>
      </div>
      {managerId && (
        <p className="mt-3 text-sm text-stone-600">
          Filtered by manager.{" "}
          <button type="button" onClick={() => { setManagerId(""); setPage(1); }} className="font-semibold text-brand-700 hover:underline">
            Clear manager filter
          </button>
        </p>
      )}

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading packages" />
      ) : packages.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No packages match these filters.
        </p>
      ) : (
        <>
          <div className="mt-6 space-y-3">
            {packages.map((pkg) => (
              <article key={pkg.id} className="flex flex-col gap-4 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pkg.image} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-brand-900">{pkg.name}</h2>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", pkg.isActive ? "bg-brand-50 text-brand-800" : "bg-stone-100 text-stone-500")}>
                      {pkg.isActive ? "Visible" : "Hidden"}
                    </span>
                    {pkg.isFeatured && (
                      <span className="rounded-full bg-accent-500/15 px-2.5 py-0.5 text-xs font-semibold text-accent-600">Featured</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {pkg.managerBusinessName ?? pkg.managerName ?? "—"} · {pkg.categoryName ?? "—"} · {formatBDT(pkg.pricePerPerson)}/person · Min {pkg.minGuests} guests
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-stone-500">
                    Menu: {pkg.menuItems.map((m) => m.name).join(", ") || "—"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {pkg.isActive && (
                      <Link href={`/packages/${pkg.id}`} className={cn(buttonVariants.secondary, "px-3 py-1.5 text-xs")}>
                        View Public Page
                      </Link>
                    )}
                    <button type="button" onClick={() => toggleVisibility(pkg)} className={cn(buttonVariants.ghost, "px-3 py-1.5 text-xs")}>
                      {pkg.isActive ? "Hide from Site" : "Make Visible"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(pkg)}
                      className="rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                      Remove Package
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Package pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className={cn(buttonVariants.secondary, "disabled:opacity-50")}>
                Previous
              </button>
              <span className="text-sm text-stone-600">Page {page} of {totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className={cn(buttonVariants.secondary, "disabled:opacity-50")}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
