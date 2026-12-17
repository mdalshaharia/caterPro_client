import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-server";
import { DashboardShell } from "@/components/layout/DashboardShell";

// Session is read per-request; this segment renders on every request (Next 16).
export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  return <DashboardShell user={session.user}>{children}</DashboardShell>;
}
