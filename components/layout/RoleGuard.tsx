"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, type Role, type SessionUser } from "@/lib/auth-client";
import { Logo } from "@/components/ui/Logo";

export function SessionLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading dashboard">
      <Logo />
    </div>
  );
}

/**
 * Client-side session/role guard for dashboard segments.
 *
 * The guard deliberately runs in the browser, not in a Server Component:
 * in production the client and API live on different Vercel domains, so the
 * API's host-only session cookie is never sent to the client origin and a
 * server-side cookie forward always looks logged-out (login loop). The
 * browser's useSession fetch goes cross-origin to the API domain (with
 * credentials) and sees the session correctly. All data APIs remain
 * protected server-side (401/403) regardless of this UI guard.
 */
export function RoleGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const user = data?.user as SessionUser | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace("/login");
    else if (user.role !== role) router.replace("/unauthorized");
  }, [isPending, user, role, router]);

  if (isPending || !user || user.role !== role) return <SessionLoading />;
  return <>{children}</>;
}
