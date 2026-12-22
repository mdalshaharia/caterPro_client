import Image from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Logo } from "@/components/ui/Logo";

/** Official Google "G" mark (§7.6 — outlined button with the real G icon). */
export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.3C3.3 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.7C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l3.9-2.9z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l3.9 2.9c.9-2.8 3.6-4.9 6.8-4.9z"
      />
    </svg>
  );
}

/**
 * §7.6 — split-screen auth layout: form on --bg left, cropped food/event
 * image panel with ghost wordmark right (hidden below lg).
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-14 md:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <Logo />
          </div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-3 text-2xl font-medium tracking-tight text-ink">{title}</h1>
          {description && <p className="mt-2 text-sm leading-relaxed text-ink-2">{description}</p>}
          {children}
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-ink lg:block" aria-hidden>
        <Image src={imageSrc} alt="" fill sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/20" />
        <p
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[13vw] font-bold leading-none tracking-[0.08em] xl:text-[7.5rem]"
          style={{ WebkitTextStroke: "1px rgba(251,248,242,0.4)", color: "transparent" }}
        >
          CATERPRO
        </p>
        <div className="absolute inset-x-0 bottom-0 p-10">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-canvas/80">CaterPro</p>
          <p className="mt-1.5 max-w-[34ch] text-sm leading-relaxed text-canvas">
            {imageAlt}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Token field styles shared by login/register (§7.6 inherits §5 form controls). */
export const authInputClass =
  "h-10 w-full rounded-sm border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";
export const authLabelClass = "mb-1.5 block text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted";
