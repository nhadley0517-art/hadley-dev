"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

const roll = {
  from: (up: boolean) => ({ y: up ? "100%" : "-100%" }),
  rest: { y: 0 },
  to: (up: boolean) => ({ y: up ? "-100%" : "100%" }),
};

export type CountBadgeProps = {
  count: number;
  /** Past this it reads "99+". */
  max?: number;
  /** What it counts for, usually an icon button. The badge sits on its top-right corner. */
  children?: React.ReactNode;
  /** The count in words, for screen readers. */
  label?: (count: number) => string;
  /** "signal" when the count needs you, "quiet" when it's just a number. */
  kind?: "signal" | "quiet";
  /** How long a digit takes to roll, in ms. */
  speed?: number;
  className?: string;
};

/** A count on the corner of an icon. Only the digits that changed roll: up when it grows, down when it shrinks. */
export function CountBadge({ count, max = 99, children, label = (n) => `${n} new`, kind = "signal", speed = 260, className = "" }: CountBadgeProps) {
  const [last, setLast] = useState({ count, up: true });
  if (count !== last.count) setLast({ count, up: count > last.count });
  const { up } = last;
  const transition = { duration: useReducedMotion() ? 0 : speed / 1000, ease: [0.23, 1, 0.32, 1] as const };
  const digits = [...String(Math.min(count, max))];

  return (
    <span className={`relative inline-flex ${className}`}>
      {children}
      <span role="status" className="sr-only">
        {count > 0 && label(count)}
      </span>
      <AnimatePresence initial={false}>
        {count > 0 && (
          <motion.span
            aria-hidden
            className={`pointer-events-none flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-[5px] text-[11px] font-semibold leading-[13px] tabular-nums ${children ? "absolute -right-1.5 -top-1.5" : ""} ${kind === "quiet" ? "bg-[#13181b] text-white dark:bg-white dark:text-[#13181b]" : "bg-[var(--signal,#e4572e)] text-white"}`}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={transition}
          >
            <span className="flex h-[13px] overflow-hidden">
              {digits.map((digit, i) => (
                // Keyed by place from the right, so the ones stay the ones when a tens digit appears.
                <span key={digits.length - i} className="relative">
                  <AnimatePresence initial={false} mode="popLayout" custom={up}>
                    <motion.span key={digit} custom={up} variants={roll} initial="from" animate="rest" exit="to" transition={transition} className="block">
                      {digit}
                    </motion.span>
                  </AnimatePresence>
                </span>
              ))}
              {count > max && "+"}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
