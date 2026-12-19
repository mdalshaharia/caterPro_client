"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChefHat, ChevronDown, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const dashboardHref = dashboardPathForRole(user?.role);

  async function handleLogout() {
    clearAccessTokenCache();
    await authClient.signOut();
    setMenuOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-brand-900/10 bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Link href="/" className="flex items-center gap-2 font-bold text-brand-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-white">
            <ChefHat className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg tracking-tight">
            Cater<span className="text-accent-600">Pro</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-full px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span className="h-9 w-24 animate-pulse rounded-full bg-brand-100" aria-hidden />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-sm font-medium text-brand-900 transition-colors hover:bg-brand-50"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-white">
                    {user.name?.charAt(0).toUpperCase() ?? "?"}
                  </span>
                )}
                <span className="max-w-28 truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-stone-500" aria-hidden />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-brand-900/10 bg-white p-1.5 shadow-lg">
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-brand-50"
                  >
                    <LayoutDashboard className="h-4 w-4 text-brand-700" aria-hidden /> Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-brand-50"
                  >
                    <LogOut className="h-4 w-4 text-brand-700" aria-hidden /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost">Login</ButtonLink>
              <ButtonLink href="/register">Register</ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="rounded-md p-2 text-brand-900 hover:bg-brand-50 md:hidden"
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </nav>

      <div className={cn("border-t border-brand-900/10 px-4 py-3 md:hidden", !open && "hidden")}>
        <ul className="space-y-1">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-brand-50"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 px-3">
          {user ? (
            <div className="flex gap-2">
              <ButtonLink href={dashboardHref} className="flex-1">Dashboard</ButtonLink>
              <button
                type="button"
                onClick={handleLogout}
                className={cn("flex-1 rounded-full border border-brand-700/30 bg-white px-5 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50")}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <ButtonLink href="/login" variant="secondary" className="flex-1">Login</ButtonLink>
              <ButtonLink href="/register" className="flex-1">Register</ButtonLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
