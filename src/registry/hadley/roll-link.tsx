"use client";

import { motion } from "motion/react";
import { useState } from "react";

type RollLinkProps = {
  children: string;
  href: string;
  /** Delay between letters, in ms. */
  stagger?: number;
  /** Seconds per letter roll. */
  duration?: number;
  className?: string;
};

/**
 * Each letter rolls up to reveal itself again, one after another — the link
 * reads the same before and after, it just shows you it's alive.
 */
export function RollLink({ children, href, stagger = 18, duration = 0.45, className = "" }: RollLinkProps) {
  const [hot, setHot] = useState(false);

  return (
    <a
      href={href}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
      className={`relative inline-flex overflow-hidden outline-none focus-visible:underline ${className}`}
    >
      <span className="sr-only">{children}</span>
      {[...children].map((c, i) => (
        <span key={i} aria-hidden className="relative inline-block overflow-hidden leading-[1.15]">
          <motion.span
            className="inline-block"
            initial={false}
            animate={{ y: hot ? "-100%" : "0%" }}
            transition={{ duration, ease: [0.16, 1, 0.3, 1], delay: (i * stagger) / 1000 }}
          >
            {c === " " ? " " : c}
          </motion.span>
          <motion.span
            className="absolute left-0 top-full inline-block"
            initial={false}
            animate={{ y: hot ? "-100%" : "0%" }}
            transition={{ duration, ease: [0.16, 1, 0.3, 1], delay: (i * stagger) / 1000 }}
          >
            {c === " " ? " " : c}
          </motion.span>
        </span>
      ))}
    </a>
  );
}
