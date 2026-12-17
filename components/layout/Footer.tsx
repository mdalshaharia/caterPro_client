import Link from "next/link";
import { ChefHat, Mail, MapPin, Phone } from "lucide-react";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2 font-bold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-500 text-stone-950">
              <ChefHat className="h-5 w-5" aria-hidden />
            </span>
            Cater<span className="-ml-2 text-accent-400">Pro</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-brand-100/80">
            Discover verified catering packages, compare menus and pricing, and book your event in one place.
          </p>
          <div className="mt-5 flex gap-2">
            <a href="#" aria-label="CaterPro on X" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
              <XIcon className="h-4 w-4" />
            </a>
            {["Facebook", "Instagram", "YouTube"].map((name) => (
              <a
                key={name}
                href="#"
                aria-label={`CaterPro on ${name}`}
                className="flex h-9 items-center rounded-full bg-white/10 px-3 text-xs font-semibold transition-colors hover:bg-white/20"
              >
                {name}
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-semibold text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-brand-100/80 transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-brand-100/80">
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden /> Dhaka, Bangladesh</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden /> +880 1XXX-XXXXXX</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" aria-hidden /> hello@caterpro.example</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-white">Stay Updated</h3>
          <p className="mt-4 text-sm text-brand-100/80">New packages and seasonal offers, occasionally. (UI only for now.)</p>
          <form className="mt-4 flex gap-2" action="#" aria-label="Newsletter signup">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="Your email"
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-brand-100/60 focus:outline-none focus:ring-2 focus:ring-accent-400"
            />
            <button type="submit" className="rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-stone-950 transition-colors hover:bg-accent-400">
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-100/60">
        © CaterPro. All rights reserved.
      </div>
    </footer>
  );
}
