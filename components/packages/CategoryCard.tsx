import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

// Curated fallbacks (food imagery already used for packages) keyed by occasion
// keywords, used when a category has no image of its own.
const FALLBACK_IMAGES: { match: RegExp; src: string }[] = [
  { match: /wedding/i, src: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=800&auto=format&fit=crop" },
  { match: /birthday|party/i, src: "https://images.unsplash.com/photo-1530103862676-de8c9debc1d?q=80&w=800&auto=format&fit=crop" },
  { match: /corporate|office|business/i, src: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop" },
  { match: /outdoor|bbq|garden|festival/i, src: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop" },
  { match: /family/i, src: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?q=80&w=800&auto=format&fit=crop" },
];
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800&auto=format&fit=crop";

function imageFor(category: Category): string {
  if (category.image) return category.image;
  return FALLBACK_IMAGES.find((f) => f.match.test(category.name))?.src ?? DEFAULT_IMAGE;
}

/** §5.7 — full-bleed category image, gradient, text anchored at the bottom. */
export function CategoryCard({
  category,
  index,
  href,
}: {
  category: Category;
  index: number;
  href?: string;
}) {
  const numeral = String(index + 1).padStart(2, "0");
  return (
    <Link
      href={href ?? `/packages?categoryId=${category.id}`}
      className="group relative block h-60 overflow-hidden rounded-lg border border-line bg-surface-2 shadow-1 transition-all duration-200 hover:-translate-y-1 hover:shadow-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-64"
    >
      <Image
        src={imageFor(category)}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 20vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-ink/25" />
      <span className="absolute left-4 top-4 font-mono text-2xl font-light leading-none tracking-[-0.02em] text-canvas [text-shadow:0_1px_10px_var(--ink)] sm:left-5 sm:top-5">
        {numeral}
      </span>
      <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <span className="block text-lg font-medium tracking-[-0.01em] text-canvas [text-shadow:0_1px_10px_var(--ink)] group-hover:underline group-hover:underline-offset-4">
          {category.name}
        </span>
        {category.description && (
          <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-canvas/90 [text-shadow:0_1px_8px_var(--ink)]">
            {category.description}
          </span>
        )}
      </span>
    </Link>
  );
}
