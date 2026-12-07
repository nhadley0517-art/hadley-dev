"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState } from "react";

const out = { duration: 0.42, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    item: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/55",
    hover: "hover:bg-[#fafafa]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
    focus: "focus-visible:shadow-[inset_0_0_0_1.5px_rgb(19_24_27/0.35)]",
  },
  dark: {
    item: "bg-[#13181b] text-white",
    muted: "text-white/55",
    hover: "hover:bg-[#1a1f22]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
    focus: "focus-visible:shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.4)]",
  },
};

type AccordionProps = {
  items: { question: string; answer: React.ReactNode }[];
  /** Allow more than one open at a time. */
  multiple?: boolean;
  defaultOpen?: number[];
  tone?: "light" | "dark";
  stroke?: boolean;
  /** Corner radius of each drawer, in px. */
  radius?: number;
  className?: string;
};

/**
 * Each question is its own drawer — no divider lines. The answer's height eases
 * to its real size, and the plus turns into a minus instead of swapping icons.
 */
export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  tone = "light",
  stroke = false,
  radius = 16,
  className = "",
}: AccordionProps) {
  const t = tones[tone];
  const id = useId();
  const [open, setOpen] = useState<number[]>(defaultOpen);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function toggle(i: number) {
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : multiple ? [...o, i] : [i]));
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const n = items.length;
    const next =
      e.key === "ArrowDown" ? (i + 1) % n
      : e.key === "ArrowUp" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    buttons.current[next]?.focus();
  }

  return (
    <div className={`flex w-[380px] max-w-full flex-col gap-1.5 text-[13.5px] ${className}`}>
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div
            key={item.question}
            style={{ borderRadius: radius }}
            className={`overflow-hidden ${t.item} ${stroke ? t.stroke : ""}`}
          >
            <h3>
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => toggle(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                style={{ borderRadius: radius }}
                className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left outline-none transition-colors duration-150 ${t.hover} ${t.focus}`}
              >
                {item.question}
                <PlusMinus open={isOpen} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${id}-a${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0, transition: { ...out, duration: 0.32 } }}
                  transition={out}
                  className="overflow-hidden"
                >
                  <motion.div
                    initial={{ opacity: 0, y: -4, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ ...out, delay: 0.06 }}
                    className={`px-5 pb-5 text-[13px] leading-5 ${t.muted}`}
                  >
                    {item.answer}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function PlusMinus({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
      <path d="M3 8h10" />
      {/* The vertical bar rotates flat, so plus becomes minus. */}
      <motion.path
        d="M8 3v10"
        style={{ transformOrigin: "8px 8px" }}
        initial={false}
        animate={{ rotate: open ? 90 : 0 }}
        transition={out}
      />
    </svg>
  );
}
