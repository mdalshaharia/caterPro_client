import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) redirect("/login");
  if (session.user.role !== "customer") redirect("/unauthorized");
  return <>{children}</>;
}

export const instant = false;
