import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = { title: "Terms of Service — CaterPro" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-12 md:px-8 md:py-16">
      <Eyebrow numeral="01">Terms</Eyebrow>
      <h1 className="mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-ink">Terms of service</h1>
      <div className="mt-6 space-y-4 text-sm leading-[1.7] text-ink-2">
        <p>
          CaterPro connects customers with verified catering managers. Package prices are fixed per person and the booking
          total is calculated by the server from the package price and your guest count. There are no quotations,
          negotiations, advance or partial payments on the platform.
        </p>
        <p>
          A booking starts as a request. It becomes Confirmed only when the catering manager accepts it, and payment for
          the full amount is due only after the manager marks the event Completed. Payment is processed securely by
          Stripe; your booking is marked Paid only after server-side verification.
        </p>
        <p>
          Customers may cancel a request while it is pending. Catering managers may not change the price of an individual
          booking or mark a booking as paid manually. If something goes wrong, customers can report the issue from the
          booking page and the CaterPro team will review it.
        </p>
        <p>
          CaterPro may remove misleading packages, deactivate accounts that misuse the platform, and promote registered
          customers to catering managers at an administrator&apos;s discretion. Questions about these terms: hello@caterpro.com.
        </p>
      </div>
    </main>
  );
}
