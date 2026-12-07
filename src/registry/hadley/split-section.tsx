"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";

const out = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    section: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    off: "text-[#13181b]/35 hover:text-[#13181b]/60",
    track: "bg-[#13181b]/[0.08]",
    fill: "bg-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    section: "bg-[#13181b] text-white",
    muted: "text-white/50",
    off: "text-white/35 hover:text-white/60",
    track: "bg-white/[0.12]",
    fill: "bg-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type Item = { title: string; body: string; image: string; alt?: string };

type SplitSectionProps = {
  eyebrow?: string;
  title: string;
  items: Item[];
  /** Auto-advance interval in ms. Stops for good once someone chooses. */
  interval?: number;
  /** Put the picture on the left. */
  reverse?: boolean;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * Half words, half picture. Pick a line and the picture follows; left alone,
 * it walks through them itself — until you take over.
 */
export function SplitSection({
  eyebrow,
  title,
  items,
  interval = 4000,
  reverse = false,
  tone = "light",
  stroke = false,
  radius = 28,
  className = "",
}: SplitSectionProps) {
  const t = tones[tone];
  const id = useId();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => setActive((a) => (a + 1) % items.length), interval);
    return () => clearTimeout(timer);
  }, [auto, active, interval, items.length]);

  return (
    <section
      style={{ borderRadius: radius }}
      className={`grid w-[680px] max-w-full grid-cols-2 gap-8 p-3 text-[13px] ${t.section} ${stroke ? t.stroke : ""} ${className}`}
    >
      <div className={`flex flex-col justify-center py-6 pl-5 ${reverse ? "order-2" : ""}`}>
        {eyebrow && <p className={`font-mono text-[11px] ${t.muted}`}>{eyebrow}</p>}
        <h2 className="mt-2 text-[22px] leading-7 tracking-[-0.02em]">{title}</h2>

        <div role="tablist" aria-orientation="vertical" className="mt-7 flex flex-col gap-4">
          {items.map((item, i) => {
            const on = i === active;
            return (
              <button
                key={item.title}
                type="button"
                role="tab"
                id={`${id}-t${i}`}
                aria-selected={on}
                aria-controls={`${id}-panel`}
                onClick={() => {
                  setActive(i);
                  setAuto(false);
                }}
                className={`relative pl-4 text-left outline-none transition-colors duration-300 focus-visible:underline ${on ? "" : t.off}`}
              >
                {/* The progress bar is the only line, and it means time. */}
                <span className={`absolute inset-y-0.5 left-0 w-0.5 overflow-hidden rounded-full ${t.track}`} aria-hidden>
                  {on && (
                    <motion.span
                      key={`${i}-${auto}`}
                      className={`absolute inset-x-0 top-0 rounded-full ${t.fill}`}
                      initial={{ height: auto ? "0%" : "100%" }}
                      animate={{ height: "100%" }}
                      transition={auto ? { duration: interval / 1000, ease: "linear" } : { duration: 0 }}
                    />
                  )}
                </span>
                <span className="block">{item.title}</span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span
                      className={`block overflow-hidden ${t.muted}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={out}
                    >
                      <span className="block pt-1 leading-5">{item.body}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-t${active}`}
        style={{ borderRadius: Math.max(radius - 12, 4) }}
        className="relative aspect-square overflow-hidden bg-[#13181b]/[0.06]"
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={items[active].image}
            src={items[active].image}
            alt={items[active].alt ?? ""}
            draggable={false}
            className="absolute inset-0 size-full object-cover"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={out}
          />
        </AnimatePresence>
      </div>
    </section>
  );
}
