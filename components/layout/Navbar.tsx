"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/Logo";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api";
import { cn } from "@/lib/utils";

// §6 — slim navbar: 64px, hairline on scroll, tracked uppercase links.
const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function roleLabel(role?: string) {
  return role === "admin" ? "Administrator" : role === "manager" ? "Catering Manager" : "Customer";
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const dashboardHref = dashboardPathForRole(user?.role);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    setOpen(false);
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

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  const navLinkClass = (href: string) =>
    cn(
      "text-[11px] font-medium uppercase tracking-[0.14em] underline-offset-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
      isActive(href) ? "text-ink underline decoration-1" : "text-muted hover:text-ink",
    );

  // Dashboard (all roles) and auth pages render their own chrome — no public navbar.
  if (
    pathname.startsWith("/dashboard") ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return null;
  }

  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-40 bg-canvas/90 backdrop-blur-sm transition-colors",
        scrolled ? "border-b border-line" : "border-b border-transparent",
      )}
    >
      <nav
        className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8"
        aria-label="Main"
      >
        <Link
          href="/"
          aria-label="CaterPro home"
          className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Logo />
        </Link>

        <ul className="hidden flex-1 items-center justify-center gap-8 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={navLinkClass(link.href)} aria-current={isActive(link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-1 lg:flex">
          {isPending ? (
            <span className="h-9 w-28 animate-pulse rounded-sm bg-surface-2" aria-hidden />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-full py-1 pl-1 pr-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-medium text-accent-ink">
                    {user.name?.charAt(0).toUpperCase() ?? "?"}
                  </span>
                )}
                <span className="max-w-28 truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-muted" aria-hidden />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-60 rounded-lg border border-line bg-surface p-2 shadow-2"
                >
                  <div className="border-b border-line px-3 pb-3 pt-1">
                    <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <span className="mt-2 inline-block rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink-2">
                      {roleLabel(user.role)}
                    </span>
                  </div>
                  <div className="pt-1">
                    <Link
                      href={dashboardHref}
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                      <LayoutDashboard className="h-4 w-4 text-muted" aria-hidden /> Dashboard
                    </Link>
                    <Link
                      href={`/dashboard/${user.role ?? "customer"}/profile`}
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                      <UserRound className="h-4 w-4 text-muted" aria-hidden /> Profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                      <LogOut className="h-4 w-4 text-muted" aria-hidden /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" className="h-9">
                Log in
              </ButtonLink>
              <ButtonLink href="/register" variant="primary" className="h-9 px-4">
                Register
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="-mr-2 flex h-10 w-10 items-center justify-center rounded-sm text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:hidden"
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </nav>
    </header>

    {/* Mobile full-height sheet — sibling of header: header's backdrop-blur
        would otherwise become its containing block and clip it to 64px. */}
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-30 flex flex-col overflow-y-auto bg-canvas px-5 lg:hidden">
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center text-base font-medium",
                    isActive(link.href) ? "text-accent" : "text-ink",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pb-10 pt-8">
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 pb-4">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-medium text-accent-ink">
                      {user.name?.charAt(0).toUpperCase() ?? "?"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                    <p className="text-xs uppercase tracking-[0.14em] text-muted">{roleLabel(user.role)}</p>
                  </div>
                </div>
                <ButtonLink href={dashboardHref} className="w-full" >
                  <span onClick={() => setOpen(false)}>Dashboard</span>
                </ButtonLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cn(buttonVariants.secondary, "w-full")}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <ButtonLink href="/login" variant="secondary" className="flex-1">
                  Log in
                </ButtonLink>
                <ButtonLink href="/register" className="flex-1">
                  Register
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
