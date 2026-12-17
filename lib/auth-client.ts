import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export type Role = "customer" | "manager" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  emailVerified?: boolean;
  role: Role;
  isActive?: boolean;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  businessImage?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export function dashboardPathForRole(role?: string | null): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "manager":
      return "/dashboard/manager";
    default:
      return "/dashboard/customer";
  }
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export const authClient = createAuthClient({
  // BetterAuth client expects the server origin; it appends /api/auth itself.
  baseURL: new URL(apiUrl).origin,
  plugins: [jwtClient()],
});
