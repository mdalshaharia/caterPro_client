"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { API_URL } from "@/lib/config";
import type { CateringPackage, Category, PackageListResponse } from "@/lib/types";
import { PackageCard } from "@/components/packages/PackageCard";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const PAGE_LIMIT = 9;
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

function isDigitString(v: string) {
  return /^\d+$/.test(v.trim());
}

type FilterParams = { q: string; category: string; min: string; max: string; sort: string; page: number };

function parseFilterParams(params: URLSearchParams): FilterParams {
  const pageNum = Number.parseInt(params.get("page") ?? "1", 10);
  const sortParam = params.get("sort") ?? "newest";
  return {
    q: params.get("q") ?? "",
    // Legacy categoryId deep links (Home cards) still accepted.
    category: params.get("category") ?? params.get("categoryId") ?? "",
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    sort: SORTS.some((s) => s.value === sortParam) ? sortParam : "newest",
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1,
  };
}

function PackagesContent() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // URL is the deep-link source of truth (useSearchParams survives StrictMode
  // remounts; a mount effect reading window.location does not).
  const searchParams = useSearchParams();
  const [initial] = useState(() => parseFilterParams(searchParams));
  const lastUrlRef = useRef(searchParams.toString());

  const [page, setPage] = useState(initial.page);
  const [totalPages, setTotalPages] = useState(1);

  // Input state (immediate) vs applied state (debounced) for search/price.
  const [searchInput, setSearchInput] = useState(initial.q);
  const [minInput, setMinInput] = useState(initial.min);
  const [maxInput, setMaxInput] = useState(initial.max);
  const [query, setQuery] = useState(initial.q);
  const [minPrice, setMinPrice] = useState(initial.min);
  const [maxPrice, setMaxPrice] = useState(initial.max);
  const [categoryId, setCategoryId] = useState(initial.category);
  const [sort, setSort] = useState<string>(initial.sort);

  // External URL changes (back/forward, fresh deep links) re-apply filters;
  // our own replaceState writes are tracked in lastUrlRef and ignored here.
  const paramsString = searchParams.toString();
  useEffect(() => {
    if (paramsString === lastUrlRef.current) return;
    lastUrlRef.current = paramsString;
    const next = parseFilterParams(new URLSearchParams(paramsString));
    setSearchInput(next.q);
    setQuery(next.q);
    setCategoryId(next.category);
    setMinInput(next.min);
    setMinPrice(next.min);
    setMaxInput(next.max);
    setMaxPrice(next.max);
    setSort(next.sort);
    setPage(next.page);
  }, [paramsString]);

  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => (res.ok ? res.json() : { categories: [] }))
      .then((data) => setCategories(data.categories ?? []))
      .catch(() => setCategories([]));
  }, []);

  // 400ms debounce for search + price inputs (§7.2).
  useEffect(() => {
    const id = setTimeout(() => {
      const q = searchInput.trim();
      if (q !== query) {
        setQuery(q);
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(id);
  }, [searchInput, query]);

  useEffect(() => {
    const id = setTimeout(() => {
      const min = isDigitString(minInput) ? minInput.trim() : "";
      const max = isDigitString(maxInput) ? maxInput.trim() : "";
      if (min !== minPrice || max !== maxPrice) {
        setMinPrice(min);
        setMaxPrice(max);
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(id);
  }, [minInput, maxInput, minPrice, maxPrice]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_LIMIT), sort });
    if (query) params.set("search", query);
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
      // Out-of-range page (e.g. ?page=99): clamp to the last real page.
      if (data.total > 0 && page > data.totalPages) {
        setPage(Math.max(1, data.totalPages));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load packages. Please try again.");
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, query, categoryId, minPrice, maxPrice]);

  useEffect(() => {
    // Refetch whenever applied filter/page state changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Mirror applied state into the URL (§7.2: ?q=&category=&min=&max=&sort=&page=).
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (categoryId) params.set("category", categoryId);
    if (minPrice) params.set("min", minPrice);
    if (maxPrice) params.set("max", maxPrice);
    if (sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    lastUrlRef.current = qs;
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [query, categoryId, minPrice, maxPrice, sort, page]);

  function clearFilters() {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    setCategoryId("");
    setSort("newest");
    setPage(1);
  }

  const activeFilterCount =
    (query ? 1 : 0) + (categoryId ? 1 : 0) + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0) + (sort !== "newest" ? 1 : 0);

  function renderFilters() {
    return (
      <div className="space-y-8">
        <div>
          <label htmlFor="pkg-search" className="block">
            <Eyebrow>Search</Eyebrow>
          </label>
          <div className="relative mt-2.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.5} aria-hidden />
            <input
              id="pkg-search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Package name…"
              aria-label="Search packages by name"
              className={cn(inputClass, "pl-9")}
            />
          </div>
        </div>

        <fieldset>
          <legend><Eyebrow>Category</Eyebrow></legend>
          <div className="mt-2.5 space-y-1">
            {[{ id: "", name: "All categories" }, ...categories].map((cat) => {
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategoryId(cat.id);
                    setPage(1);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    active ? "bg-surface-2 font-medium text-ink" : "text-ink-2 hover:bg-surface-2/60 hover:text-ink",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      active ? "border-accent" : "border-line bg-surface",
                    )}
                  >
                    {active && <span className="h-2 w-2 rounded-full bg-accent" />}
                  </span>
                  {cat.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <Eyebrow>Price range (৳)</Eyebrow>
          <div className="mt-2.5 flex items-center gap-2">
            <input
              value={minInput}
              onChange={(e) => setMinInput(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="Min"
              inputMode="numeric"
              aria-label="Minimum price"
              className={inputClass}
            />
            <span aria-hidden className="text-muted">—</span>
            <input
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="Max"
              inputMode="numeric"
              aria-label="Maximum price"
              className={inputClass}
            />
          </div>
          <label className="mt-4 block text-xs text-muted" htmlFor="pkg-max-range">
            Up to {maxInput ? `৳${Number(maxInput).toLocaleString("en-BD")}` : "any price"}
          </label>
          <input
            id="pkg-max-range"
            type="range"
            min={100}
            max={3000}
            step={50}
            value={maxInput ? Math.min(3000, Number(maxInput) || 3000) : 3000}
            onChange={(e) => setMaxInput(Number(e.target.value) >= 3000 ? "" : e.target.value)}
            aria-label="Maximum price slider"
            className="mt-1.5 w-full accent-accent"
          />
          <div className="flex justify-between text-[11px] tabular-nums text-muted" aria-hidden>
            <span>৳100</span>
            <span>৳3,000+</span>
          </div>
        </div>

        <div>
          <label htmlFor="pkg-sort" className="block">
            <Eyebrow>Sort by</Eyebrow>
          </label>
          <select
            id="pkg-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort packages"
            className={cn(inputClass, "mt-2.5")}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          disabled={activeFilterCount === 0}
          className={cn(buttonVariants.secondary, "w-full disabled:opacity-40")}
        >
          Clear filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </button>
      </div>
    );
  }

  // Numbered pagination with a small window around the current page.
  const pageNumbers: number[] = [];
  if (totalPages > 0) {
    const from = Math.max(1, Math.min(page - 2, totalPages - 4));
    const to = Math.min(totalPages, from + 4);
    for (let p = Math.max(1, from); p <= to; p++) pageNumbers.push(p);
  }

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16">
      <Eyebrow numeral="01">All catering services</Eyebrow>
      <h1 className="mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
        Catering packages
      </h1>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {loading ? "Loading packages…" : `Showing ${total} package${total === 1 ? "" : "s"}`}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">{renderFilters()}</div>
        </aside>

        <div>
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <p className="text-sm text-muted">
              {total} result{total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={cn(buttonVariants.ghost, "h-9 px-2.5 text-xs")}
                >
                  Clear ({activeFilterCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className={cn(buttonVariants.secondary, "h-9 px-3.5")}
                aria-haspopup="dialog"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </button>
            </div>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={load} />
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading packages">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No packages match your filters"
              description="Try a different search, a wider price range, or clear the filters to see everything."
              action={
                <button type="button" onClick={clearFilters} className={buttonVariants.secondary}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {packages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Package pages">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className={cn(buttonVariants.secondary, "h-9 w-9 px-0 disabled:opacity-40")}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden />
                  </button>
                  {pageNumbers.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      aria-current={p === page ? "page" : undefined}
                      aria-label={`Page ${p}`}
                      className={cn(
                        buttonVariants[p === page ? "primary" : "ghost"],
                        "h-9 min-w-9 px-2 font-mono tabular-nums",
                        p !== page && "text-muted hover:text-ink",
                      )}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                    className={cn(buttonVariants.secondary, "h-9 w-9 px-0 disabled:opacity-40")}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </button>
                  <span className="ml-2 text-xs text-muted">Page {page} of {totalPages}</span>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-canvas lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <p className="text-base font-medium text-ink">Filters</p>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label="Close filters"
              className="flex h-10 w-10 items-center justify-center rounded-sm text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6">{renderFilters()}</div>
          <div className="border-t border-line p-4">
            <button type="button" onClick={() => setFiltersOpen(false)} className={cn(buttonVariants.primary, "w-full")}>
              Show {total} result{total === 1 ? "" : "s"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-[1200px] px-5 py-12 md:px-8 md:py-16" aria-label="Loading packages">
          <div className="h-8 w-56 animate-pulse rounded-sm bg-surface-2" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </section>
      }
    >
      <PackagesContent />
    </Suspense>
  );
}
