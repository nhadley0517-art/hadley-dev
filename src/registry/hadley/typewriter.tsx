"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

type TypewriterProps = {
  /** Lines typed in turn. */
  lines: string[];
  /** Average ms per character. Real typing varies around it. */
  speed?: number;
  /** How long a finished line rests before deleting, in ms. */
  hold?: number;
  loop?: boolean;
  className?: string;
};

/**
 * Types like a person: uneven rhythm, a beat after punctuation, faster deleting.
 * The caret holds solid while typing and only blinks when it's waiting — like an editor.
 */
export function Typewriter({ lines, speed = 70, hold = 1600, loop = true, className = "" }: TypewriterProps) {
  const [line, setLine] = useState(0);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"typing" | "holding" | "deleting">("typing");
  const text = lines[line] ?? "";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCount(text.length);
      return;
    }
    let delay: number;
    let next: () => void;

    if (phase === "typing") {
      if (count >= text.length) {
        delay = 0;
        next = () => setPhase("holding");
      } else {
        const prev = text[count - 1] ?? "";
        // Jitter around the base speed; pause after punctuation and spaces.
        delay = speed * (0.55 + Math.random() * 0.9) + (/[.,!?]/.test(prev) ? speed * 4 : prev === " " ? speed * 0.6 : 0);
        next = () => setCount((c) => c + 1);
      }
    } else if (phase === "holding") {
      if (!loop && line === lines.length - 1) return;
      delay = hold;
      next = () => setPhase("deleting");
    } else {
      if (count === 0) {
        delay = speed * 3;
        next = () => {
          setLine((l) => (l + 1) % lines.length);
          setPhase("typing");
        };
      } else {
        delay = speed * 0.35;
        next = () => setCount((c) => c - 1);
      }
    }
    const id = setTimeout(next, delay);
    return () => clearTimeout(id);
  }, [phase, count, text, speed, hold, loop, line, lines.length]);

  return (
    <span className={`whitespace-pre-wrap ${className}`}>
      <span className="sr-only">{lines.join(". ")}</span>
      <span aria-hidden>
        {text.slice(0, count)}
        <motion.span
          className="ml-[1px] inline-block h-[1.05em] w-[2px] translate-y-[0.15em] rounded-full bg-current"
          animate={{ opacity: phase === "holding" ? [1, 1, 0, 0] : 1 }}
          transition={phase === "holding" ? { duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" } : { duration: 0 }}
        />
      </span>
    </span>
  );
}
