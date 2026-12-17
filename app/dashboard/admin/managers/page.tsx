"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<SessionUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ users: SessionUser[] }>("/admin/users?role=manager&limit=100");
      setManagers(data.users);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load managers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function toggleActive(manager: SessionUser) {
    const next = !(manager.isActive ?? true);
    if (!window.confirm(`${next ? "Activate" : "Deactivate"} ${manager.name}?`)) return;
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/admin/users/${manager.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next }),
      });
      setNotice(`${manager.name} ${next ? "activated" : "deactivated"}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update manager status.");
    }
  }

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Catering Managers</h1>
      <p className="mt-1 text-sm text-stone-600">
        Managers are authorized here by promoting a registered customer. Deactivated managers cannot sign in and their packages are hidden.
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading managers" />
      ) : managers.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No catering managers yet. Promote a customer from the Customers page to create one.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {managers.map((manager) => (
            <article key={manager.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm">
              {manager.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={manager.image} alt="" className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-700 font-semibold text-white">
                  {manager.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-brand-900">
                  {manager.businessName ?? manager.name}
                  {!manager.businessName && "" }
                </p>
                <p className="truncate text-sm text-stone-500">{manager.name} · {manager.email}</p>
                <p className="text-xs text-stone-400">
                  {(manager.isActive ?? true) ? "Active" : "Deactivated"}
                  {manager.createdAt ? ` · Joined ${new Date(manager.createdAt).toLocaleDateString()}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/dashboard/admin/packages?managerId=${manager.id}`} className="rounded-full border border-brand-700/30 bg-white px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50">
                  Packages
                </Link>
                <Link href={`/dashboard/admin/bookings?managerId=${manager.id}`} className="rounded-full border border-brand-700/30 bg-white px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50">
                  Bookings
                </Link>
                <button
                  type="button"
                  onClick={() => toggleActive(manager)}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-semibold",
                    (manager.isActive ?? true)
                      ? "border border-red-200 text-red-600 hover:bg-red-50"
                      : "bg-brand-700 text-white hover:bg-brand-800",
                  )}
                >
                  {(manager.isActive ?? true) ? "Deactivate" : "Activate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
