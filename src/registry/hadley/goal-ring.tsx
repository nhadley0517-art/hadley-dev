"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const tones = {
  light: { ink: "#13181b", track: "rgb(19 24 27 / 0.07)", muted: "text-[#13181b]/45", text: "text-[#13181b]" },
  dark: { ink: "#ffffff", track: "rgb(255 255 255 / 0.1)", muted: "text-white/45", text: "text-white" },
};

type GoalRingProps = {
  value: number;
  goal: number;
  label?: string;
  size?: number;
  thickness?: number;
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Progress toward a goal, closing a circle. At 100% the ring completes with a small
 * pulse and a check; past it, the ring keeps going on a second lap so overachieving
 * is visible, not clipped.
 */
export function GoalRing({ value, goal, label = "steps", size = 168, thickness = 14, tone = "light", className = "" }: GoalRingProps) {
  const t = tones[tone];
  const r = (size - thickness) / 2;
  const p = value / goal;
  const lap1 = Math.min(p, 1);
  const lap2 = Math.max(0, Math.min(p - 1, 1));
  const done = p >= 1;
  const [pulse, setPulse] = useState(0);
  const [wasDone, setWasDone] = useState(done);
  if (done !== wasDone) {
    setWasDone(done);
    if (done) setPulse((n) => n + 1);
  }

  return (
    <div className={`relative grid place-items-center ${t.text} ${className}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={value}
        aria-label={`${value.toLocaleString("en-US")} of ${goal.toLocaleString("en-US")} ${label}`}
      >
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.track} strokeWidth={thickness} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={t.ink}
          strokeOpacity={lap2 > 0 ? 0.35 : 1}
          strokeWidth={thickness}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: lap1 }}
          transition={{ type: "spring", visualDuration: 0.8, bounce: 0.1 }}
        />
        {/* Second lap, darker, so going past the goal is something you can see. */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={t.ink}
          strokeWidth={thickness}
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: lap2, opacity: lap2 > 0 ? 1 : 0 }}
          transition={{ type: "spring", visualDuration: 0.8, bounce: 0.1 }}
        />
      </svg>

      <AnimatePresence>
        {pulse > 0 && done && (
          <motion.span
            key={pulse}
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ boxShadow: `inset 0 0 0 ${thickness}px ${t.ink}` }}
            initial={{ scale: 1, opacity: 0.35 }}
            animate={{ scale: 1.15, opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </AnimatePresence>

      <div className="absolute flex flex-col items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={done ? "done" : "go"} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4 }} className="mb-1 h-4">
            {done ? (
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
              </svg>
            ) : (
              <span className={`font-mono text-[10.5px] ${t.muted}`}>{Math.round(p * 100)}%</span>
            )}
          </motion.span>
        </AnimatePresence>
        <span className="text-[30px] leading-none tracking-[-0.03em] tabular-nums">{value.toLocaleString("en-US")}</span>
        <span className={`mt-1 text-[12px] ${t.muted}`}>
          of {goal.toLocaleString("en-US")} {label}
        </span>
      </div>
    </div>
  );
}
