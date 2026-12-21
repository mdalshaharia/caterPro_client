"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { AuthShell, GoogleIcon, authInputClass, authLabelClass } from "@/components/auth/AuthShell";
import { useAuthErrorToast } from "@/components/auth/useAuthErrorToast";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  useAuthErrorToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      const { data, error: authError } = await authClient.signIn.email({ email, password });
      if (authError) {
        toast.error(authError.message ?? "Invalid email or password");
        return;
      }
      clearAccessTokenCache();
      const user = data?.user as unknown as SessionUser | undefined;
      toast.success(user?.name ? `Welcome back, ${user.name}.` : "Logged in successfully.");
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") ? next : dashboardPathForRole(user?.role));
      router.refresh();
    } catch {
      toast.error(
        "Could not reach the server. Make sure the API server is running (port 5000) and open this site via http://localhost:3000.",
      );
    } finally {
      setPending(false);
    }
  }

  async function handleGoogle() {
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
        errorCallbackURL: `${window.location.origin}/login?error=google`,
      });
      if (error) toast.error(error.message ?? "Google sign-in could not be started.");
    } catch {
      toast.error(
        "Could not reach the server to start Google sign-in. Make sure the API server is running (port 5000) and open this site via http://localhost:3000.",
      );
    }
  }

  return (
    <AuthShell
      eyebrow="Log in"
      title="Welcome back"
      description="Login to manage your bookings and events."
      imageSrc="https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=1400&auto=format&fit=crop"
      imageAlt="Catering teams preparing a buffet for an event"
    >
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className={authLabelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className={authLabelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
          />
        </div>
        <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "w-full disabled:opacity-50")}>
          {pending ? "Signing in…" : "Login"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
        <span className="h-px flex-1 bg-line" aria-hidden /> or <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <button type="button" onClick={handleGoogle} className={cn(buttonVariants.secondary, "w-full")}>
        <GoogleIcon className="h-4 w-4" /> Continue with Google
      </button>

      <p className="mt-6 text-sm text-ink-2">
        New to CaterPro?{" "}
        <Link href="/register" className="font-medium text-accent underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
