"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/";

type TextScrambleProps = {
  text: string;
  /** What starts the decode. */
  trigger?: "hover" | "mount";
  /** Milliseconds for the whole word to resolve. */
  duration?: number;
  /** Characters cycled through while decoding. */
  glyphs?: string;
  className?: string;
};

/**
 * Characters cycle through noise and lock in left to right, like a signal finding
 * its frequency. Spaces and punctuation never scramble, so the shape of the line holds.
 * Best set in a monospace face so nothing shifts while it decodes.
 */
export function TextScramble({
  text,
  trigger = "hover",
  duration = 700,
  glyphs = GLYPHS,
  className = "",
}: TextScrambleProps) {
  const [shown, setShown] = useState(text);
  const frame = useRef(0);

  function run() {
    cancelAnimationFrame(frame.current);
    // Under reduced motion the text is simply already there.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // Each character locks in at its own moment, staggered across the run.
      const locked = Math.floor(p * text.length * 1.1);
      setShown(
        [...text]
          .map((c, i) => (i < locked || !/[a-z0-9]/i.test(c) ? c : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join(""),
      );
      if (p < 1) frame.current = requestAnimationFrame(tick);
      else setShown(text);
    };
    frame.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    if (trigger === "mount") run();
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger, text]);

  return (
    <span
      aria-label={text}
      onPointerEnter={trigger === "hover" ? run : undefined}
      onFocus={trigger === "hover" ? run : undefined}
      className={`inline-block whitespace-pre ${className}`}
    >
      <span aria-hidden>{shown}</span>
    </span>
  );
}
