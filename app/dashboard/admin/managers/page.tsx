"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";
const dtClass = "text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<SessionUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toToggle, setToToggle] = useState<SessionUser | null>(null);
  const [toDemote, setToDemote] = useState<SessionUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Authorize flow (PRD Admin §B): find a registered customer and promote them.
  const [custSearch, setCustSearch] = useState("");
  const [custResults, setCustResults] = useState<SessionUser[] | null>(null);
  const [custLoading, setCustLoading] = useState(false);
  const [toPromote, setToPromote] = useState<SessionUser | null>(null);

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

  async function searchCustomers(event: React.FormEvent) {
    event.preventDefault();
    setCustLoading(true);
    try {
      const params = new URLSearchParams({ role: "customer", limit: "20" });
      if (custSearch.trim()) params.set("search", custSearch.trim());
      const data = await apiFetch<{ users: SessionUser[] }>(`/admin/users?${params}`);
      setCustResults(data.users);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not search customers.");
      setCustResults([]);
    } finally {
      setCustLoading(false);
    }
  }

  async function confirmPromote() {
    if (!toPromote) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/users/${toPromote.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: "manager" }),
      });
      toast.success(`${toPromote.name} is now a catering manager.`);
      setToPromote(null);
      setCustResults((prev) => (prev ? prev.filter((u) => u.id !== toPromote.id) : prev));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not authorize this customer.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDemote() {
    if (!toDemote) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/users/${toDemote.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: "customer" }),
      });
      toast.success(`${toDemote.name} is now a customer.`);
      setToDemote(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change this manager's role.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmToggle() {
    if (!toToggle) return;
    const next = !(toToggle.isActive ?? true);
    setBusy(true);
    try {
      await apiFetch(`/admin/users/${toToggle.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next }),
      });
      toast.success(`${toToggle.name} ${next ? "activated" : "deactivated"}.`);
      setToToggle(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update manager status.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Catering Managers</h1>
      <p className="mt-1 max-w-[70ch] text-sm text-muted">
        Authorize a registered customer as a catering manager below. Deactivated managers cannot sign in and their packages are hidden.
      </p>

      {/* PRD Admin §B — add/authorize a catering manager from this page. */}
      <form onSubmit={searchCustomers} className="mt-6 rounded-lg border border-line bg-surface p-5 shadow-1">
        <Eyebrow>Authorize</Eyebrow>
        <h2 className="mt-1.5 text-base font-medium text-ink">Add a Catering Manager</h2>
        <p className="mt-1 max-w-[62ch] text-sm text-muted">
          Search registered customers by name or email, then promote one to Catering Manager. They keep their account and can immediately manage packages and bookings.
        </p>
        <div className="mt-4 flex max-w-lg gap-2">
          <input
            value={custSearch}
            onChange={(e) => setCustSearch(e.target.value)}
            placeholder="Search customers by name or email"
            aria-label="Search customers to authorize as manager"
            className={inputClass}
          />
          <button type="submit" disabled={custLoading} className={cn(buttonVariants.secondary, "shrink-0 disabled:opacity-50")}>
            {custLoading ? "Searching…" : "Search"}
          </button>
        </div>
        {custResults !== null && (
          custResults.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No registered customers match your search.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {custResults.map((customer) => (
                <li key={customer.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[13px] font-medium text-accent" aria-hidden>
                    {customer.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{customer.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {customer.email}
                      {customer.createdAt ? ` · Joined ${new Date(customer.createdAt).toLocaleDateString()}` : ""}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setToPromote(customer)}
                    className={cn(buttonVariants.primary, "px-3 text-xs")}
                  >
                    Authorize as Manager
                  </button>
                </li>
              ))}
            </ul>
          )
        )}
      </form>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-surface-2" aria-label="Loading managers" />
      ) : managers.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-10 text-center text-sm text-muted">
          No catering managers yet. Authorize a registered customer using the form above.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {managers.map((manager) => {
            const isActive = manager.isActive ?? true;
            return (
              <article key={manager.id} className={`flex flex-wrap items-center gap-4 ${cardClass}`}>
                {manager.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={manager.image} alt="" className="h-11 w-11 rounded-full object-cover" />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-semibold text-accent-ink" aria-hidden>
                    {manager.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink">{manager.businessName ?? manager.name}</p>
                  <p className="truncate text-sm text-muted">
                    {manager.name} · {manager.email}
                  </p>
                  <p className="text-xs text-muted">
                    {isActive ? "Active" : "Deactivated"}
                    {manager.createdAt ? ` · Joined ${new Date(manager.createdAt).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expandedId === manager.id ? null : manager.id)}
                    aria-expanded={expandedId === manager.id}
                    className={cn(buttonVariants.ghost, "px-2 text-xs")}
                  >
                    Details
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expandedId === manager.id && "rotate-180")} aria-hidden />
                  </button>
                  <Link href={`/dashboard/admin/packages?managerId=${manager.id}`} className={cn(buttonVariants.secondary, "px-3")}>
                    Packages
                  </Link>
                  <Link href={`/dashboard/admin/bookings?managerId=${manager.id}`} className={cn(buttonVariants.secondary, "px-3")}>
                    Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => setToToggle(manager)}
                    className={cn(
                      isActive ? cn(buttonVariants.ghost, "text-st-failed hover:text-st-failed") : buttonVariants.primary,
                      "px-3",
                    )}
                  >
                    {isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDemote(manager)}
                    className={cn(buttonVariants.ghost, "px-3")}
                  >
                    To Customer
                  </button>
                </div>
                {expandedId === manager.id && (
                  <div className="w-full border-t border-line pt-3">
                    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className={dtClass}>Full name</dt>
                        <dd className="mt-0.5 text-ink-2">{manager.name}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Email</dt>
                        <dd className="mt-0.5 break-all text-ink-2">{manager.email}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Business name</dt>
                        <dd className="mt-0.5 text-ink-2">{manager.businessName ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Contact number</dt>
                        <dd className="mt-0.5 text-ink-2">{manager.phone ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Address</dt>
                        <dd className="mt-0.5 text-ink-2">{manager.address ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className={dtClass}>Status</dt>
                        <dd className="mt-0.5 text-ink-2">
                          {(manager.isActive ?? true) ? "Active" : "Deactivated"}
                          {manager.createdAt ? ` · Joined ${new Date(manager.createdAt).toLocaleDateString()}` : ""}
                        </dd>
                      </div>
                      {manager.businessDescription && (
                        <div className="sm:col-span-2">
                          <dt className={dtClass}>Business description</dt>
                          <dd className="mt-0.5 leading-relaxed text-ink-2">{manager.businessDescription}</dd>
                        </div>
                      )}
                      {manager.businessImage && (
                        <div className="sm:col-span-2">
                          <dt className={dtClass}>Business image</dt>
                          <dd className="mt-0.5 break-all font-mono text-[12px] text-ink-2">{manager.businessImage}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={toToggle !== null}
        title={toToggle ? `${(toToggle.isActive ?? true) ? "Deactivate" : "Activate"} ${toToggle.name}?` : "Update manager"}
        description={
          toToggle && !(toToggle.isActive ?? true)
            ? undefined
            : "They will not be able to sign in and their packages will be hidden from the public site."
        }
        confirmLabel={toToggle && !(toToggle.isActive ?? true) ? "Activate" : "Deactivate"}
        danger={!!(toToggle && (toToggle.isActive ?? true))}
        busy={busy}
        onConfirm={confirmToggle}
        onCancel={() => setToToggle(null)}
      />

      <ConfirmDialog
        open={toDemote !== null}
        title={toDemote ? `Change ${toDemote.name} back to customer?` : "Change role to customer"}
        description="They will lose manager-dashboard access and become a regular customer. Their packages and booking history are kept."
        confirmLabel="To customer"
        busy={busy}
        onConfirm={confirmDemote}
        onCancel={() => setToDemote(null)}
      />

      <ConfirmDialog
        open={toPromote !== null}
        title={toPromote ? `Authorize ${toPromote.name} as a catering manager?` : "Authorize manager"}
        description="They will manage packages and bookings from the manager dashboard. Their existing account, bookings, and history are kept."
        confirmLabel="Authorize manager"
        busy={busy}
        onConfirm={confirmPromote}
        onCancel={() => setToPromote(null)}
      />
    </section>
  );
}
