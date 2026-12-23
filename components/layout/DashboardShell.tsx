"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CalendarCheck2,
  CalendarRange,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeft,
  Tags,
  UserRound,
  Users,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from "lucide-react";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { toast } from "sonner";
import { apiFetch, clearAccessTokenCache } from "@/lib/api";
import type { AppNotification } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { SessionLoading } from "@/components/layout/RoleGuard";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

/** §6 — single role nav config drives sidebar + header title; layouts are never duplicated per role. */
function navByRole(user: SessionUser): NavItem[] {
  const base =
    user.role === "admin" ? "/dashboard/admin" : user.role === "manager" ? "/dashboard/manager" : "/dashboard/customer";
  const overview: NavItem = { href: base, label: "Overview", icon: LayoutDashboard, exact: true };
  const profile: NavItem = { href: `${base}/profile`, label: "Profile", icon: UserRound };
  if (user.role === "manager") {
    return [
      overview,
      { href: `${base}/packages`, label: "My Packages", icon: Package },
      { href: `${base}/bookings`, label: "Booking Requests", icon: CalendarCheck2 },
      { href: `${base}/events`, label: "Events", icon: CalendarRange },
      { href: `${base}/payments`, label: "Payments", icon: CreditCard },
      profile,
    ];
  }
  if (user.role === "admin") {
    return [
      overview,
      { href: `${base}/managers`, label: "Managers", icon: Users },
      { href: `${base}/customers`, label: "Customers", icon: UserRound },
      { href: `${base}/packages`, label: "Packages", icon: Package },
      { href: `${base}/categories`, label: "Categories", icon: Tags },
      { href: `${base}/bookings`, label: "Bookings", icon: ClipboardList },
      { href: `${base}/transactions`, label: "Transactions", icon: CreditCard },
      profile,
    ];
  }
  return [
    overview,
    { href: "/packages", label: "Browse Packages", icon: UtensilsCrossed },
    { href: `${base}/bookings`, label: "My Bookings", icon: CalendarCheck2 },
    { href: `${base}/payments`, label: "Payments", icon: CreditCard },
    profile,
  ];
}

function isActive(item: NavItem, pathname: string) {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}

