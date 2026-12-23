"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { SessionLoading } from "@/components/layout/RoleGuard";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();
  const user = data?.user as SessionUser | undefined;

  useEffect(() => {
    if (isPending) return;
    router.replace(user ? dashboardPathForRole(user.role) : "/login");
  }, [isPending, user, router]);

  return <SessionLoading />;
}
