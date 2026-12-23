"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  UtensilsCrossed,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

// Set cutout: true for a transparent PNG (e.g. src "/dishes/buffet.png").
const SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=900&auto=format&fit=crop",
    cutout: false,
    tag: "Reception buffet",
    title: "Wedding buffet spreads",
    description:
      "Chafing-dish counters with hot mains, salads and desserts — freshly served at your venue.",
    meta: "From 100 guests",
    captionTop: "Wedding",
    captionBottom: "Buffet",
  },
  {
    src: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900&auto=format&fit=crop",
    cutout: false,
    tag: "Plated mains",
    title: "Chef-plated mains",
    description:
      "Individual plates finished by our partner kitchens — carved meats, seasonal vegetables, house sauces.",
    meta: "Per-person pricing",
    captionTop: "Plated",
    captionBottom: "Mains",
  },
  {
    src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=900&auto=format&fit=crop",
    cutout: false,
    tag: "Fine dining",
    title: "Seated fine-dining courses",
    description:
      "Multi-course seated dinners with table service for galas, anniversaries and corporate evenings.",
    meta: "Table service included",
    captionTop: "Seated",
    captionBottom: "Dining",
  },
  {
    src: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=900&auto=format&fit=crop",
    cutout: false,
    tag: "Live cooking",
    title: "Live stations & counters",
    description:
      "Chefs cooking at live stations during your event — fresh off the pan, straight to your guests.",
    meta: "On-site chefs",
    captionTop: "Live",
    captionBottom: "Stations",
  },
  {
    // Placeholder entry: replace the photo and text with your own.
    src: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=900&auto=format&fit=crop",
    cutout: false,
    tag: "Desserts",
    title: "Dessert tables",
    description: "Sweets and desserts laid out for your guests.",
    meta: "Ask for a quote",
    captionTop: "Dessert",
    captionBottom: "Table",
  },
];

const COUNT = SLIDES.length;
const AUTOPLAY_MS = 4500; // pause between steps (includes the turn)
const TURN_SECONDS = 0.9;

// Ring geometry. ANGLES[k] is the angle of the dish k steps from the front.
// Designed for 3 to 6 dishes.
const ANGLES = [0, 100, 150];
const TILT_DEG = 18;
const TILT = Math.sin((TILT_DEG * Math.PI) / 180);
// The horizontal radius is --rx on the stage (% of dish width).

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Shortest signed distance, in steps, from the front. */
const relative = (i: number, turn: number) => mod(i - turn + COUNT / 2, COUNT) - COUNT / 2;

/** Angle in radians, interpolated so dishes travel along the oval. */
function angleFor(rel: number) {
  const abs = Math.abs(rel);
  const half = COUNT / 2;
  const k = Math.floor(abs);
  const from = k >= half ? 180 : (ANGLES[k] ?? 180);
  const end = Math.min(k + 1, half);
  const to = end >= half ? 180 : (ANGLES[end] ?? 180);
  const t = end > k ? (abs - k) / (end - k) : 0;
  return (Math.sign(rel) * (from + (to - from) * t) * Math.PI) / 180;
}

/** 1 at the front, 0 at the very back. */
const depthFor = (i: number, turn: number) => (1 + Math.cos(angleFor(relative(i, turn)))) / 2;

function Dish({
  slide,
  i,
  turn,
  active,
}: {
  slide: (typeof SLIDES)[number];
  i: number;
  turn: MotionValue<number>;
  active: boolean;
}) {
  const x = useTransform(turn, (v) => `calc(var(--rx) * ${Math.sin(angleFor(relative(i, v)))})`);
  const y = useTransform(turn, (v) => `calc(var(--rx) * ${Math.cos(angleFor(relative(i, v))) * TILT})`);
  const scale = useTransform(turn, (v) => 0.42 + 0.58 * depthFor(i, v) ** 0.8);
  const opacity = useTransform(turn, (v) => 0.35 + 0.65 * depthFor(i, v) ** 0.6);
  const filter = useTransform(turn, (v) => `blur(${(1 - depthFor(i, v)) ** 2 * 6}px)`);
  const zIndex = useTransform(turn, (v) => Math.round(depthFor(i, v) * 100));

  return (
    <motion.div
      aria-hidden={!active}
      style={{ zIndex }}
      className="pointer-events-none absolute left-1/2 top-[42%] aspect-square w-[min(340px,54%)] sm:w-[min(340px,38%)] -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        style={{ x, y, scale, opacity, filter }}
        className={cn(
          "absolute inset-0",
          !slide.cutout && "overflow-hidden rounded-full border border-line bg-surface-2 shadow-2",
        )}
      >
        {!slide.cutout && (
          <span className="absolute inset-0 flex items-center justify-center text-muted" aria-hidden>
            <UtensilsCrossed className="h-10 w-10" strokeWidth={1.5} />
          </span>
        )}
        <Image
          src={slide.src}
          alt={active ? slide.title : ""}
          fill
          priority={i === 0}
          sizes="(max-width: 640px) 54vw, 340px"
          className={slide.cutout ? "object-contain drop-shadow-xl" : "object-cover"}
          draggable={false}
        />
      </motion.div>
    </motion.div>
  );
}

