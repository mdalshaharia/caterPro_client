"use client";

/** Year read on the client so static prerendering stays deterministic (Next 16 cacheComponents). */
export function CopyrightYear() {
  return <>{new Date().getFullYear()}</>;
}
