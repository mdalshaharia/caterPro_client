"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { UtensilsCrossed } from "lucide-react";

// §9 fallback: no transparent platter cut-out, so a circular-masked photo
// with a soft elliptical ground shadow, plus two depth-blurred echoes.
const MAIN_DISH =
  "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=900&auto=format&fit=crop";
const ECHO_LEFT =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=400&auto=format&fit=crop";
const ECHO_RIGHT =
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=400&auto=format&fit=crop";

export function HeroDish() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  // §8: ghost wordmark parallax ±40px (disabled under reduced motion via useReducedMotion check below)
  const ghostY = useTransform(scrollYProgress, [0, 1], [0, 40]);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[520px]">
      {/* Ghost wordmark */}
      <motion.span
        aria-hidden
        style={reduceMotion ? undefined : { y: ghostY }}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(6rem,15vw,13rem)] font-semibold leading-none tracking-[-0.05em] text-ink/[0.07]"
      >
        CATERPRO
      </motion.span>

      {/* Depth-blurred echo dishes */}
      <div
        aria-hidden
        className="absolute -left-4 top-10 hidden w-32 opacity-70 blur-[2px] sm:block lg:-left-10"
      >
        <div className="relative aspect-square overflow-hidden rounded-full border border-line bg-surface-2">
          <Image src={ECHO_LEFT} alt="" fill sizes="128px" className="object-cover" />
        </div>
      </div>
      <div
        aria-hidden
        className="absolute -right-2 bottom-14 hidden w-28 opacity-70 blur-[2px] sm:block lg:-right-8"
      >
        <div className="relative aspect-square overflow-hidden rounded-full border border-line bg-surface-2">
          <Image src={ECHO_RIGHT} alt="" fill sizes="112px" className="object-cover" />
        </div>
      </div>

      {/* Floating main dish */}
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 mx-auto w-[min(380px,78%)]"
      >
        <div className="relative aspect-square overflow-hidden rounded-full border border-line bg-surface-2 shadow-2">
          <span className="absolute inset-0 flex items-center justify-center text-muted" aria-hidden>
            <UtensilsCrossed className="h-10 w-10" strokeWidth={1.5} />
          </span>
          <Image
            src={MAIN_DISH}
            alt="Catered platter of freshly prepared event dishes"
            fill
            priority
            sizes="(max-width: 1024px) 78vw, 380px"
            className="object-cover"
          />
        </div>
      </motion.div>

      {/* Soft ground shadow */}
      <div
        aria-hidden
        className="mx-auto mt-6 h-6 w-3/5 rounded-[100%] bg-ink/15 blur-xl"
      />
    </div>
  );
}
