"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import type { CateringPackage, Category } from "@/lib/types";
import { buttonVariants } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

const FOOD_CATEGORIES = ["Appetizer", "Main Course", "Dessert", "Beverage", "Other"];

const inputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const textareaClass =
  "w-full rounded-sm border border-line bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
const labelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";

interface MenuDraft {
  name: string;
  description: string;
  foodCategory: string;
  image: string;
}

/** §5 form section — eyebrow heading over hairline, fields below. */
function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <Eyebrow>{title}</Eyebrow>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

export function PackageForm({
  initial,
  redirectTo = "/dashboard/manager/packages",
  eyebrowLabel,
}: {
  initial?: CateringPackage;
  /** Where to return after save (manager list by default; admin passes its own). */
  redirectTo?: string;
  eyebrowLabel?: string;
}) {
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
      toast.success(initial ? "Package updated." : "Package created.");
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save package. Please check the form.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7 rounded-lg border border-line bg-surface p-6 shadow-1">
      <div>
        <Eyebrow>{eyebrowLabel ?? (initial ? "Manager · Edit package" : "Manager · New package")}</Eyebrow>
        <h1 className="mt-2 text-xl font-medium tracking-tight text-ink">{initial ? "Edit Package" : "Create Package"}</h1>
      </div>

      <FormSection title="Basics">
        <div className="space-y-5">
          <div>
            <label htmlFor="pkg-name" className={labelClass}>
              Package name
            </label>
            <input id="pkg-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="pkg-description" className={labelClass}>
              Description
            </label>
            <textarea id="pkg-description" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={textareaClass} />
          </div>
          <div>
            <label htmlFor="pkg-category" className={labelClass}>
              Category
            </label>
            <select id="pkg-category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </FormSection>

      <FormSection title="Pricing">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pkg-price" className={labelClass}>
              Price per person (৳)
            </label>
            <input id="pkg-price" required type="number" min="1" step="any" value={pricePerPerson} onChange={(e) => setPricePerPerson(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="pkg-guests" className={labelClass}>
              Minimum guests
            </label>
            <input id="pkg-guests" required type="number" min="1" step="1" value={minGuests} onChange={(e) => setMinGuests(e.target.value)} className={inputClass} />
          </div>
        </div>
      </FormSection>

      <FormSection title="Image">
        <div>
          <label htmlFor="pkg-image" className={labelClass}>
            Package image URL
          </label>
          <input id="pkg-image" required type="url" placeholder="https://…" value={image} onChange={(e) => setImage(e.target.value)} className={inputClass} />
          {image.trim() && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.trim()} alt="" className="mt-3 aspect-[4/3] w-44 rounded-sm border border-line object-cover" />
          )}
        </div>
      </FormSection>

      <FormSection title="Menu items">
        <div className="space-y-4">
          {menuItems.map((item, index) => (
            <div key={index} className="grid gap-3 rounded-sm border border-line bg-canvas p-4 sm:grid-cols-2">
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
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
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
                  className={cn(buttonVariants.ghost, "h-10 w-10 shrink-0 px-0 text-st-failed hover:text-st-failed disabled:opacity-40")}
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
      </FormSection>

      <FormSection title="Additional info">
        <div className="space-y-5">
          <div>
            <label htmlFor="pkg-info" className={labelClass}>
              Additional information <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <textarea id="pkg-info" rows={2} value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)} className={textareaClass} />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink-2">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-accent" />
            Feature this package on the home page
          </label>
        </div>
      </FormSection>

      {error && (
        <p role="alert" className="rounded-sm border border-line bg-surface-2 px-4 py-3 text-sm text-st-failed">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className={cn(buttonVariants.primary, "disabled:opacity-50")}>
        {pending ? "Saving…" : initial ? "Save changes" : "Create package"}
      </button>
    </form>
  );
}
