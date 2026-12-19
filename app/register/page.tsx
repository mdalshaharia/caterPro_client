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

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const { data, error: authError } = await authClient.signUp.email({
        name,
        email,
        password,
        image: image.trim() || undefined,
      });
      if (authError) {
        setError(authError.message ?? "Could not create your account");
        return;
      }
      clearAccessTokenCache();
      const role = (data?.user as unknown as SessionUser | undefined)?.role;
      router.push(dashboardPathForRole(role));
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
        errorCallbackURL: `${window.location.origin}/register?error=google`,
      });
    } catch {
      setError(
        "Could not reach the server to start Google sign-in. Make sure the API server is running (port 5000) and open this site via http://localhost:3000.",
      );
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-brand-900">Create your account</h1>
      <p className="mt-2 text-sm text-stone-600">
        Register as a customer to explore packages and book catering. Catering manager accounts are
        created by the platform admin.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-stone-700">Full name</label>
          <input id="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-700">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="image" className="mb-1 block text-sm font-medium text-stone-700">
            Profile image URL <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input id="image" type="url" placeholder="https://…" value={image} onChange={(e) => setImage(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-stone-700">Password</label>
          <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          <p className="mt-1 text-xs text-stone-500">At least 8 characters.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}
        <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "w-full")}>
          {pending ? "Creating account…" : "Register"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-stone-400">
        <span className="h-px flex-1 bg-stone-200" /> or <span className="h-px flex-1 bg-stone-200" />
      </div>

      <button type="button" onClick={handleGoogle} className={cn(buttonVariants.secondary, "w-full")}>
        Continue with Google
      </button>

      <p className="mt-6 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">Login</Link>
      </p>
    </section>
  );
}
