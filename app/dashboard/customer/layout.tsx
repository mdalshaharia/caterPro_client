import { RoleGuard } from "@/components/layout/RoleGuard";

export const instant = false;

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RoleGuard role="customer">{children}</RoleGuard>;
}
