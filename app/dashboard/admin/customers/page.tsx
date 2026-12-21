"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const roleSelectClass =
  "h-9 rounded-sm border border-line bg-surface px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";
const dtClass = "text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

type PendingRole = { customer: SessionUser; role: string };

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<SessionUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingRole, setPendingRole] = useState<PendingRole | null>(null);
  const [busy, setBusy] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  // Controlled select: shows the pending role while its confirm dialog is open,
  // and snaps back to the server role if the admin cancels.
  function selectValue(customer: SessionUser) {
    return pendingRole?.customer.id === customer.id ? pendingRole.role : customer.role;
  }

  async function confirmRoleChange() {
    if (!pendingRole) return;
    const { customer, role } = pendingRole;
    setBusy(true);
    try {
      await apiFetch(`/admin/users/${customer.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(`${customer.name} is now a ${role}.`);
      setPendingRole(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change role.");
      setPendingRole(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Customers</h1>
      <p className="mt-1 max-w-[70ch] text-sm text-muted">
        Search customers and manage their roles. Promoting a customer to Manager authorizes a catering business account.
      </p>

      <div className="mt-6 max-w-md">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search customers by name or email"
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading customers" />
      ) : customers.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No customers match your search.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {customers.map((customer) => {
            const expanded = expandedId === customer.id;
            return (
            <article key={customer.id} className={`flex flex-wrap items-center gap-4 ${cardClass}`}>
              {customer.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={customer.image} alt="" className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-semibold text-accent-ink" aria-hidden>
                  {customer.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">{customer.name}</p>
                <p className="truncate text-sm text-muted">
                  {customer.email}
                  {customer.phone ? ` · ${customer.phone}` : ""}
                  {customer.createdAt ? ` · Joined ${new Date(customer.createdAt).toLocaleDateString()}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : customer.id)}
                aria-expanded={expanded}
                className={cn(buttonVariants.ghost, "px-2 text-xs")}
              >
                Details
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} aria-hidden />
              </button>
              <label className="flex items-center gap-2 text-sm text-ink-2">
                Role
                <select
                  value={selectValue(customer)}
                  aria-label={`Change role for ${customer.name}`}
                  onChange={(e) => {
                    if (e.target.value !== customer.role) setPendingRole({ customer, role: e.target.value });
                  }}
                  className={cn(roleSelectClass, pendingRole?.customer.id === customer.id && "border-accent")}
                >
                  <option value="customer">Customer</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              {expanded && (
                <div className="w-full border-t border-line pt-3">
                  <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className={dtClass}>Full name</dt>
                      <dd className="mt-0.5 text-ink-2">{customer.name}</dd>
                    </div>
                    <div>
                      <dt className={dtClass}>Email</dt>
                      <dd className="mt-0.5 break-all text-ink-2">{customer.email}</dd>
                    </div>
                    <div>
                      <dt className={dtClass}>Contact number</dt>
                      <dd className="mt-0.5 text-ink-2">{customer.phone ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className={dtClass}>Address</dt>
                      <dd className="mt-0.5 text-ink-2">{customer.address ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className={dtClass}>Role</dt>
                      <dd className="mt-0.5 capitalize text-ink-2">{customer.role}</dd>
                    </div>
                    <div>
                      <dt className={dtClass}>Status</dt>
                      <dd className="mt-0.5 text-ink-2">
                        {(customer.isActive ?? true) ? "Active" : "Deactivated"}
                        {customer.createdAt ? ` · Joined ${new Date(customer.createdAt).toLocaleDateString()}` : ""}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingRole !== null}
        title={pendingRole ? `Change ${pendingRole.customer.name}'s role to ${pendingRole.role}?` : "Change role"}
        description={
          pendingRole?.role === "manager"
            ? "This authorizes a catering business account. They will manage packages and bookings from the manager dashboard."
            : pendingRole?.role === "admin"
              ? "This grants full platform administration access."
              : undefined
        }
        confirmLabel="Change role"
        danger={pendingRole?.role === "admin"}
        busy={busy}
        onConfirm={confirmRoleChange}
        onCancel={() => setPendingRole(null)}
      />
    </section>
  );
}
