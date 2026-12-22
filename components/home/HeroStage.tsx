"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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

// §7.1.1 hero swiper — TUFT "drag to turn" showroom translated to catering
// scenes. Each slide carries a tooltip identity (tag/title/description/meta)
// and drives the bottom-left numeral block + counter.
const SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=900&auto=format&fit=crop",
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
    tag: "Live cooking",
    title: "Live stations & counters",
    description:
      "Chefs cooking at live stations during your event — fresh off the pan, straight to your guests.",
    meta: "On-site chefs",
    captionTop: "Live",
    captionBottom: "Stations",
  },
];

const ECHO_LEFT =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=400&auto=format&fit=crop";
const ECHO_RIGHT =
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?q=80&w=400&auto=format&fit=crop";

const ECHO_EXTRA =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=400&auto=format&fit=crop";

// Orbit pool: the 4 slide images + 3 echo images. The focused dish shows
// POOL[index]; the other 6 sit blurred in fixed hexagon slots around it at
// equal angular spacing and radius. On every advance the next image flies
// from its blur slot (slot 0, upper-right) into focus via a shared layoutId
// transition, and the previous main image flies out to the last slot.
const POOL = [
  ...SLIDES.map((s, i) => ({ key: `slide-${i}`, src: s.src })),
  { key: "echo-0", src: ECHO_LEFT },
  { key: "echo-1", src: ECHO_RIGHT },
  { key: "echo-2", src: ECHO_EXTRA },
];
const SLOT_ANGLES_DEG = [-30, 30, 90, 150, 210, 270];
const SLOT_RADIUS_PCT = 60;

const AUTOPLAY_MS = 4500;

