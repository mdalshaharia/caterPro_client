"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusChip } from "@/components/ui/StatusChip";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";
const errorClass = "rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed";
const cardClass = "rounded-lg border border-line bg-surface p-4 shadow-1";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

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
    setPending(true);
    const payload = { name: name.trim(), description: description.trim() || null, image: image.trim() || null };
    const wasEditing = Boolean(editingId);
    try {
      if (editingId) {
        await apiFetch(`/categories/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiFetch("/categories", { method: "POST", body: JSON.stringify(payload) });
      }
      toast.success(wasEditing ? "Category updated." : "Category added.");
      resetForm();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setPending(false);
    }
  }

  async function reactivate(cat: Category) {
    try {
      await apiFetch(`/categories/${cat.id}`, { method: "PUT", body: JSON.stringify({ isActive: true }) });
      toast.success("Category activated.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not activate this category.");
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await apiFetch(`/categories/${toDelete.id}`, { method: "DELETE" });
      toast.success("Category deactivated.");
      setToDelete(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete category.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h1 className="text-xl font-medium tracking-tight text-ink">Catering Categories</h1>
      {error && (
        <p role="alert" className={`mt-4 ${errorClass}`}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-lg border border-line bg-surface p-6 shadow-1">
        <h2 className="text-base font-medium text-ink">{editingId ? "Edit Category" : "Add Category"}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-name" className={labelClass}>
              Name
            </label>
            <input id="cat-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Wedding Catering" />
          </div>
          <div>
            <label htmlFor="cat-image" className={labelClass}>
              Image URL <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <input id="cat-image" type="url" value={image} onChange={(e) => setImage(e.target.value)} className={inputClass} placeholder="https://…" />
          </div>
        </div>
        <div>
          <label htmlFor="cat-description" className={labelClass}>
            Description <span className="font-normal normal-case tracking-normal">(optional)</span>
          </label>
          <textarea id="cat-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={textareaClass} />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
            {pending ? "Saving…" : editingId ? "Save changes" : "Add category"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className={buttonVariants.secondary}>
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-lg bg-surface-2" aria-label="Loading categories" />
      ) : categories.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
          No categories yet — add your first one above.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {categories.map((cat) => (
            <article key={cat.id} className={`flex items-center gap-4 ${cardClass}`}>
              {cat.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cat.image} alt="" className="h-12 w-12 rounded-sm object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-surface-2 font-medium text-accent" aria-hidden>
                  {cat.name.charAt(0)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">{cat.name}</p>
                <p className="truncate text-sm text-muted">{cat.description ?? "—"}</p>
              </div>
              <StatusChip tone={cat.isActive ? "completed" : "refunded"}>{cat.isActive ? "Active" : "Inactive"}</StatusChip>
              <button type="button" onClick={() => startEdit(cat)} aria-label={`Edit ${cat.name}`} className={cn(buttonVariants.secondary, "h-10 w-10 px-0")}>
                <Pencil className="h-4 w-4" aria-hidden />
              </button>
              {cat.isActive ? (
                <button
                  type="button"
                  onClick={() => setToDelete(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className={cn(buttonVariants.ghost, "h-10 w-10 px-0 text-st-failed hover:text-st-failed")}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void reactivate(cat)}
                  className={cn(buttonVariants.primary, "px-3 text-xs")}
                >
                  Activate
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={toDelete ? `Deactivate category “${toDelete.name}”?` : "Deactivate category"}
        description="It will be hidden from the public site."
        confirmLabel="Deactivate"
        danger
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
