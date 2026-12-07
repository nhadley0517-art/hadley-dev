"use client";

import { motion, useReducedMotion } from "motion/react";

type MarkerHighlightProps = {
  children: React.ReactNode;
  /** Seconds to wait after coming into view — stagger several highlights with this. */
  delay?: number;
  /** Seconds to draw. */
  duration?: number;
  /** "marker" fills behind the words; "underline" draws a thick rule under them. */
  variant?: "marker" | "underline";
  color?: string;
  /** Replay every time it scrolls into view, or just once. */
  once?: boolean;
  className?: string;
};

/**
 * A highlighter pass behind the words that matter, drawn left to right as the
 * sentence scrolls into view. It wraps across lines like real ink.
 */
export function MarkerHighlight({
  children,
  delay = 0.2,
  duration = 0.7,
  variant = "marker",
  color = "rgb(19 24 27 / 0.09)",
  once = true,
  className = "",
}: MarkerHighlightProps) {
  const reduce = useReducedMotion();
  const marker = variant === "marker";

  return (
    <motion.mark
      className={`text-inherit [box-decoration-break:clone] [-webkit-box-decoration-break:clone] ${marker ? "rounded-[0.2em] px-[0.12em]" : ""} ${className}`}
      style={{
        backgroundColor: "transparent",
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: marker ? "0 50%" : "0 92%",
        color: "inherit",
      }}
      initial={{ backgroundSize: reduce ? `100% ${marker ? "88%" : "0.16em"}` : `0% ${marker ? "88%" : "0.16em"}` }}
      whileInView={{ backgroundSize: `100% ${marker ? "88%" : "0.16em"}` }}
      viewport={{ once, amount: 0.8 }}
      transition={{ duration, delay, ease: [0.65, 0, 0.35, 1] }}
    >
      {children}
    </motion.mark>
  );
}
