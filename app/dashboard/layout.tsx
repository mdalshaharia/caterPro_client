import { Suspense } from "react";
import { headers } from "next/headers";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { SessionLoading } from "@/components/layout/RoleGuard";

// Session is read per-request; this segment renders on every request (Next 16).
export const instant = false;

// Auth guarding is client-side (DashboardShell/RoleGuard): in production the
// API session cookie is host-only for the API domain and never reaches this
// server on the client domain, so an SSR cookie forward always bounces to
// /login. APIs remain fully protected server-side. The Suspense boundary
// covers the shell's client-side rendering during prerender (Next 16 cache
// components bail out on hooks like usePathname/useSession otherwise).
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Reading headers opts the dashboard subtree into per-request rendering
  // (as before): client pages under it use hooks that cannot prerender.
  await headers();
  return (
    <Suspense fallback={<SessionLoading />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
