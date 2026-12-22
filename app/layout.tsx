import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AssistantChat } from "@/components/ai/AssistantChat";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "CaterPro — Catering Service Management Platform",
  description:
    "Discover catering packages, compare menus and transparent pricing, and book catering for your next event.",
  icons: {
    icon: "/chef-brand-log.png",
    shortcut: "/chef-brand-log.png",
    apple: "/chef-brand-log.png",
  },
  openGraph: {
    title: "CaterPro — Catering Service Management Platform",
    description:
      "Discover catering packages, compare menus and transparent pricing, and book catering for your next event.",
    type: "website",
    siteName: "CaterPro",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        <AssistantChat />
        <Toaster />
      </body>
    </html>
  );
}
