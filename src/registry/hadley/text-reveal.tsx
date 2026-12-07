"use client";

import { motion, useReducedMotion } from "motion/react";

type TextRevealProps = {
  text: string;
  /** Reveal word by word, or letter by letter. */
  by?: "word" | "letter";
  /** Delay between units, in ms. */
  stagger?: number;
  blur?: boolean;
  /** Play when scrolled into view (once), or immediately. */
  trigger?: "view" | "mount";
  as?: "p" | "h1" | "h2" | "h3" | "span";
  className?: string;
};

/**
 * Words arrive one after another, like they're being said. Letters never split
 * a word across lines, and the full sentence is readable to assistive tech
 * from the first frame.
 */
export function TextReveal({
  text,
  by = "word",
  stagger = 60,
  blur = true,
  trigger = "view",
  as = "p",
  className = "",
}: TextRevealProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(" ");
  let unit = 0;

  const hidden = { opacity: 0, y: "0.35em", filter: blur ? "blur(6px)" : "blur(0px)" };
  const shown = { opacity: 1, y: "0em", filter: "blur(0px)" };
  const play = trigger === "view" ? { whileInView: "shown", viewport: { once: true, amount: 0.6 } } : { animate: "shown" };

  return (
    <Tag aria-label={text} initial={reduce ? false : "hidden"} {...play} className={className}>
      {words.map((word, w) => (
        <span key={w} aria-hidden className="inline-block whitespace-nowrap">
          {(by === "letter" ? [...word] : [word]).map((piece, i) => {
            const delay = (unit++ * stagger) / 1000;
            return (
              <motion.span
                key={i}
                className="inline-block"
                variants={{ hidden, shown: { ...shown, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay } } }}
              >
                {piece}
              </motion.span>
            );
          })}
          {w < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
