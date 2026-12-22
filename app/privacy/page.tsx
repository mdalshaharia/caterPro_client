import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = { title: "Privacy Policy — CaterPro" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-12 md:px-8 md:py-16">
      <Eyebrow numeral="01">Privacy</Eyebrow>
      <h1 className="mt-3 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.02em] text-ink">Privacy policy</h1>
      <div className="mt-6 space-y-4 text-sm leading-[1.7] text-ink-2">
        <p>
          CaterPro stores the account details you provide (name, email, contact number, address and profile image URL),
          your catering packages and menus, bookings, reviews, and payment transaction records. This information is kept
          in our database so you can manage your bookings and so catering managers and admins can operate the platform.
        </p>
        <p>
          Payments are processed by Stripe. Card details are entered on Stripe&apos;s secure checkout and are never stored on
          CaterPro servers; we only keep the transaction reference, amount, method and status returned by Stripe.
        </p>
        <p>
          We do not sell your personal information. Booking details are shared with the catering manager responsible for
          your event so they can deliver the service. You can update most of your profile information at any time from
          your dashboard profile page, or contact us at hello@caterpro.com for access or deletion requests.
        </p>
        <p>
          Authentication uses secure session cookies issued by our server. Keep your password private and sign out on
          shared devices.
        </p>
      </div>
    </main>
  );
}
