import { headers } from "next/headers";
import { API_URL } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";

export interface ServerSession {
  user: SessionUser;
  session: Record<string, unknown>;
}

// Server-side session lookup (used by dashboard layouts). Forwards the incoming
// cookie to BetterAuth so guards survive page refreshes.
export async function getServerSession(): Promise<ServerSession | null> {
  const cookie = (await headers()).get("cookie") ?? "";
  const res = await fetch(`${API_URL}/auth/get-session`, {
    headers: { cookie },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data?.user) return null;
  return { user: data.user as SessionUser, session: data.session };
}
