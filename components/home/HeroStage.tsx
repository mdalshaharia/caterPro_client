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
// scenes, presented as a horizontal 3D product carousel: the active dish is
// large/sharp in front, neighbours sit smaller, faded and blurred at the
// sides, and the back dish falls behind. Each slide carries a tooltip
// identity (tag/title/description/meta) and drives the bottom-left numeral
// block + counter.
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

const AUTOPLAY_MS = 4500;

/** Pose per carousel offset from the active slide (shortest wrap distance). */
function carouselPose(offset: number) {
  const abs = Math.abs(offset);
  if (abs === 0) {
    return { x: "0%", scale: 1, opacity: 1, filter: "blur(0px) brightness(1.05)", rotateY: 0, zIndex: 10 };
  }
  if (abs === 1) {
    return {
      x: offset < 0 ? "-74%" : "74%",
      scale: 0.8,
      opacity: 0.75,
      filter: "blur(2px) brightness(0.97)",
      rotateY: offset < 0 ? 10 : -10,
      zIndex: 5,
    };
  }
  return {
    x: offset < 0 ? "-36%" : "36%",
    scale: 0.62,
    opacity: 0.4,
    filter: "blur(5px) brightness(0.95)",
    rotateY: offset < 0 ? -14 : 14,
    zIndex: 1,
  };
}

export function HeroStage() {
  const [index, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const slide = SLIDES[index];
  const paginate = (next: number) =>
    setSlide(((next % SLIDES.length) + SLIDES.length) % SLIDES.length);
  const nextSlide = () => paginate(index + 1);
  const prevSlide = () => paginate(index - 1);

  // Shortest circular offset of slide i relative to the active index (-2..2).
  const offsetFor = (i: number) => {
    let o = i - index;
    if (o > SLIDES.length / 2) o -= SLIDES.length;
    if (o < -SLIDES.length / 2) o += SLIDES.length;
    return o;
  };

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
            {/* Glass detail card — full identity of the foreground scene (hover/focus) */}
            <AnimatePresence>
              {tooltipOpen && (
                <motion.div
                  key={`tip-${index}`}
                  role="note"
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute -top-6 right-0 z-30 w-[248px] max-w-[72vw] rounded-lg border border-line bg-surface/85 px-4 py-3.5 text-ink shadow-2 backdrop-blur-md sm:-right-4 sm:-top-8"
                >
                  <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-accent">
                    {slide.tag}
                  </span>
                  <p className="mt-1 text-sm font-medium leading-snug">{slide.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">
                    {slide.description}
                  </p>
                  <p className="mt-2 border-t border-line pt-2 font-mono text-[11px] tabular-nums text-muted">
                    {slide.meta}
                  </p>
                  <span
                    aria-hidden
                    className="absolute -bottom-1.5 right-10 h-3 w-3 rotate-45 border-b border-r border-line bg-surface/85"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Horizontal 3D carousel: active dish large/sharp in front, neighbours
                smaller/faded/blurred at the sides, the remaining dish behind.
                Auto-rotates (pauses on hover/focus); active dish is draggable. */}
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
            >
              <div className="relative mx-auto h-[340px] w-full overflow-hidden sm:h-[400px]" style={{ perspective: 1200 }}>
                {SLIDES.map((s, i) => {
                  const offset = offsetFor(i);
                  const active = offset === 0;
                  return (
                    <div
                      key={s.tag}
                      aria-hidden={!active}
                      className={cn(
                        "absolute left-1/2 top-1/2 aspect-square w-[min(320px,64%)] -translate-x-1/2 -translate-y-1/2",
                        !active && "pointer-events-none",
                      )}
                    >
                      <motion.div
                        drag={active && !reduceMotion ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.6}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -60) nextSlide();
                          else if (info.offset.x > 60) prevSlide();
                        }}
                        animate={carouselPose(offset)}
                        transition={{ duration: reduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
                        style={{ transformPerspective: 1200 }}
                        className={cn(
                          "absolute inset-0 overflow-hidden rounded-full border border-line bg-surface-2",
                          active ? "cursor-grab shadow-2 active:cursor-grabbing" : "shadow-1",
                        )}
                        aria-label={active ? slide.title : undefined}
                      >
                        <span className="absolute inset-0 flex items-center justify-center text-muted" aria-hidden>
                          <UtensilsCrossed className="h-10 w-10" strokeWidth={1.5} />
                        </span>
                        <Image
                          src={s.src}
                          alt={active ? slide.title : ""}
                          fill
                          priority={i === 0}
                          sizes="(max-width: 1024px) 64vw, 320px"
                          className="object-cover"
                          draggable={false}
                        />
                      </motion.div>
                    </div>
                  );
                })}

                {/* Foreground detail chip — crossfades as each dish comes to front */}
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-1 z-20 flex justify-center">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="max-w-[85%] truncate rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-[11px] font-medium text-ink-2 shadow-1 backdrop-blur-md"
                    >
                      <span className="uppercase tracking-[0.14em] text-accent">{slide.tag}</span>
                      <span className="mx-1.5 text-line" aria-hidden>
                        |
                      </span>
                      {slide.meta}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Soft ground shadow */}
              <div aria-hidden className="mx-auto mt-2 h-6 w-3/5 rounded-[100%] bg-ink/15 blur-xl" />
            </motion.div>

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
