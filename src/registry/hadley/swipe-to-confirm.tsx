"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";

const tones = {
  light: {
    track: "bg-white text-[#13181b]",
    fill: "bg-[#13181b]/[0.07]",
    knob: "bg-[#13181b] text-white",
    muted: "text-[#13181b]/50",
    done: "bg-[#13181b] text-white",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    track: "bg-[#13181b] text-white",
    fill: "bg-white/[0.1]",
    knob: "bg-white text-[#13181b]",
    muted: "text-white/50",
    done: "bg-white text-[#13181b]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type SwipeToConfirmProps = {
  label?: string;
  doneLabel?: string;
  /** Share of the track the knob must pass to confirm, 0.5–1. */
  threshold?: number;
  onConfirm?: () => void;
  /** Return to the start this many ms after confirming. */
  resetAfter?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  width?: number;
  className?: string;
};

const PAD = 4;
const KNOB = 48;

/**
 * Deliberate in a way a tap can't be: drag the knob the whole way. The label fades
 * as you commit, falling short springs back, and the knob is also a keyboard button.
 */
export function SwipeToConfirm({
  label = "Slide to send $1,240",
  doneLabel = "Sent",
  threshold = 0.9,
  onConfirm,
  resetAfter,
  tone = "light",
  stroke = false,
  width = 320,
  className = "",
}: SwipeToConfirmProps) {
  const t = tones[tone];
  const max = width - KNOB - PAD * 2;
  const x = useMotionValue(0);
  const progress = useTransform(x, [0, max], [0, 1]);
  const labelOpacity = useTransform(progress, [0, 0.6], [1, 0]);
  const fillWidth = useTransform(x, (v) => v + KNOB);
  const [done, setDone] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!done || resetAfter == null) return;
    const id = setTimeout(() => {
      setDone(false);
      animate(x, 0, { type: "spring", visualDuration: 0.5, bounce: 0.1 });
    }, resetAfter);
    return () => clearTimeout(id);
  }, [done, resetAfter, x]);

  function finish() {
    animate(x, max, { type: "spring", visualDuration: 0.25, bounce: 0 });
    setDone(true);
    navigator.vibrate?.(12);
    onConfirm?.();
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (x.get() / max >= threshold || info.velocity.x > 900) finish();
    else animate(x, 0, { type: "spring", visualDuration: 0.4, bounce: 0.35 });
  }

  return (
    <div
      ref={track}
      style={{ width }}
      className={`relative h-14 overflow-hidden rounded-full p-1 text-[13.5px] ${t.track} ${stroke ? t.stroke : ""} ${className}`}
    >
      <motion.span aria-hidden className={`absolute left-1 top-1 h-12 rounded-full ${t.fill}`} style={{ width: fillWidth }} />

      <motion.span aria-hidden className={`absolute inset-0 flex items-center justify-center pl-10 ${t.muted}`} style={{ opacity: labelOpacity }}>
        {label}
      </motion.span>

      <AnimatePresence>
        {done && (
          <motion.span
            className={`absolute inset-1 flex items-center justify-center gap-2 rounded-full ${t.done}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, delay: 0.1 }}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
              <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.2 }} />
            </svg>
            {doneLabel}
          </motion.span>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={`${label}. Press Enter to confirm.`}
        drag={done ? false : "x"}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0.04}
        dragMomentum={false}
        onDragEnd={onDragEnd}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !done) {
            e.preventDefault();
            finish();
          }
        }}
        style={{ x }}
        whileTap={{ scale: 0.95 }}
        className={`relative z-10 grid size-12 cursor-grab touch-none place-items-center rounded-full outline-none active:cursor-grabbing focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] ${t.knob}`}
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
        </svg>
      </motion.button>
    </div>
  );
}
