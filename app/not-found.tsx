import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-900">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-stone-600">
        The page you are looking for does not exist or may have moved.
      </p>
      <div className="mt-8">
        <ButtonLink href="/">Return to Home</ButtonLink>
      </div>
    </section>
  );
}
