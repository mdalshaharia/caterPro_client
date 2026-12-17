import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-brand-900">Contact Us</h1>
      <ul className="mt-6 space-y-3 text-stone-600">
        <li className="flex gap-2"><MapPin className="h-5 w-5 text-brand-700" aria-hidden /> Dhaka, Bangladesh</li>
        <li className="flex gap-2"><Phone className="h-5 w-5 text-brand-700" aria-hidden /> +880 1XXX-XXXXXX</li>
        <li className="flex gap-2"><Mail className="h-5 w-5 text-brand-700" aria-hidden /> hello@caterpro.example</li>
      </ul>
      <p className="mt-6 max-w-2xl text-stone-600">
        Catering businesses interested in partnering with CaterPro, please reach out using the
        contact details above. The full contact form arrives in Stage 8.
      </p>
    </section>
  );
}
