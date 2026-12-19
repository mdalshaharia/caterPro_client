"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const { data, error: authError } = await authClient.signIn.email({ email, password });
      if (authError) {
        setError(authError.message ?? "Invalid email or password");
        return;
      }
      clearAccessTokenCache();
      const role = (data?.user as unknown as SessionUser | undefined)?.role;
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") ? next : dashboardPathForRole(role));
      router.refresh();
    } catch {
      setError(
        "Could not reach the server. Make sure the API server is running (port 5000) and open this site via http://localhost:3000.",
      );
    } finally {
      setPending(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
        errorCallbackURL: `${window.location.origin}/login?error=google`,
      });
    } catch {
      setError(
        "Could not reach the server to start Google sign-in. Make sure the API server is running (port 5000) and open this site via http://localhost:3000.",
      );
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-brand-900">Welcome back</h1>
      <p className="mt-2 text-sm text-stone-600">Login to manage your bookings and events.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-700">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-stone-700">Password</label>
          <input id="password" type="password" required minLength={8} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}
        <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "w-full")}>
          {pending ? "Signing in…" : "Login"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-stone-400">
        <span className="h-px flex-1 bg-stone-200" /> or <span className="h-px flex-1 bg-stone-200" />
      </div>

      <button type="button" onClick={handleGoogle} className={cn(buttonVariants.secondary, "w-full")}>
        Continue with Google
      </button>

      <p className="mt-6 text-center text-sm text-stone-600">
        New to CaterPro?{" "}
        <Link href="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link>
      </p>
    </section>
  );
}
