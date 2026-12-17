"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-client";
import { buttonVariants } from "@/components/ui/button";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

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
    return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  }
  if (!user) {
    return <div className="h-64 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading profile" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
      <div>
        <h1 className="text-xl font-bold text-brand-900">Profile</h1>
        <p className="mt-1 text-sm text-stone-500">{user.email} · {user.role}</p>
      </div>

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium text-stone-700">Full name</label>
        <input id="name" name="name" required defaultValue={user.name} className={inputClass} />
      </div>
      <div>
        <label htmlFor="image" className="mb-1 block text-sm font-medium text-stone-700">Profile image URL</label>
        <input id="image" name="image" type="url" defaultValue={user.image ?? ""} className={inputClass} placeholder="https://…" />
      </div>
      <div>
        <label htmlFor="phone" className="mb-1 block text-sm font-medium text-stone-700">Contact number</label>
        <input id="phone" name="phone" defaultValue={user.phone ?? ""} className={inputClass} />
      </div>
      <div>
        <label htmlFor="address" className="mb-1 block text-sm font-medium text-stone-700">Address</label>
        <input id="address" name="address" defaultValue={user.address ?? ""} className={inputClass} />
      </div>

      {user.role === "manager" && (
        <>
          <div>
            <label htmlFor="businessName" className="mb-1 block text-sm font-medium text-stone-700">Business name</label>
            <input id="businessName" name="businessName" defaultValue={user.businessName ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="businessDescription" className="mb-1 block text-sm font-medium text-stone-700">Business description</label>
            <textarea id="businessDescription" name="businessDescription" rows={3} defaultValue={user.businessDescription ?? ""} className={inputClass} />
          </div>
          <div>
            <label htmlFor="businessImage" className="mb-1 block text-sm font-medium text-stone-700">Business image URL</label>
            <input id="businessImage" name="businessImage" type="url" defaultValue={user.businessImage ?? ""} className={inputClass} placeholder="https://…" />
          </div>
        </>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {saved && <p role="status" className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">Profile updated.</p>}

      <button type="submit" disabled={pending} className={buttonVariants.primary}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
