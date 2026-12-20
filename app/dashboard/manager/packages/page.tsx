"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CateringPackage } from "@/lib/types";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusChip } from "@/components/ui/StatusChip";
import { cn, formatBDT } from "@/lib/utils";

const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const noticeClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-olive";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<CateringPackage | null>(null);
  const [busy, setBusy] = useState(false);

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

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const data = await apiFetch<{ message: string }>("/packages/" + toDelete.id, { method: "DELETE" });
      setNotice(data.message);
      setToDelete(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this package.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium tracking-tight text-ink">My Catering Packages</h1>
        <ButtonLink href="/dashboard/manager/packages/new">
          <Plus className="h-4 w-4" aria-hidden /> Create Package
        </ButtonLink>
      </div>

      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className={`mt-4 ${noticeClass}`}>
          {notice}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading packages" />
      ) : packages.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          You have not created any packages yet.{" "}
          <Link href="/dashboard/manager/packages/new" className="font-medium text-accent underline-offset-4 hover:underline">
            Create your first package
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {packages.map((pkg) => (
            <article key={pkg.id} className={`flex flex-col gap-4 sm:flex-row sm:items-center ${cardClass}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pkg.image} alt="" className="h-20 w-full rounded-sm object-cover sm:w-28" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-medium text-ink">{pkg.name}</h2>
                  <StatusChip tone={pkg.isActive ? "completed" : "refunded"}>{pkg.isActive ? "Active" : "Inactive"}</StatusChip>
                  {pkg.isFeatured && <StatusChip tone="pending">Featured</StatusChip>}
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatBDT(pkg.pricePerPerson)}/person · Min {pkg.minGuests} guests · {pkg.menuItems.length} menu items
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/manager/packages/${pkg.id}/edit`} className={cn(buttonVariants.secondary, "px-3")}>
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setToDelete(pkg)}
                  aria-label={`Delete ${pkg.name}`}
                  className={cn(buttonVariants.ghost, "h-10 w-10 px-0 text-st-failed hover:text-st-failed")}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={toDelete ? `Delete “${toDelete.name}”?` : "Delete package"}
        description="Packages with bookings will be deactivated instead of deleted."
        confirmLabel="Delete package"
        danger
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
