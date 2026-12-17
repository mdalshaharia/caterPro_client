export default function Loading() {
  return (
    <section className="mx-auto max-w-7xl animate-pulse px-4 py-16 sm:px-6 lg:px-8" aria-label="Loading page">
      <div className="h-8 w-2/5 rounded-lg bg-brand-100" />
      <div className="mt-4 h-4 w-3/5 rounded bg-brand-50" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-brand-50" />
        ))}
      </div>
    </section>
  );
}
