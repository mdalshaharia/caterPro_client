export default function Loading() {
  return (
    <section className="mx-auto max-w-[1200px] animate-pulse px-5 py-12 md:px-8 md:py-16" aria-label="Loading page">
      <div className="h-8 w-2/5 rounded-sm bg-surface-2" />
      <div className="mt-4 h-4 w-3/5 rounded-sm bg-surface-2" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 rounded-lg bg-surface-2" />
        ))}
      </div>
    </section>
  );
}