export function HeroStage() {
  const [index, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const slide = SLIDES[index];
  const mainImage = POOL[index];
  // Next image first (slot 0 — it flies into focus on advance); previous main last.
  const satellites = Array.from({ length: 6 }, (_, k) => POOL[(index + 1 + k) % POOL.length]);
  const paginate = (next: number) =>
    setSlide(((next % SLIDES.length) + SLIDES.length) % SLIDES.length);
  const nextSlide = () => paginate(index + 1);
  const prevSlide = () => paginate(index - 1);

  // Auto-advance; resets on every slide change, pauses on hover/focus and
  // when the visitor prefers reduced motion (§8).
  useEffect(() => {
    if (paused || reduceMotion) return;
    const id = setInterval(nextSlide, AUTOPLAY_MS);
    return () => clearInterval(id);
    // nextSlide identity changes with index — intentional, resets the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reduceMotion, index]);

  const numeral = String(index + 1).padStart(2, "0");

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

      <div className="mt-10 grid items-center gap-14 lg:mt-14 lg:grid-cols-2 lg:gap-8">
        <div className="relative z-20">
          <Eyebrow>Professional event catering</Eyebrow>
          <h1 className="mt-4 max-w-[16ch] text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-ink">
            Catering planned, priced and delivered — in one place.
          </h1>
          <p className="mt-5 max-w-[58ch] text-sm leading-[1.65] text-ink-2">
            Compare verified catering packages with clear per-person pricing and full menus,
            then book your event in a few steps.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/packages" variant="primary">
              Explore Catering Services <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Become a Catering Partner
            </ButtonLink>
          </div>
        </div>

        {/* ---- Swiper stage ---- */}
        <div>
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Catering scenes"
            tabIndex={0}
            onMouseEnter={() => {
              setPaused(true);
              setTooltipOpen(true);
            }}
            onMouseLeave={() => {
              setPaused(false);
              setTooltipOpen(false);
            }}
            onFocus={() => {
              setPaused(true);
              setTooltipOpen(true);
            }}
            onBlur={() => {
              setPaused(false);
              setTooltipOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") nextSlide();
              if (e.key === "ArrowLeft") prevSlide();
            }}
            className="group relative mx-auto w-full max-w-[520px] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {/* Fancy tooltip identifying the current scene */}
            <AnimatePresence>
              {tooltipOpen && (
                <motion.div
                  key={`tip-${index}`}
                  role="note"
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute -top-6 right-0 z-30 w-[248px] max-w-[72vw] rounded-lg border border-white/10 bg-ink px-4 py-3.5 text-accent-ink shadow-2 sm:-right-4 sm:-top-8"
                >
                  <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-saffron">
                    {slide.tag}
                  </span>
                  <p className="mt-1 text-sm font-medium leading-snug">{slide.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-accent-ink/75">
                    {slide.description}
                  </p>
                  <p className="mt-2 border-t border-white/10 pt-2 font-mono text-[11px] tabular-nums text-accent-ink/70">
                    {slide.meta}
                  </p>
                  <span
                    aria-hidden
                    className="absolute -bottom-1.5 right-10 h-3 w-3 rotate-45 bg-ink"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Floating dish with drag, orbited by 6 blurred satellite dishes at
                equal hexagon spacing. A satellite's exact image flies into focus
                (shared layoutId) on advance; the old main flies back out blurred. */}
            <div className="relative">
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 mx-auto aspect-square w-[min(380px,78%)]"
              >
                {satellites.map((sat, slot) => {
                  const rad = (SLOT_ANGLES_DEG[slot] * Math.PI) / 180;
                  const x = Math.cos(rad) * SLOT_RADIUS_PCT;
                  const y = Math.sin(rad) * SLOT_RADIUS_PCT;
                  return (
                    <div
                      key={slot}
                      aria-hidden
                      className="pointer-events-none absolute aspect-square w-[26%] -translate-x-1/2 -translate-y-1/2 opacity-80"
                      style={{
                        left: `calc(50% + ${x.toFixed(2)}%)`,
                        top: `calc(50% + ${y.toFixed(2)}%)`,
                      }}
                    >
                      <motion.div
                        layoutId={sat.key}
                        transition={{ duration: reduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 overflow-hidden rounded-full border border-line bg-surface-2 blur-[2px]"
                      >
                        <Image src={sat.src} alt="" fill sizes="100px" className="object-cover" draggable={false} />
                      </motion.div>
                    </div>
                  );
                })}
              <motion.div
                drag={reduceMotion ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) nextSlide();
                  else if (info.offset.x > 60) prevSlide();
                }}
                className="absolute inset-0 cursor-grab overflow-hidden rounded-full border border-line bg-surface-2 shadow-2 active:cursor-grabbing"
                aria-label={slide.title}
              >
                <span className="absolute inset-0 flex items-center justify-center text-muted" aria-hidden>
                  <UtensilsCrossed className="h-10 w-10" strokeWidth={1.5} />
                </span>
                <motion.div
                  key={mainImage.key}
                  layoutId={mainImage.key}
                  initial={false}
                  transition={{ duration: reduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={slide.src}
                    alt={slide.title}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 1024px) 78vw, 380px"
                    className="object-cover"
                    draggable={false}
                  />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Soft ground shadow */}
            <div aria-hidden className="mx-auto mt-6 h-6 w-3/5 rounded-[100%] bg-ink/15 blur-xl" />
            </div>

            {/* Controls: prev / dash-dots / next + drag hint */}
            <div className="relative z-10 mt-4 flex flex-col items-center gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink-2 shadow-1 transition-all hover:-translate-y-px hover:text-ink hover:shadow-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                </button>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Slides">
                  {SLIDES.map((s, i) => (
                    <button
                      key={s.tag}
                      type="button"
                      role="tab"
                      aria-selected={i === index}
                      aria-label={`Show slide ${i + 1}: ${s.tag}`}
                      onClick={() => paginate(i)}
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
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-ink-2 shadow-1 transition-all hover:-translate-y-px hover:text-ink hover:shadow-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                </button>
              </div>
              <p aria-hidden className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-muted">
                <MoveHorizontal className="h-3 w-3" /> Drag to turn
              </p>
            </div>
            <p className="sr-only" aria-live="polite">
              Slide {index + 1} of {SLIDES.length}: {slide.title}. {slide.description}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom micro-row: live numeral block, scroll cue, live counter */}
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
        <div className="hidden flex-col items-center gap-2 sm:flex" aria-hidden>
          <span className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-muted">
            <ArrowDown className="h-3 w-3" /> Scroll for the story
          </span>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted" aria-hidden>
          {numeral} / {String(SLIDES.length).padStart(2, "0")}
        </span>
      </div>

      <p className="sr-only">
        Browse catering packages from the swiper:{" "}
        <Link href="/packages" className="underline">all catering services</Link>.
      </p>
    </div>
  );
}
