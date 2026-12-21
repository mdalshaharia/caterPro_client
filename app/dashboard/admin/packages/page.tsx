"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { CateringPackage, Category } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusChip } from "@/components/ui/StatusChip";
import { cn, formatBDT } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";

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
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<AdminPackage | null>(null);
  const [busy, setBusy] = useState(false);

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
    try {
      await apiFetch(`/admin/packages/${pkg.id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });
      toast.success(`${pkg.name} is now ${pkg.isActive ? "hidden from the public site" : "visible on the public site"}.`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update visibility.");
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      const data = await apiFetch<{ message: string }>(`/packages/${toDelete.id}`, { method: "DELETE" });
      toast.success(data.message);
      setToDelete(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove this package.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Manage Packages</h1>
      <p className="mt-1 text-sm text-muted">
        {loading ? "Loading…" : `${total} package${total === 1 ? "" : "s"} on the platform`}
      </p>

      <div className="mt-6 grid gap-3 rounded-lg border border-line bg-surface p-4 shadow-1 sm:grid-cols-3">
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
        <p className="mt-3 text-sm text-muted">
          Filtered by manager.{" "}
          <button type="button" onClick={() => { setManagerId(""); setPage(1); }} className="font-medium text-accent underline-offset-4 hover:underline">
            Clear manager filter
          </button>
        </p>
      )}

      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading packages" />
      ) : packages.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No packages match these filters.
        </p>
      ) : (
        <>
          <div className="mt-6 space-y-3">
            {packages.map((pkg) => {
              const expanded = expandedId === pkg.id;
              return (
              <article key={pkg.id} className={`flex flex-col gap-4 sm:flex-row ${cardClass}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pkg.image} alt="" className="h-24 w-full rounded-sm object-cover sm:w-32" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium text-ink">{pkg.name}</h2>
                    <StatusChip tone={pkg.isActive ? "completed" : "refunded"}>{pkg.isActive ? "Visible" : "Hidden"}</StatusChip>
                    {pkg.isFeatured && <StatusChip tone="pending">Featured</StatusChip>}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {pkg.managerBusinessName ?? pkg.managerName ?? "—"} · {pkg.categoryName ?? "—"} · {formatBDT(pkg.pricePerPerson)}/person · Min {pkg.minGuests} guests
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">
                    Menu: {pkg.menuItems.map((m) => m.name).join(", ") || "—"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {pkg.isActive && (
                      <Link href={`/packages/${pkg.id}`} className={cn(buttonVariants.secondary, "px-3 text-xs")}>
                        View Public Page
                      </Link>
                    )}
                    <Link href={`/dashboard/admin/packages/${pkg.id}/edit`} className={cn(buttonVariants.secondary, "px-3 text-xs")}>
                      Edit Package
                    </Link>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : pkg.id)}
                      aria-expanded={expanded}
                      className={cn(buttonVariants.ghost, "px-3 text-xs")}
                    >
                      Menu ({pkg.menuItems.length})
                      <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} aria-hidden />
                    </button>
                    <button type="button" onClick={() => toggleVisibility(pkg)} className={cn(buttonVariants.ghost, "px-3 text-xs")}>
                      {pkg.isActive ? "Hide from Site" : "Make Visible"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(pkg)}
                      className={cn(buttonVariants.ghost, "px-3 text-xs text-st-failed hover:text-st-failed")}
                    >
                      Remove Package
                    </button>
                  </div>
                  {expanded && (
                    <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
                      {pkg.menuItems.length === 0 ? (
                        <li className="text-sm text-muted">No menu items in this package.</li>
                      ) : (
                        pkg.menuItems.map((item, i) => (
                          <li key={`${item.name}-${i}`} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                            <span className="font-medium text-ink">{item.name}</span>
                            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">{item.foodCategory}</span>
                            {item.description && <span className="text-muted">— {item.description}</span>}
                          </li>
                        ))
                      )}
                    </ul>
                  )}
                </div>
              </article>
              );
            })}
          </div>
          {totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Package pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className={cn(buttonVariants.secondary, "disabled:opacity-50")}>
                Previous
              </button>
              <span className="text-sm text-muted">Page {page} of {totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className={cn(buttonVariants.secondary, "disabled:opacity-50")}>
                Next
              </button>
            </nav>
          )}
        </>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={toDelete ? `Remove “${toDelete.name}”?` : "Remove package"}
        description="Remove inappropriate or misleading packages from the platform. Packages with bookings will be deactivated instead of deleted so booking history stays intact."
        confirmLabel="Remove package"
        danger
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
