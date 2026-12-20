"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const noticeClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-olive";

export function ProfileForm() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    apiFetch<{ user: SessionUser }>("/users/me")
      .then((data) => setUser(data.user))
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSaved(false);
    setPending(true);
    const form = new FormData(e.currentTarget);
    const payload: Record<string, string | null> = {
      name: String(form.get("name") ?? "").trim(),
      image: String(form.get("image") ?? "").trim() || null,
      phone: String(form.get("phone") ?? "").trim() || null,
      address: String(form.get("address") ?? "").trim() || null,
    };
    if (user.role === "manager") {
      payload.businessName = String(form.get("businessName") ?? "").trim() || null;
      payload.businessDescription = String(form.get("businessDescription") ?? "").trim() || null;
      payload.businessImage = String(form.get("businessImage") ?? "").trim() || null;
    }
    try {
      const data = await apiFetch<{ user: SessionUser }>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setUser(data.user);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setPending(false);
    }
  }

  if (error && !user) {
    return (
      <p role="alert" className={errorClass}>
        {error}
      </p>
    );
  }
  if (!user) {
    return <div className="h-64 animate-pulse rounded-lg bg-surface-2" aria-label="Loading profile" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-line bg-surface p-6 shadow-1">
      <div>
        <Eyebrow>Account</Eyebrow>
        <h1 className="mt-2 text-xl font-medium tracking-tight text-ink">Profile</h1>
        <p className="mt-1 text-sm text-muted">
          {user.email} · {user.role}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full name
          </label>
          <input id="name" name="name" required defaultValue={user.name} className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Contact number
          </label>
          <input id="phone" name="phone" defaultValue={user.phone ?? ""} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="image" className={labelClass}>
          Profile image URL
        </label>
        <input id="image" name="image" type="url" defaultValue={user.image ?? ""} className={inputClass} placeholder="https://…" />
      </div>
      <div>
        <label htmlFor="address" className={labelClass}>
          Address
        </label>
        <input id="address" name="address" defaultValue={user.address ?? ""} className={inputClass} />
      </div>

      {user.role === "manager" && (
        <div className="space-y-5 border-t border-line pt-6">
          <Eyebrow>Business</Eyebrow>
          <div>
            <label htmlFor="businessName" className={labelClass}>
              Business name
            </label>
            <input id="businessName" name="businessName" defaultValue={user.businessName ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="businessDescription" className={labelClass}>
              Business description
            </label>
            <textarea id="businessDescription" name="businessDescription" rows={3} defaultValue={user.businessDescription ?? ""} className={textareaClass} />
          </div>
          <div>
            <label htmlFor="businessImage" className={labelClass}>
              Business image URL
            </label>
            <input id="businessImage" name="businessImage" type="url" defaultValue={user.businessImage ?? ""} className={inputClass} placeholder="https://…" />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className={noticeClass}>
          Profile updated.
        </p>
      )}

      <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
