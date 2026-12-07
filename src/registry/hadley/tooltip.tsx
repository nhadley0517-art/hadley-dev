"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

// Shared across every tooltip on the page: once one has shown, neighbours open
// instantly for a short while — moving along a toolbar never waits twice.
const warm = { until: 0 };

const tones = {
  light: { tip: "bg-[#13181b] text-white", kbd: "bg-white/15 text-white/70" },
  dark: { tip: "bg-white text-[#13181b]", kbd: "bg-[#13181b]/10 text-[#13181b]/60" },
};

type TooltipProps = {
  content: string;
  /** Keyboard shortcut shown beside the label. */
  shortcut?: string;
  side?: "top" | "bottom";
  /** Wait before the first tooltip opens, in ms. */
  delay?: number;
  tone?: "light" | "dark";
  /** The trigger — a single focusable element. */
  children: React.ReactNode;
};

/**
 * Waits before the first one, then gets out of the way: neighbours open instantly,
 * so scanning a toolbar is fluid. Keyboard focus opens it too, and Escape closes it.
 */
export function Tooltip({ content, shortcut, side = "top", delay = 500, tone = "light", children }: TooltipProps) {
  const t = tones[tone];
  const id = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wrap = useRef<HTMLSpanElement>(null);

  function show() {
    clearTimeout(timer.current);
    if (Date.now() < warm.until) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), delay);
  }

  function hide() {
    clearTimeout(timer.current);
    if (open) warm.until = Date.now() + 400;
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Point the trigger at the tooltip while it is showing.
  useEffect(() => {
    const trigger = wrap.current?.firstElementChild;
    if (!trigger) return;
    if (open) trigger.setAttribute("aria-describedby", id);
    else trigger.removeAttribute("aria-describedby");
  }, [open, id]);

  const dy = side === "top" ? 4 : -4;

  return (
    <span
      ref={wrap}
      className="relative inline-flex"
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
      onPointerDown={hide}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            className={`pointer-events-none absolute left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-3 text-[12px] ${shortcut ? "pr-1.5" : "pr-3"} ${side === "top" ? "bottom-full mb-2" : "top-full mt-2"} ${t.tip}`}
            initial={{ opacity: 0, y: dy, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
          >
            {content}
            {shortcut && <kbd className={`rounded-full px-1.5 py-0.5 font-mono text-[10.5px] ${t.kbd}`}>{shortcut}</kbd>}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
