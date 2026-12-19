"use client";

import { useCallback, useEffect, useState } from "react";
import { SearchX } from "lucide-react";
import { API_URL } from "@/lib/config";
import type { CateringPackage, Category, PackageListResponse } from "@/lib/types";
import { PackageCard } from "@/components/packages/PackageCard";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

const PAGE_LIMIT = 9;

export default function PackagesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  // Support deep links like /packages?categoryId=... from Home category cards.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("categoryId");
    // Deep-link initialization once on mount (client-only value).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl) setCategoryId(fromUrl);
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => (res.ok ? res.json() : { categories: [] }))
      .then((data) => setCategories(data.categories ?? []))
      .catch(() => setCategories([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT), sort });
    if (search.trim()) params.set("search", search.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    try {
      const res = await fetch(`${API_URL}/packages?${params.toString()}`);
      if (!res.ok) throw new Error("Could not load packages. Please try again.");
      const data = (await res.json()) as PackageListResponse;
      setPackages(data.packages);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load packages. Please try again.");
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, categoryId, minPrice, maxPrice]);

  useEffect(() => {
    // Refetch whenever filter/page state changes (state updates happen after fetch starts).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    load();
  }

  function clearFilters() {
    setSearch("");
    setCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-brand-900">All Catering Packages</h1>
      <p className="mt-2 text-stone-600">
        {loading ? "Loading…" : `${total} package${total === 1 ? "" : "s"} available`}
      </p>

      <form onSubmit={applyFilters} className="mt-8 grid gap-3 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by package name"
          aria-label="Search packages by name"
          className={cn(inputClass, "lg:col-span-2")}
        />
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} aria-label="Filter by category" className={inputClass}>
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min price (৳)" inputMode="numeric" aria-label="Minimum price" className={inputClass} />
        <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max price (৳)" inputMode="numeric" aria-label="Maximum price" className={inputClass} />
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort packages" className={inputClass}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button type="submit" className={buttonVariants.primary}>Apply</button>
          <button type="button" onClick={clearFilters} className={buttonVariants.secondary}>Clear filters</button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading packages">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-brand-50" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          <SearchX className="mx-auto h-8 w-8 text-brand-700" aria-hidden />
          <p className="mt-3">No packages match your filters.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Package pages">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={cn(buttonVariants.secondary, "disabled:opacity-50")}
              >
                Previous
              </button>
              <span className="text-sm text-stone-600">Page {page} of {totalPages}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className={cn(buttonVariants.secondary, "disabled:opacity-50")}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
