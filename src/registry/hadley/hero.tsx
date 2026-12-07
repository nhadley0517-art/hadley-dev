"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const out = { duration: 0.7, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    section: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    chip: "bg-[#13181b]/[0.05] hover:bg-[#13181b]/[0.08]",
    chipTag: "bg-[#13181b] text-white",
    primary: "bg-[#13181b] text-white hover:bg-[#2a2f32]",
    secondary: "bg-[#13181b]/[0.05] hover:bg-[#13181b]/[0.08]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    section: "bg-[#13181b] text-white",
    muted: "text-white/50",
    chip: "bg-white/[0.08] hover:bg-white/[0.12]",
    chipTag: "bg-white text-[#13181b]",
    primary: "bg-white text-[#13181b] hover:bg-white/90",
    secondary: "bg-white/[0.08] hover:bg-white/[0.12]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type HeroProps = {
  /** Small announcement above the headline. */
  announcement?: { tag: string; text: string; href?: string };
  /** Headline before the rotating word. */
  lead: string;
  /** Words that take turns at the end of the headline. */
  words: string[];
  description: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** How long each word stays, in ms. */
  interval?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * Arrives in order — announcement, headline, words, actions — then the last
 * word keeps changing its mind, easing the line to each new width.
 */
export function Hero({
  announcement,
  lead,
  words,
  description,
  primary,
  secondary,
  interval = 2400,
  tone = "light",
  stroke = false,
  radius = 32,
  className = "",
}: HeroProps) {
  const t = tones[tone];
  const reduce = useReducedMotion();
  const rise = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { ...out, delay: 0.08 + i * 0.08 },
  });

  return (
    <section
      style={{ borderRadius: radius }}
      className={`flex w-[680px] max-w-full flex-col items-center px-10 py-16 text-center ${t.section} ${stroke ? t.stroke : ""} ${className}`}
    >
      {announcement && (
        <motion.a
          {...rise(0)}
          href={announcement.href ?? "#"}
          className={`group mb-7 inline-flex h-8 items-center gap-2.5 rounded-full pl-1 pr-3 text-[12.5px] transition-colors ${t.chip}`}
        >
          <span className={`rounded-full px-2.5 py-1 text-[11px] leading-none ${t.chipTag}`}>{announcement.tag}</span>
          {announcement.text}
          <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 3.5 10.5 8 6 12.5" />
          </svg>
        </motion.a>
      )}

      <motion.h1 {...rise(1)} className="text-[48px] font-medium leading-[1.04] tracking-[-0.04em]">
        {lead}
        <br />
        <Rotator words={words} interval={interval} />
      </motion.h1>

      <motion.p {...rise(2)} className={`mt-5 max-w-[420px] text-[15px] leading-6 ${t.muted}`}>
        {description}
      </motion.p>

      {(primary || secondary) && (
        <motion.div {...rise(3)} className="mt-8 flex gap-2">
          {primary && (
            <a href={primary.href} className={`group flex h-11 items-center gap-2 rounded-full pl-5 pr-4 text-[13.5px] transition-colors ${t.primary}`}>
              {primary.label}
              <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
              </svg>
            </a>
          )}
          {secondary && (
            <a href={secondary.href} className={`flex h-11 items-center rounded-full px-5 text-[13.5px] transition-colors ${t.secondary}`}>
              {secondary.label}
            </a>
          )}
        </motion.div>
      )}
    </section>
  );
}

function Rotator({ words, interval }: { words: string[]; interval: number }) {
  const [i, setI] = useState(0);
  const [widths, setWidths] = useState<number[]>([]);
  const sizer = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const measure = () => setWidths([...(sizer.current?.children ?? [])].map((c) => (c as HTMLElement).offsetWidth));
    measure();
    document.fonts?.ready.then(measure);
  }, [words]);

  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <motion.span
      className="relative inline-flex justify-center overflow-hidden pb-[0.08em] align-bottom"
      initial={false}
      animate={{ width: widths[i] || "auto" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      aria-live="polite"
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={words[i]}
          className="whitespace-nowrap"
          initial={{ y: "70%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-70%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
      <span ref={sizer} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 flex">
        {words.map((w) => (
          <span key={w} className="whitespace-nowrap">
            {w}
          </span>
        ))}
      </span>
    </motion.span>
  );
}
