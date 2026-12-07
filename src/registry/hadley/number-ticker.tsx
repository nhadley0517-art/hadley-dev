"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

type NumberTickerProps = {
  value: number;
  /** Delay between digits, in ms, starting from the ones place. */
  stagger?: number;
  /** 0 = no overshoot, 100 = very springy. */
  bounce?: number;
  /** Format with thousands separators. */
  grouping?: boolean;
  /** Any Intl.NumberFormat options — currency, percent, compact. */
  format?: Intl.NumberFormatOptions;
  prefix?: string;
  suffix?: string;
  className?: string;
};

/**
 * Each digit rolls on its own, in the direction the number moved.
 * Digits that didn't change don't move at all.
 */
export function NumberTicker({
  value,
  stagger = 40,
  bounce = 20,
  grouping = true,
  format,
  prefix = "",
  suffix = "",
  className = "",
}: NumberTickerProps) {
  // Which way the number last moved decides which way digits roll.
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState(1);
  if (value !== previous) {
    setDirection(value > previous ? 1 : -1);
    setPrevious(value);
  }

  const reduce = useReducedMotion();
  const text = prefix + new Intl.NumberFormat("en-US", { useGrouping: grouping, ...format }).format(value) + suffix;
  // Key characters from the right so the ones place keeps its identity.
  const chars = text.split("").map((c, i, all) => ({ c, pos: all.length - 1 - i }));
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.38, bounce: bounce / 100 };

  return (
    <span className={`inline-flex tabular-nums ${className}`} aria-label={text}>
      <AnimatePresence initial={false} mode="popLayout">
        {chars.map(({ c, pos }) => (
          <motion.span
            key={`col-${pos}`}
            className="relative inline-flex overflow-hidden"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={spring}
            aria-hidden
          >
            <AnimatePresence initial={false} mode="popLayout" custom={direction}>
              <motion.span
                key={c}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ y: `${d * 100}%`, opacity: 0 }),
                  center: { y: "0%", opacity: 1 },
                  exit: (d: number) => ({ y: `${d * -100}%`, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ ...spring, delay: (pos * stagger) / 1000 }}
                className="inline-block"
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}