function Avatar({ user, size = "md" }: { user: SessionUser; size?: "md" | "sm" }) {
  const cls = size === "md" ? "h-10 w-10 text-sm" : "h-8 w-8 text-xs";
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.image} alt="" className={cn(cls, "shrink-0 rounded-full object-cover")} />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(cls, "flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-ink")}
    >
      {user.name?.charAt(0).toUpperCase() ?? "?"}
    </span>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // Session is resolved client-side (see RoleGuard): the API session cookie
  // is host-only for the API domain, so SSR cookie forwarding cannot see it
  // when client and API are deployed on different domains (Vercel).
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const nav = user ? navByRole(user) : [];
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawerOpen(false);
  }, [pathname]);

  // Unauthenticated visitors are bounced to login once the session resolves.
  useEffect(() => {
    if (!isSessionPending && !user) router.replace("/login");
  }, [isSessionPending, user, router]);

  // Refresh the notification bell on mount and route changes.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    apiFetch<{ notifications: AppNotification[]; unreadCount: number }>("/notifications/mine?limit=20")
      .then((data) => {
        if (cancelled) return;
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      })
      .catch(() => {
        /* bell is best-effort; the dashboard stays usable without it */
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, user]);

  // Escape closes the notifications dropdown.
  useEffect(() => {
    if (!bellOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setBellOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [bellOpen]);

  if (isSessionPending || !user) return <SessionLoading />;
  const sessionUser: SessionUser = user;

  async function openNotification(notification: AppNotification) {
    if (!notification.read) {
      setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
      setUnreadCount((count) => Math.max(0, count - 1));
      try {
        await apiFetch(`/notifications/${notification.id}/read`, { method: "PATCH" });
      } catch {
        /* keep optimistic local state */
      }
    }
    setBellOpen(false);
    if (notification.bookingId) {
      router.push(`${dashboardPathForRole(sessionUser.role)}/bookings/${notification.bookingId}`);
    }
  }

  async function markAllRead() {
    try {
      await apiFetch("/notifications/read-all", { method: "PATCH" });
    } catch {
      /* best-effort */
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }

  async function handleLogout() {
    setDrawerOpen(false);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message ?? "Could not log out. Please try again.");
        return;
      }
      clearAccessTokenCache();
      toast.success("Logged out.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  }

  const roleLabel = sessionUser.role === "admin" ? "Administrator" : sessionUser.role === "manager" ? "Catering Manager" : "Customer";
  const activeItem = [...nav].reverse().find((item) => isActive(item, pathname));
  const pageTitle = activeItem?.label ?? "Dashboard";

  const navLink = (item: NavItem, rail: boolean) =>
    (
      <Link
        key={item.href}
        href={item.href}
        title={rail ? item.label : undefined}
        aria-current={isActive(item, pathname) ? "page" : undefined}
        className={cn(
          "flex items-center gap-2.5 rounded-sm px-3 py-2 text-[13px] font-medium transition-colors",
          rail && "justify-center px-0",
          isActive(item, pathname)
            ? "bg-surface-2 text-ink shadow-[inset_2px_0_0_var(--accent)]"
            : "text-ink-2 hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        )}
      >
        <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
        {!rail && <span className="truncate">{item.label}</span>}
      </Link>
    );

  const logoutButton = (rail: boolean) => (
    <button
      type="button"
      onClick={handleLogout}
      title={rail ? "Logout" : undefined}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-left text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        rail && "justify-center px-0",
      )}
    >
      <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
      {!rail && <span>Logout</span>}
    </button>
  );

  const userBlock = (rail: boolean) => (
    <div className={cn("border-t border-line p-3", rail && "flex justify-center p-2")}>
      <div className={cn("flex items-center gap-3", rail && "justify-center")}>
        <Avatar user={sessionUser} />
        {!rail && (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{sessionUser.name}</p>
            <p className="truncate text-xs text-muted">{roleLabel}</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex">
      {/* §6 — desktop sidebar (240px, collapsible to 64px rail) */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface lg:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div className={cn("flex h-14 items-center border-b border-line", collapsed ? "justify-center" : "px-5")}>
          {collapsed ? (
            <span className="text-[17px] font-semibold tracking-[-0.03em] text-accent" aria-hidden>
              C.
            </span>
          ) : (
            <Logo />
          )}
        </div>
        <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
          {nav.map((item) => navLink(item, collapsed))}
        </nav>
        <div className="border-t border-line p-3">{logoutButton(collapsed)}</div>
        {userBlock(collapsed)}
      </aside>

      {/* §6 — mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col bg-surface shadow-2" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <div className="flex h-14 items-center justify-between border-b border-line px-5">
              <Logo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-sm text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
              {nav.map((item) => navLink(item, false))}
            </nav>
            <div className="border-t border-line p-3">{logoutButton(false)}</div>
            {userBlock(false)}
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        {/* §6 — 56px top header: breadcrumb/title + profile */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-canvas/90 px-5 backdrop-blur-sm md:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-sm text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="hidden h-9 w-9 items-center justify-center rounded-sm text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:flex"
          >
            <PanelLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </button>
          <div className="min-w-0">
            <p className="truncate text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
              Dashboard <span aria-hidden>/</span>{" "}
              <span className="text-ink">{pageTitle}</span>
            </p>
          </div>
          {/* Notifications bell (§Additional 4) */}
          <div className="relative ml-auto">
            <button
              type="button"
              onClick={() => setBellOpen((v) => !v)}
              aria-expanded={bellOpen}
              aria-haspopup="true"
              aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-st-failed px-1 text-[9px] font-semibold text-canvas">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {bellOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setBellOpen(false)}
                  className="fixed inset-0 z-30 cursor-default"
                />
                <div
                  role="menu"
                  aria-label="Notifications"
                  className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-lg border border-line bg-surface shadow-2"
                >
                  <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                    <p className="text-sm font-medium text-ink">Notifications</p>
                    <button
                      type="button"
                      onClick={markAllRead}
                      disabled={unreadCount === 0}
                      className="text-xs font-medium text-accent underline-offset-4 hover:underline disabled:no-underline disabled:opacity-40"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-sm text-muted">No notifications yet.</p>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => openNotification(notification)}
                          className="flex w-full gap-2.5 border-b border-line px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                        >
                          <span
                            aria-hidden
                            className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", notification.read ? "bg-line" : "bg-accent")}
                          />
                          <span className="min-w-0">
                            <span className={cn("block text-[13px] leading-snug", notification.read ? "font-normal text-ink-2" : "font-medium text-ink")}>
                              {notification.title}
                            </span>
                            {notification.body && (
                              <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted">{notification.body}</span>
                            )}
                            {notification.createdAt && (
                              <span className="mt-1 block text-[11px] text-muted">
                                {new Date(notification.createdAt).toLocaleString()}
                              </span>
                            )}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
          <Link
            href={`${pathname.startsWith("/dashboard/admin") ? "/dashboard/admin" : pathname.startsWith("/dashboard/manager") ? "/dashboard/manager" : "/dashboard/customer"}/profile`}
            className="flex items-center gap-2.5 rounded-sm py-1 pl-1 pr-2 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={`Profile (${user.name}, ${roleLabel})`}
          >
            <Avatar user={user} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block max-w-[16ch] truncate text-[13px] font-medium leading-tight text-ink">{user.name}</span>
              <span className="block text-[11px] leading-tight text-muted">{roleLabel}</span>
            </span>
          </Link>
        </header>

        <div className="p-5 md:p-8">{children}</div>
      </div>
    </div>
  );
}
