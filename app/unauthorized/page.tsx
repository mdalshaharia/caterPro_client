import { Eyebrow } from "@/components/ui/Eyebrow";
import { ButtonLink } from "@/components/ui/button";

/** §7.7 — minimal centred layout, large light mono numeral. */
export default function UnauthorizedPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-24 text-center md:px-8">
      <p className="font-mono text-7xl font-light tabular-nums text-line" aria-hidden>
        403
      </p>
      <div className="mt-6 flex justify-center">
        <Eyebrow>Access denied</Eyebrow>
      </div>
      <h1 className="mt-3 text-2xl font-medium tracking-tight text-ink">Access denied</h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-2">
        You do not have permission to view this page.
      </p>
      <div className="mt-8 flex justify-center">
        <ButtonLink href="/" variant="primary">
          Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
