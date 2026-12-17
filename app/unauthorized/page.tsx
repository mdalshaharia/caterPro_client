import { ButtonLink } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">403</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-900">Access denied</h1>
      <p className="mx-auto mt-3 max-w-md text-stone-600">
        You do not have permission to view this page.
      </p>
      <div className="mt-8">
        <ButtonLink href="/">Return to Home</ButtonLink>
      </div>
    </section>
  );
}
