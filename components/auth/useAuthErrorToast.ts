"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  google: "Google sign-in could not be completed. Please try again.",
  account_not_linked: "An account with this email already exists. Please sign in with your email and password instead.",
  access_denied: "Google sign-in was cancelled.",
};

const GOOGLE_RETRY_FLAG = "caterpro-google-retry";

/**
 * Handles `?error=` redirects from the OAuth callback on login/register.
 * account_not_linked means the email already has an account: if a session
 * exists (linking succeeded), go straight to the dashboard; otherwise retry
 * Google sign-in once (guarded by a session flag) so existing users are
 * signed in directly instead of hitting a dead-end error.
 * The work lives in a ref-held promise so StrictMode's remount can't cancel it.
 */
export function useAuthErrorToast() {
  const handled = useRef<Promise<void> | null>(null);
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    if (!error) return;
    if (handled.current) return;

    // Strip the error param immediately so refreshes don't re-trigger this.
    params.delete("error");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );

    handled.current = (async () => {
      if (error !== "account_not_linked") {
        toast.error(AUTH_ERROR_MESSAGES[error] ?? "Authentication failed. Please try again.");
        return;
      }

      const { data } = await authClient.getSession().catch(() => ({ data: null }));
      const user = data?.user as unknown as SessionUser | undefined;
      if (user) {
        // Already signed in (account linked) — go straight to the dashboard.
        sessionStorage.removeItem(GOOGLE_RETRY_FLAG);
        router.replace(dashboardPathForRole(user.role));
        return;
      }
      if (!sessionStorage.getItem(GOOGLE_RETRY_FLAG)) {
        // No session yet: retry Google once; the server links by email and
        // signs the existing user straight in.
        sessionStorage.setItem(GOOGLE_RETRY_FLAG, "1");
        try {
          await authClient.signIn.social({
            provider: "google",
            callbackURL: `${window.location.origin}/dashboard`,
            errorCallbackURL: `${window.location.origin}${window.location.pathname}`,
          });
          return;
        } catch {
          /* fall through to the friendly message */
        }
      }
      toast.error(AUTH_ERROR_MESSAGES[error]);
    })();
  }, [router]);
}
