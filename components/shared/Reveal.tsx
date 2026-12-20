"use client";

import { motion, useReducedMotion } from "framer-motion";

/** §8 — restrained reveal: opacity/y 16px, 0.5s editorial ease, once, -80px viewport margin.
 *  Reduced-motion (§8/a11y): renders statically with no entrance animation. */
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}
