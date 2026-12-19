// Single source for the API base URL. Accepts both "https://api.example.com"
// and "https://api.example.com/api" and normalizes to the latter, so a stray
// NEXT_PUBLIC_API_URL without the /api suffix cannot silently break API calls.
const raw = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

function normalizeApiUrl(value: string): string {
  try {
    const url = new URL(value);
    const path = url.pathname.replace(/\/$/, "");
    return url.origin + (path.endsWith("/api") ? path : `${path}/api`);
  } catch {
    return value.replace(/\/$/, "");
  }
}

export const API_URL = normalizeApiUrl(raw);
