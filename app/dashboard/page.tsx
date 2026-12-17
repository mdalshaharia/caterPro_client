import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-server";
import { dashboardPathForRole } from "@/lib/auth-client";

export default async function DashboardIndexPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  redirect(dashboardPathForRole(session.user.role));
}

export const instant = false;
