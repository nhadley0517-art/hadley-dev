"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const signal = "var(--signal, #e4572e)";
// Grayscale steps for segments, darkest first. Identity is never shade alone — every
// segment is named in the legend beside its value.
const shades = ["#13181b", "#6d7174", "#b3b5b8"];

const tones = {
  light: { card: "bg-white text-[#13181b]", muted: "text-[#13181b]/50", track: "bg-[#13181b]/[0.06]", stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]" },
  dark: { card: "bg-[#13181b] text-white", muted: "text-white/50", track: "bg-white/[0.08]", stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]" },
};

type UsageMeterProps = {
  label: string;
  /** Capacity, in the same unit as segment values. */
  capacity: number;
  segments: { label: string; value: number }[];
  unit?: string;
  /** Share of capacity where it starts warning, 0–1. */
  warnAt?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * Where the space went, in one bar. Hover a segment or its name and the rest step
 * back. Near the limit it says so in words, with the one color that means "needs you".
 */
export function UsageMeter({
  label,
  capacity,
  segments,
  unit = "GB",
  warnAt = 0.9,
  tone = "light",
  stroke = false,
  radius = 22,
  className = "",
}: UsageMeterProps) {
  const t = tones[tone];
  const [focus, setFocus] = useState<number | null>(null);
  const used = segments.reduce((s, x) => s + x.value, 0);
  const share = used / capacity;
  const warn = share >= warnAt;
  const fmt = (n: number) => `${n.toFixed(1)} ${unit}`;

  return (
    <div style={{ borderRadius: radius }} className={`w-[380px] max-w-full p-5 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}>
      <div className="flex items-baseline justify-between">
        <span className={t.muted}>{label}</span>
        <AnimatePresence mode="popLayout" initial={false}>
          {warn ? (
            <motion.span key="warn" role="status" className="flex items-center gap-1.5 text-[12px]" style={{ color: signal }} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M8 2.5 14 13H2zM8 6.5V9.5M8 11.5v.01" />
              </svg>
              Almost full
            </motion.span>
          ) : (
            <motion.span key="ok" className={`text-[12px] ${t.muted}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {Math.round((1 - share) * 100)}% free
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2 text-[26px] leading-none tracking-[-0.03em] tabular-nums">
        {used.toFixed(1)} <span className={`text-[15px] ${t.muted}`}>of {capacity} {unit}</span>
      </div>

      <div
        className={`mt-5 flex h-3 gap-[2px] overflow-hidden rounded-full ${t.track}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={used}
        aria-label={`${label}: ${fmt(used)} of ${capacity} ${unit}`}
        onPointerLeave={() => setFocus(null)}
      >
        {segments.map((s, i) => (
          <motion.span
            key={s.label}
            onPointerEnter={() => setFocus(i)}
            className="h-full first:rounded-l-full"
            style={{ background: warn && i === 0 ? signal : shades[i % shades.length] }}
            initial={{ width: 0 }}
            animate={{ width: `${(s.value / capacity) * 100}%`, opacity: focus === null || focus === i ? 1 : 0.3 }}
            transition={{ width: { type: "spring", visualDuration: 0.6, bounce: 0.1, delay: i * 0.05 }, opacity: { duration: 0.2 } }}
          />
        ))}
      </div>

      <ul className="mt-4 grid grid-cols-3 gap-2" onPointerLeave={() => setFocus(null)}>
        {segments.map((s, i) => (
          <li
            key={s.label}
            onPointerEnter={() => setFocus(i)}
            className="cursor-default transition-opacity duration-200"
            style={{ opacity: focus === null || focus === i ? 1 : 0.4 }}
          >
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: warn && i === 0 ? signal : shades[i % shades.length] }} />
              {s.label}
            </span>
            <span className={`block pl-3.5 font-mono text-[11px] tabular-nums ${t.muted}`}>{fmt(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
