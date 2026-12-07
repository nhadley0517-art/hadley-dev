"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type WordRotatorProps = {
  before?: string;
  words: string[];
  after?: string;
  /** How long each word stays, in ms. */
  interval?: number;
  /** How the incoming word arrives. */
  effect?: "slide" | "blur" | "flip";
  className?: string;
  /** Classes for the rotating word only. */
  wordClassName?: string;
};

const effects = {
  slide: {
    initial: { y: "80%", opacity: 0 },
    animate: { y: "0%", opacity: 1 },
    exit: { y: "-80%", opacity: 0 },
  },
  blur: {
    initial: { opacity: 0, filter: "blur(8px)", scale: 0.96 },
    animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
    exit: { opacity: 0, filter: "blur(8px)", scale: 1.04 },
  },
  flip: {
    initial: { rotateX: -90, opacity: 0 },
    animate: { rotateX: 0, opacity: 1 },
    exit: { rotateX: 90, opacity: 0 },
  },
};

/**
 * One word in a sentence keeps changing its mind. The sentence eases to each
 * word's width, so the text around it slides instead of jumping.
 */
export function WordRotator({
  before = "",
  words,
  after = "",
  interval = 2200,
  effect = "slide",
  className = "",
  wordClassName = "",
}: WordRotatorProps) {
  const [i, setI] = useState(0);
  const [widths, setWidths] = useState<number[]>([]);
  const sizer = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const measure = () => setWidths([...(sizer.current?.children ?? [])].map((c) => (c as HTMLElement).offsetWidth));
    measure();
    document.fonts?.ready.then(measure);
  }, [words]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  const e = effects[effect];

  return (
    <span className={className}>
      {before}
      {before && " "}
      <motion.span
        className="relative inline-flex overflow-hidden align-bottom [perspective:600px]"
        initial={false}
        animate={{ width: widths[i] || "auto" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={words[i]}
            className={`inline-block whitespace-nowrap ${wordClassName}`}
            initial={e.initial}
            animate={e.animate}
            exit={e.exit}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {words[i]}
          </motion.span>
        </AnimatePresence>
        <span ref={sizer} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 flex">
          {words.map((w) => (
            <span key={w} className={`whitespace-nowrap ${wordClassName}`}>
              {w}
            </span>
          ))}
        </span>
      </motion.span>
      {after && " "}
      {after}
      <span className="sr-only">{`${before} ${words.join(", ")} ${after}`}</span>
    </span>
  );
}
