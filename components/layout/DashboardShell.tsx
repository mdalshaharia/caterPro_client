"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarCheck2, CalendarRange, ClipboardList, CreditCard, LayoutDashboard, LogOut, Package, Tags, UserRound, Users, UtensilsCrossed } from "lucide-react";
import { authClient, type SessionUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api";
import { cn } from "@/lib/utils";

function navFor(user: SessionUser) {
  const base =
    user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "manager"
        ? "/dashboard/manager"
        : "/dashboard/customer";
  const items = [
    { href: base, label: "Overview", icon: LayoutDashboard, exact: true },
    { href: `${base}/profile`, label: "Profile", icon: UserRound, exact: false },
  ];
  if (user.role === "manager") {
    items.splice(1, 0, { href: `${base}/packages`, label: "My Packages", icon: Package, exact: false });
    items.splice(2, 0, { href: `${base}/bookings`, label: "Booking Requests", icon: CalendarCheck2, exact: false });
    items.splice(3, 0, { href: `${base}/events`, label: "Events", icon: CalendarRange, exact: false });
    items.splice(4, 0, { href: `${base}/payments`, label: "Payments", icon: CreditCard, exact: false });
  }
  if (user.role === "admin") {
    items.splice(1, 0, { href: `${base}/managers`, label: "Managers", icon: Users, exact: false });
    items.splice(2, 0, { href: `${base}/customers`, label: "Customers", icon: UserRound, exact: false });
    items.splice(3, 0, { href: `${base}/packages`, label: "Packages", icon: Package, exact: false });
    items.splice(4, 0, { href: `${base}/categories`, label: "Categories", icon: Tags, exact: false });
    items.splice(5, 0, { href: `${base}/bookings`, label: "Bookings", icon: ClipboardList, exact: false });
    items.splice(6, 0, { href: `${base}/transactions`, label: "Transactions", icon: CreditCard, exact: false });
  }
  if (user.role === "customer") {
    items.splice(1, 0, { href: "/packages", label: "Browse Packages", icon: UtensilsCrossed, exact: false });
    items.splice(2, 0, { href: `${base}/bookings`, label: "My Bookings", icon: CalendarCheck2, exact: false });
    items.splice(3, 0, { href: `${base}/payments`, label: "Payments", icon: CreditCard, exact: false });
  }
  return items;
}

export function DashboardShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const nav = navFor(user);

  async function handleLogout() {
    clearAccessTokenCache();
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  const roleLabel =
    user.role === "admin" ? "Administrator" : user.role === "manager" ? "Catering Manager" : "Customer";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
      <aside className="shrink-0 lg:w-64">
        <div className="rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-700 font-semibold text-white">
                {user.name?.charAt(0).toUpperCase() ?? "?"}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-brand-900">{user.name}</p>
              <p className="truncate text-xs text-stone-500">{roleLabel}</p>
            </div>
          </div>

          <nav aria-label="Dashboard" className="mt-4 flex gap-1 overflow-x-auto lg:flex-col">
            {nav.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium",
                    active ? "bg-brand-700 text-white" : "text-stone-700 hover:bg-brand-50",
                  )}
                >
                  <item.icon className="h-4 w-4" aria-hidden /> {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-stone-700 hover:bg-brand-50"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Logout
            </button>
          </nav>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
