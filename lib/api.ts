import { authClient } from "@/lib/auth-client";

import { API_URL } from "@/lib/config";

export { API_URL };

let cachedToken: { token: string; expiresAt: number } | null = null;

// Call on logout / login-as-different-user: without this, the previous user's
// JWT stays cached for its lifetime and API calls run as the wrong identity.
export function clearAccessTokenCache() {
  cachedToken = null;
}

// Client-side only: returns the BetterAuth JWT for protected API calls.
async function getAccessToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.token;
  }
  const { data, error } = await authClient.token();
  if (error || !data?.token) return null;
  try {
    const payload = JSON.parse(
      atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    cachedToken = {
      token: data.token,
      expiresAt: (payload.exp ?? 0) * 1000,
    };
  } catch {
    cachedToken = { token: data.token, expiresAt: Date.now() + 60_000 };
  }
  return cachedToken.token;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getAccessToken().catch(() => null);
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(data?.message ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}
