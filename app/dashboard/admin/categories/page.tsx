"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{ categories: Category[] }>("/admin/categories");
      setCategories(data.categories);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setImage(cat.image ?? "");
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const payload = { name: name.trim(), description: description.trim() || null, image: image.trim() || null };
    try {
      if (editingId) {
        await apiFetch(`/categories/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiFetch("/categories", { method: "POST", body: JSON.stringify(payload) });
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(cat: Category) {
    if (!window.confirm(`Deactivate category “${cat.name}”? It will be hidden from the public site.`)) return;
    try {
      await apiFetch(`/categories/${cat.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category.");
    }
  }

  return (
    <section>
      <h1 className="text-xl font-bold text-brand-900">Catering Categories</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-brand-900">{editingId ? "Edit Category" : "Add Category"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-sm font-medium text-stone-700">Name</label>
            <input id="cat-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Wedding Catering" />
          </div>
          <div>
            <label htmlFor="cat-image" className="mb-1 block text-sm font-medium text-stone-700">Image URL (optional)</label>
            <input id="cat-image" type="url" value={image} onChange={(e) => setImage(e.target.value)} className={inputClass} placeholder="https://…" />
          </div>
        </div>
        <div>
          <label htmlFor="cat-description" className="mb-1 block text-sm font-medium text-stone-700">Description (optional)</label>
          <textarea id="cat-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" disabled={pending} className={buttonVariants.primary}>
            {pending ? "Saving…" : editingId ? "Save changes" : "Add category"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className={buttonVariants.secondary}>Cancel edit</button>
          )}
        </div>
      </form>

      {loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-brand-50" aria-label="Loading categories" />
      ) : categories.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-brand-700/30 bg-white p-8 text-center text-stone-500">
          No categories yet — add your first one above.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {categories.map((cat) => (
            <article key={cat.id} className="flex items-center gap-4 rounded-2xl border border-brand-900/10 bg-white p-4 shadow-sm">
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cat.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 font-bold text-brand-700">
                  {cat.name.charAt(0)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-brand-900">{cat.name}</p>
                <p className="truncate text-sm text-stone-500">{cat.description ?? "—"}</p>
              </div>
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", cat.isActive ? "bg-brand-50 text-brand-800" : "bg-stone-100 text-stone-500")}>
                {cat.isActive ? "Active" : "Inactive"}
              </span>
              <button type="button" onClick={() => startEdit(cat)} aria-label={`Edit ${cat.name}`} className={cn(buttonVariants.secondary, "px-3 py-2")}>
                <Pencil className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                aria-label={`Delete ${cat.name}`}
                className="rounded-full border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
