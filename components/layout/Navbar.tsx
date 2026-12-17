"use client";

import { useState } from "react";
import Link from "next/link";
import { ChefHat, Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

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

        {/* Auth state (profile dropdown / dashboard / logout) arrives in Stage 2. */}
        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost">Login</ButtonLink>
          <ButtonLink href="/register">Register</ButtonLink>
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
        <div className="mt-3 flex gap-2 px-3">
          <ButtonLink href="/login" variant="outline" className="flex-1">Login</ButtonLink>
          <ButtonLink href="/register" className="flex-1">Register</ButtonLink>
        </div>
      </div>
    </header>
  );
}
