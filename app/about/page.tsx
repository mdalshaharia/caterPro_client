import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us — CaterPro",
  description: "Learn how CaterPro connects customers with verified catering businesses.",
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-brand-900">About CaterPro</h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-stone-600">
        CaterPro connects customers with professional catering businesses in one place: explore
        packages, review full menus, and manage bookings without chasing multiple quotes over
        phone calls and messages.
      </p>
      <p className="mt-4 max-w-3xl leading-relaxed text-stone-600">
        Catering businesses manage their packages, customer requests, and events through their
        own dashboard, while pricing stays fixed and transparent per person.
      </p>
    </section>
  );
}
