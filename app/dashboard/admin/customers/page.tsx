"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const inputClass =
  "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<SessionUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ role: "customer", limit: "100" });
      if (search.trim()) params.set("search", search.trim());
      const data = await apiFetch<{ users: SessionUser[] }>(`/admin/users?${params}`);
      setCustomers(data.users);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load customers.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function changeRole(customer: SessionUser, role: string) {
    if (!window.confirm(`Change ${customer.name}'s role to ${role}?`)) return;
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/admin/users/${customer.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setNotice(`${customer.name} is now a ${role}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change role.");
    }
  }

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Customers</h1>
      <p className="mt-1 text-sm text-stone-600">
        Search customers and manage their roles. Promoting a customer to Manager authorizes a catering business account.
      </p>

      <div className="mt-6 max-w-md">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search customers by name or email"
          className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
        />
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{notice}</p>}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading customers" />
      ) : customers.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-10 text-center text-stone-500">
          No customers match your search.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {customers.map((customer) => (
            <article key={customer.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm">
              {customer.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={customer.image} alt="" className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-700 font-semibold text-white">
                  {customer.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-brand-900">{customer.name}</p>
                <p className="truncate text-sm text-stone-500">
                  {customer.email}
                  {customer.phone ? ` · ${customer.phone}` : ""}
                  {customer.createdAt ? ` · Joined ${new Date(customer.createdAt).toLocaleDateString()}` : ""}
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm text-stone-600">
                Role
                <select
                  defaultValue={customer.role}
                  aria-label={`Change role for ${customer.name}`}
                  onChange={(e) => changeRole(customer, e.target.value)}
                  className={cn(inputClass, "py-1.5")}
                >
                  <option value="customer">Customer</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
