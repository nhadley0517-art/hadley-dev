"use client";

import { motion, useReducedMotion } from "motion/react";

type TextShimmerProps = {
  children: string;
  /** Seconds for one pass of light. */
  duration?: number;
  /** Width of the highlight, as a share of the text (0–1). */
  spread?: number;
  /** Base and highlight colors. */
  base?: string;
  highlight?: string;
  /** Set false to stop — e.g. when the work it describes is done. */
  active?: boolean;
  className?: string;
};

/**
 * A light passes through the words while something is working —
 * the quiet way to say "thinking" without a spinner.
 */
export function TextShimmer({
  children,
  duration = 1.8,
  spread = 0.18,
  base = "rgb(19 24 27 / 0.4)",
  highlight = "#13181b",
  active = true,
  className = "",
}: TextShimmerProps) {
  const reduce = useReducedMotion();
  const half = (spread * 100) / 2;
  const on = active && !reduce;

  return (
    <motion.span
      role="status"
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, ${base} 0%, ${base} ${50 - half}%, ${highlight} 50%, ${base} ${50 + half}%, ${base} 100%)`,
        backgroundSize: "250% 100%",
        color: on ? "transparent" : highlight,
      }}
      initial={{ backgroundPosition: "100% 0" }}
      animate={on ? { backgroundPosition: "-50% 0" } : { backgroundPosition: "100% 0" }}
      transition={on ? { duration, repeat: Infinity, ease: "linear" } : { duration: 0.3 }}
    >
      {children}
    </motion.span>
  );
}
