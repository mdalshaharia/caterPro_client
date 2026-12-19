"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CateringPackage, Category } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Dessert", "Beverage", "Other"];

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

interface MenuDraft {
  name: string;
  description: string;
  foodCategory: string;
  image: string;
}

export function PackageForm({ initial }: { initial?: CateringPackage }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [pricePerPerson, setPricePerPerson] = useState(initial ? String(initial.pricePerPerson) : "");
  const [minGuests, setMinGuests] = useState(initial ? String(initial.minGuests) : "");
  const [additionalInfo, setAdditionalInfo] = useState(initial?.additionalInfo ?? "");
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [menuItems, setMenuItems] = useState<MenuDraft[]>(
    initial?.menuItems?.length
      ? initial.menuItems.map((item) => ({
          name: item.name,
          description: item.description ?? "",
          foodCategory: item.foodCategory,
          image: item.image ?? "",
        }))
      : [{ name: "", description: "", foodCategory: "Main Course", image: "" }],
  );

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/categories")
      .then((data) => {
        setCategories(data.categories);
        if (!initial && data.categories[0]) setCategoryId((prev) => prev || data.categories[0].id);
      })
      .catch(() => setError("Could not load categories. Please refresh the page."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateItem(index: number, field: keyof MenuDraft, value: string) {
    setMenuItems((items) => items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = {
      name: name.trim(),
      description: description.trim(),
      categoryId,
      image: image.trim(),
      pricePerPerson: Number(pricePerPerson),
      minGuests: Number(minGuests),
      additionalInfo: additionalInfo.trim() || null,
      isFeatured,
      menuItems: menuItems.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim() || null,
        foodCategory: item.foodCategory,
        image: item.image.trim() || null,
      })),
    };
    setPending(true);
    try {
      if (initial) {
        await apiFetch(`/packages/${initial.id}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiFetch("/packages", { method: "POST", body: JSON.stringify(payload) });
      }
      router.push("/dashboard/manager/packages");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save package. Please check the form.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-brand-900">{initial ? "Edit Package" : "Create Package"}</h1>

      <div>
        <label htmlFor="pkg-name" className="mb-1 block text-sm font-medium text-stone-700">Package name</label>
        <input id="pkg-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="pkg-description" className="mb-1 block text-sm font-medium text-stone-700">Description</label>
        <textarea id="pkg-description" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pkg-category" className="mb-1 block text-sm font-medium text-stone-700">Category</label>
          <select id="pkg-category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
            <option value="" disabled>Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pkg-image" className="mb-1 block text-sm font-medium text-stone-700">Package image URL</label>
          <input id="pkg-image" required type="url" placeholder="https://…" value={image} onChange={(e) => setImage(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="pkg-price" className="mb-1 block text-sm font-medium text-stone-700">Price per person (৳)</label>
          <input id="pkg-price" required type="number" min="1" step="any" value={pricePerPerson} onChange={(e) => setPricePerPerson(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="pkg-guests" className="mb-1 block text-sm font-medium text-stone-700">Minimum guests</label>
          <input id="pkg-guests" required type="number" min="1" step="1" value={minGuests} onChange={(e) => setMinGuests(e.target.value)} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="pkg-info" className="mb-1 block text-sm font-medium text-stone-700">
          Additional information <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <textarea id="pkg-info" rows={2} value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} className={inputClass} />
      </div>
      <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-brand-700" />
        Feature this package on the home page
      </label>

      <fieldset className="rounded-2xl border border-brand-900/10 p-4">
        <legend className="px-2 text-sm font-semibold text-brand-900">Included Menu Items</legend>
        <div className="space-y-4">
          {menuItems.map((item, index) => (
            <div key={index} className="grid gap-3 rounded-xl bg-cream p-4 sm:grid-cols-2">
              <input
                required
                placeholder="Item name (e.g. Beef Curry)"
                aria-label={`Menu item ${index + 1} name`}
                value={item.name}
                onChange={(e) => updateItem(index, "name", e.target.value)}
                className={inputClass}
              />
              <select
                aria-label={`Menu item ${index + 1} category`}
                value={item.foodCategory}
                onChange={(e) => updateItem(index, "foodCategory", e.target.value)}
                className={inputClass}
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                placeholder="Short description (optional)"
                aria-label={`Menu item ${index + 1} description`}
                value={item.description}
                onChange={(e) => updateItem(index, "description", e.target.value)}
                className={inputClass}
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Image URL (optional)"
                  aria-label={`Menu item ${index + 1} image URL`}
                  value={item.image}
                  onChange={(e) => updateItem(index, "image", e.target.value)}
                  className={inputClass}
                />
                <button
                  type="button"
                  disabled={menuItems.length <= 1}
                  onClick={() => setMenuItems((items) => items.filter((_, i) => i !== index))}
                  aria-label={`Remove menu item ${index + 1}`}
                  className="rounded-xl border border-red-200 bg-white px-3 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMenuItems((items) => [...items, { name: "", description: "", foodCategory: "Main Course", image: "" }])}
          className={cn(buttonVariants.secondary, "mt-4")}
        >
          <Plus className="h-4 w-4" aria-hidden /> Add menu item
        </button>
      </fieldset>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <button type="submit" disabled={pending} className={buttonVariants.primary}>
        {pending ? "Saving…" : initial ? "Save changes" : "Create package"}
      </button>
    </form>
  );
}
