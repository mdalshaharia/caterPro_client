import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us — CaterPro",
  description: "Get in touch with CaterPro about bookings, partnerships, or support.",
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-brand-900">Contact Us</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <ul className="space-y-4 text-stone-600">
            <li className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <MapPin className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold text-brand-900">Visit us</span>
                Dhaka, Bangladesh
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Phone className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold text-brand-900">Call us</span>
                +880 1XXX-XXXXXX
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <Mail className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold text-brand-900">Email us</span>
                hello@caterpro.example
              </span>
            </li>
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-stone-500">
            Catering businesses interested in partnering with CaterPro can also reach out through
            the form — choose “Become a catering partner” as the subject.
          </p>
        </div>
        <div className="lg:col-span-3">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
