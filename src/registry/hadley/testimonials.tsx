"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const out = { duration: 0.6, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/45",
    face: "bg-[#13181b]/[0.06]",
    button: "text-[#13181b]/50 hover:bg-[#13181b]/[0.06] hover:text-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/45",
    face: "bg-white/[0.1]",
    button: "text-white/50 hover:bg-white/[0.1] hover:text-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type Quote = { quote: string; name: string; role: string };

type TestimonialsProps = {
  items: Quote[];
  /** Auto-advance in ms. Pauses on hover; stops once someone navigates. */
  interval?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * One voice at a time. Each quote arrives word by word, the attribution follows,
 * and the card holds its height to the longest quote so nothing below moves.
 */
export function Testimonials({
  items,
  interval = 6000,
  tone = "light",
  stroke = false,
  radius = 28,
  className = "",
}: TestimonialsProps) {
  const t = tones[tone];
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!auto || paused) return;
    const id = setTimeout(() => {
      setDir(1);
      setI((n) => (n + 1) % items.length);
    }, interval);
    return () => clearTimeout(id);
  }, [auto, paused, i, interval, items.length]);

  function go(d: 1 | -1) {
    setAuto(false);
    setDir(d);
    setI((n) => (n + d + items.length) % items.length);
  }

  const current = items[i];

  return (
    <figure
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      style={{ borderRadius: radius }}
      className={`w-[520px] max-w-full p-8 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}
    >
      {/* Every quote is laid out invisibly in one cell, so the card is always the tallest one's height. */}
      <div className="grid">
        {items.map((q) => (
          <blockquote key={q.name} aria-hidden className="invisible col-start-1 row-start-1 text-[21px] leading-[30px] tracking-[-0.015em]">
            “{q.quote}”
          </blockquote>
        ))}
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.blockquote
            key={i}
            custom={dir}
            className="col-start-1 row-start-1 text-[21px] leading-[30px] tracking-[-0.015em]"
            aria-live="polite"
            exit={{ opacity: 0, x: dir * -12, filter: "blur(4px)", transition: { duration: 0.25 } }}
          >
            {`“${current.quote}”`.split(" ").map((w, k) => (
              <motion.span
                key={k}
                className="inline-block"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ ...out, delay: k * 0.025 }}
              >
                {w}&nbsp;
              </motion.span>
            ))}
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <figcaption className="mt-8 flex items-center gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={i}
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: { ...out, delay: 0.25 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <span className={`grid size-9 place-items-center rounded-full text-[12px] ${t.face}`}>
              {current.name
                .split(" ")
                .map((p) => p[0])
                .join("")}
            </span>
            <span className="leading-tight">
              {current.name}
              <span className={`block text-[12px] ${t.muted}`}>{current.role}</span>
            </span>
          </motion.span>
        </AnimatePresence>

        <span className="ml-auto flex items-center gap-1">
          <span className={`mr-2 font-mono text-[11px] tabular-nums ${t.muted}`}>
            {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-label={d < 0 ? "Previous" : "Next"}
              onClick={() => go(d)}
              className={`grid size-8 place-items-center rounded-full outline-none transition-[background-color,color,transform] active:scale-90 focus-visible:shadow-[inset_0_0_0_1.5px_currentColor] ${t.button}`}
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={d < 0 ? "M9.5 4 5.5 8l4 4" : "M6.5 4l4 4-4 4"} />
              </svg>
            </button>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