export function HeroStage() {
  // step counts up or down without wrapping, so the ring never spins backwards.
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false); // hover or focus: stops and shows the card
  const reduceMotion = useReducedMotion();
  const turn = useMotionValue(0);

  const index = mod(step, COUNT);
  const slide = SLIDES[index];
  const nextSlide = () => setStep((s) => s + 1);
  const prevSlide = () => setStep((s) => s - 1);
  const goTo = (i: number) => setStep((s) => s + Math.round(relative(i, s)));

  useEffect(() => {
    const controls = animate(turn, step, {
      duration: reduceMotion ? 0 : TURN_SECONDS,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [step, reduceMotion, turn]);

  // Step one dish, then pause. Stops on hover/focus and for reduced motion.
  useEffect(() => {
    if (paused || reduceMotion) return;
    const id = setTimeout(() => setStep((s) => s + 1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [step, paused, reduceMotion]);

  const numeral = String(index + 1).padStart(2, "0");
  const arrowClass =
    "flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink-2 shadow-1 transition-all hover:-translate-y-px hover:text-ink hover:shadow-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <div className="relative mx-auto max-w-[1200px] overflow-x-clip px-5 pb-36 pt-12 md:px-8 md:pt-16">
      <div className="relative z-20 flex items-start justify-between gap-6">
        <Eyebrow>More Than 100 · Verified partners</Eyebrow>
        <p className="hidden text-right text-[10.5px] font-medium uppercase leading-[1.7] tracking-[0.18em] text-muted md:block">
          Weddings, corporate
          <br />
          &amp; birthdays
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-10 lg:mt-14">
        <div className="relative z-20 flex flex-col items-center text-center">
          <Eyebrow>Professional event catering</Eyebrow>
          <h1 className="mt-4 max-w-[22ch] text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
           Plan, price, and manage your catering — all in one place.
          </h1>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/packages" variant="primary">
              Explore Catering Services <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Become a Catering Partner
            </ButtonLink>
          </div>
        </div>

        {/* ---- Ring carousel ---- */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Catering scenes"
          tabIndex={0}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") nextSlide();
            if (e.key === "ArrowLeft") prevSlide();
          }}
          className="relative mx-auto w-full max-w-[900px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <AnimatePresence>
            {paused && (
              <motion.div
                key={`tip-${index}`}
                role="note"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: reduceMotion ? 0 : 0.22 }}
                className="pointer-events-none absolute right-0 top-0 z-30 w-[248px] max-w-[72vw] rounded-lg border border-line bg-surface/90 px-4 py-3.5 text-ink shadow-2 backdrop-blur-md"
              >
                <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-accent">{slide.tag}</span>
                <p className="mt-1 text-sm font-medium leading-snug">{slide.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-2">{slide.description}</p>
                <p className="mt-2 border-t border-line pt-2 font-mono text-[11px] tabular-nums text-muted">{slide.meta}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            onPanEnd={(_, info) => {
              if (info.offset.x < -50) nextSlide();
              else if (info.offset.x > 50) prevSlide();
            }}
            style={{ touchAction: "pan-y" }}
            className="relative isolate h-[320px] [--rx:58%] sm:h-[480px] sm:[--rx:95%] cursor-grab select-none overflow-hidden active:cursor-grabbing"
          >
            {/* Large faint word behind the ring */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-6 text-center text-[clamp(4rem,11vw,8rem)] font-semibold leading-none tracking-[-0.05em] text-ink/[0.06]"
            >
              {slide.captionTop}
            </span>

            {SLIDES.map((s, i) => (
              <Dish key={s.tag} slide={s} i={i} turn={turn} active={i === index} />
            ))}

            <div className="pointer-events-none absolute inset-x-0 bottom-1 z-[200] flex justify-center">
              <span className="max-w-[90%] truncate rounded-full border border-line bg-surface/85 px-3.5 py-1.5 text-[11px] font-medium text-ink-2 shadow-1 backdrop-blur-md">
                <span className="text-accent">{slide.title}</span>
                <span className="mx-1.5" aria-hidden>|</span>
                {slide.meta}
              </span>
            </div>
          </motion.div>

          <div className="mt-4 flex flex-col items-center gap-2">
            <div className="flex items-center gap-3">
              <button type="button" onClick={prevSlide} aria-label="Previous slide" className={arrowClass}>
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden />
              </button>
              <div className="flex items-center gap-1.5">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.tag}
                    type="button"
                    aria-current={i === index}
                    aria-label={`Show slide ${i + 1}: ${s.tag}`}
                    onClick={() => goTo(i)}
                    className="flex h-6 items-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span
                      className={cn(
                        "block rounded-full transition-all duration-300",
                        i === index ? "h-[2px] w-7 bg-ink" : "h-1 w-1 bg-ink/35 hover:bg-ink/70",
                      )}
                    />
                  </button>
                ))}
              </div>
              <button type="button" onClick={nextSlide} aria-label="Next slide" className={arrowClass}>
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
            <p aria-hidden className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-muted">
              <MoveHorizontal className="h-3 w-3" /> Drag to turn
            </p>
          </div>
          <p className="sr-only" aria-live={paused ? "polite" : "off"}>
            Slide {index + 1} of {COUNT}: {slide.title}. {slide.description}
          </p>
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-8 flex items-end justify-between md:inset-x-8">
        <div className="flex items-center gap-3" aria-hidden>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={numeral}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
              className="font-mono text-4xl font-light leading-none tracking-[-0.02em] text-ink"
            >
              {numeral}
            </motion.span>
          </AnimatePresence>
          <span className="block border-l border-line pl-3 text-[9px] font-medium uppercase leading-[1.7] tracking-[0.22em] text-muted">
            {slide.captionTop}
            <br />
            {slide.captionBottom}
          </span>
        </div>
        <span className="hidden items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-muted sm:flex" aria-hidden>
          <ArrowDown className="h-3 w-3" /> Scroll for the story
        </span>
        <span className="font-mono text-[11px] tabular-nums text-muted" aria-hidden>
          {numeral} / {String(COUNT).padStart(2, "0")}
        </span>
      </div>

      <p className="sr-only">
        Browse catering packages from the swiper:{" "}
        <Link href="/packages" className="underline">all catering services</Link>.
      </p>
    </div>
  );
}