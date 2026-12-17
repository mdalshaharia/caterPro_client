export default function DashboardLoading() {
  return (
    <div className="animate-pulse" aria-label="Loading dashboard">
      <div className="h-7 w-48 rounded-lg bg-brand-100" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-brand-50" />
        ))}
      </div>
      <div className="mt-6 h-64 rounded-2xl bg-brand-50" />
    </div>
  );
}
