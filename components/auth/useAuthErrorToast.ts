"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  google: "Google sign-in could not be completed. Please try again.",
  account_not_linked: "An account with this email already exists. Please sign in with your email and password instead.",
  access_denied: "Google sign-in was cancelled.",
};

export function useAuthErrorToast() {
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    if (!error) return;
    shown.current = true;

    toast.error(AUTH_ERROR_MESSAGES[error] ?? "Authentication failed. Please try again.");

    params.delete("error");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, []);
}
