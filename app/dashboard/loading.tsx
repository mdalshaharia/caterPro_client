export default function DashboardLoading() {
  return (
    <div className="animate-pulse" aria-label="Loading dashboard">
      <div className="h-7 w-48 rounded-sm bg-surface-2" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-lg bg-surface-2" />
        ))}
      </div>
      <div className="mt-6 h-64 rounded-lg bg-surface-2" />
    </div>
  );
}
