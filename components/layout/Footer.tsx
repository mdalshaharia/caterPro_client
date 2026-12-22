import { Suspense } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { CopyrightYear } from "@/components/layout/CopyrightYear";

// §6 footer — ink background, cream text. New X mark, never the bird (§2).
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const importantPages = [
  { href: "/about", label: "About CaterPro" },
  { href: "/contact", label: "Become a Partner" },
  { href: "/packages", label: "Browse Packages" },
  { href: "/login", label: "Log In" },
  { href: "/register", label: "Register" },
];

// Inline stroke brand icons (lucide-react no longer ships brand icons).
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

const socials = [
  { label: "Facebook", href: "https://www.facebook.com/", Icon: FacebookIcon },
  { label: "Instagram", href: "https://www.instagram.com/", Icon: InstagramIcon },
  { label: "LinkedIn", href: "https://www.linkedin.com/", Icon: LinkedinIcon },
  { label: "YouTube", href: "https://www.youtube.com/", Icon: YoutubeIcon },
];

const headingClass =
  "text-[10.5px] font-medium uppercase tracking-[0.18em] text-accent-ink/50";
const linkClass =
  "text-sm text-accent-ink/75 underline-offset-4 transition-colors hover:text-accent-ink hover:underline";

export function Footer() {
  return (
    <footer className="bg-ink text-accent-ink">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-4">
        <div>
          <Link href="/" aria-label="CaterPro home" className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Logo tone="light" />
          </Link>
          <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-accent-ink/70">
            Verified catering packages with full menus and transparent pricing — book your event in
            one place.
          </p>
          <NewsletterForm />
        </div>

        <nav aria-label="Quick links">
          <h3 className={headingClass}>Quick links</h3>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Important pages">
          <h3 className={headingClass}>Important pages</h3>
          <ul className="mt-4 space-y-2.5">
            {importantPages.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className={headingClass}>Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-accent-ink/75">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink/50" strokeWidth={1.5} aria-hidden />
              Dhaka, Bangladesh
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink/50" strokeWidth={1.5} aria-hidden />
              <a href="tel:+8801700000000" className={linkClass}>+880 1700-000000</a>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink/50" strokeWidth={1.5} aria-hidden />
              <a href="mailto:hello@caterpro.com" className={linkClass}>hello@caterpro.com</a>
            </li>
          </ul>
          <div className="mt-5 flex gap-2">
            <a
              href="https://x.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="CaterPro on X"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-accent-ink/80 transition-colors hover:border-white/40 hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <XIcon className="h-3.5 w-3.5" />
            </a>
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`CaterPro on ${label}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-accent-ink/80 transition-colors hover:border-white/40 hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-accent-ink/50 md:px-8">
          <p>© <Suspense fallback={<span>2026</span>}><CopyrightYear /></Suspense> CaterPro. All rights reserved.</p>
          <p className="flex gap-5">
            <Link href="/privacy" className="underline-offset-4 hover:text-accent-ink hover:underline">Privacy</Link>
            <Link href="/terms" className="underline-offset-4 hover:text-accent-ink hover:underline">Terms</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
