"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { authClient, dashboardPathForRole, type SessionUser } from "@/lib/auth-client";
import { clearAccessTokenCache } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { AuthShell, GoogleIcon, authInputClass, authLabelClass } from "@/components/auth/AuthShell";
import { useAuthErrorToast } from "@/components/auth/useAuthErrorToast";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [pending, setPending] = useState(false);
  useAuthErrorToast();

  const passwordOk = password.length >= 8;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordOk) {
      toast.error("Password must be at least 8 characters.");
      document.getElementById("password")?.focus();
      return;
    }
    setPending(true);
    try {
      const { data, error: authError } = await authClient.signUp.email({
        name,
        email,
        password,
        image: image.trim() || undefined,
      });
      if (authError) {
        toast.error(authError.message ?? "Could not create your account");
        return;
      }
      clearAccessTokenCache();
      toast.success("Account created. Welcome to CaterPro!");
      const role = (data?.user as unknown as SessionUser | undefined)?.role;
      router.push(dashboardPathForRole(role));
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
        errorCallbackURL: `${window.location.origin}/register?error=google`,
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
      eyebrow="Register"
      title="Create your account"
      description="Register as a customer to explore packages and book catering. Catering manager accounts are created by the platform admin."
      imageSrc="https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=1400&auto=format&fit=crop"
      imageAlt="Colourful shared dishes ready for a family gathering"
    >
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="name" className={authLabelClass}>
            Full name
          </label>
          <input
            id="name"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={authInputClass}
          />
        </div>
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
          <label htmlFor="image" className={authLabelClass}>
            Profile image URL <span className="font-normal normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="image"
            type="url"
            placeholder="https://…"
            value={image}
            onChange={(e) => setImage(e.target.value)}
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
            aria-describedby="password-rule"
          />
          {/* §7.6 — password rules shown live. Role is never selectable here. */}
          <p
            id="password-rule"
            className={cn(
              "mt-2 flex items-center gap-1.5 text-xs",
              passwordOk ? "font-medium text-olive" : "text-muted",
            )}
          >
            {passwordOk ? (
              <Check className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <X className="h-3.5 w-3.5" aria-hidden />
            )}
            At least 8 characters
          </p>
        </div>
        <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "w-full disabled:opacity-50")}>
          {pending ? "Creating account…" : "Register"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
        <span className="h-px flex-1 bg-line" aria-hidden /> or <span className="h-px flex-1 bg-line" aria-hidden />
      </div>

      <button type="button" onClick={handleGoogle} className={cn(buttonVariants.secondary, "w-full")}>
        <GoogleIcon className="h-4 w-4" /> Continue with Google
      </button>

      <p className="mt-6 text-sm text-ink-2">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent underline-offset-4 hover:underline">
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
