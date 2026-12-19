import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

/** §5.7 — large light numeral, category name, tiny caption, image reveal on hover. */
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
      className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 shadow-1 transition-all duration-200 hover:-translate-y-1 hover:shadow-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="font-mono text-[2.25rem] font-light leading-none tracking-[-0.02em] text-ink/60">
        {numeral}
      </span>
      <span className="mt-3 text-base font-medium tracking-[-0.01em] text-ink group-hover:underline group-hover:underline-offset-4">
        {category.name}
      </span>
      {category.description && (
        <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
          {category.description}
        </span>
      )}
      <span className="relative mt-4 block h-24 overflow-hidden rounded-sm bg-surface-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {category.image && (
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 20vw"
            className="object-cover"
          />
        )}
      </span>
    </Link>
  );
}
