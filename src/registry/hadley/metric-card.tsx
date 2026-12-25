"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId, useState } from "react";

const ease = [0.23, 1, 0.32, 1] as const;
/** The chart's own units; it stretches to the card's width. */
const W = 300;
const H = 56;

export type MetricPoint = { label: string; value: number };

export type MetricCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: string;
  /** At least one, oldest first. The last point is the number shown; the change is measured from the first. */
  data: MetricPoint[];
  /** Turns a number into text: currency, percent, units. */
  format?: (n: number) => string;
  /** The line under the number: "vs last week". */
  caption?: string;
  /** Set when a drop is the good direction, like churn or load time. */
  lowerIsBetter?: boolean;
  /** How long the number and the line take to arrive, in ms. 0 snaps. */
  speed?: number;
};

/** One number, where it's been, and whether that's good. Point along the line to read any moment of it. */
export function MetricCard({ label, data, format = (n) => Math.round(n).toLocaleString("en-US"), caption, lowerIsBetter = false, speed = 900, className = "", ...props }: MetricCardProps) {
  const id = useId();
  const duration = useReducedMotion() ? 0 : speed / 1000;
  const [picked, setPicked] = useState<number | null>(null);
  const end = data.length - 1;
  const at = Math.min(picked ?? end, end);
  const point = data[at];

  // Counts to the latest value. Pointing at the line reads values directly, with no counting.
  const latest = data[end].value;
  const count = useMotionValue(0);
  const counted = useTransform(count, format);
  useEffect(() => {
    const run = animate(count, latest, { duration, ease });
    return () => run.stop();
  }, [count, latest, duration]);

  const values = data.map((d) => d.value);
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const x = (i: number) => (end ? (i / end) * W : W);
  const y = (v: number) => (range ? H - 4 - ((v - low) / range) * (H - 8) : H / 2);
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");

  const change = values[0] ? (latest - values[0]) / Math.abs(values[0]) : 0;
  const good = lowerIsBetter ? change <= 0 : change >= 0;

  function onKeyDown(e: React.KeyboardEvent) {
    const next = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: 0, End: end }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setPicked(Math.max(0, Math.min(end, next)));
  }

  return (
    <div className={`w-[340px] max-w-full rounded-[20px] bg-white p-5 text-[#13181b] dark:bg-[#1b2125] dark:text-white ${className}`} {...props}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12.5px] opacity-60">{label}</span>
        <span className={`rounded-full px-2 py-0.5 text-[12px] font-medium tabular-nums ${good ? "bg-current/[0.08]" : "bg-[var(--signal,#e4572e)]/10 text-[var(--signal,#e4572e)]"}`}>
          <span aria-hidden>{change < 0 ? "↓" : "↑"} </span>
          <span className="sr-only">{change < 0 ? "Down" : "Up"} </span>
          {Math.abs(change * 100).toFixed(1)}%
        </span>
      </div>
      <p className="mt-1 text-[32px] font-semibold tabular-nums leading-tight tracking-[-0.02em]">{picked === null ? <motion.span>{counted}</motion.span> : format(point.value)}</p>
      <p className="h-[18px] text-[12px] opacity-60">{picked === null ? caption : point.label}</p>

      {/* Runs to the card's edges, so the first and last points are easy to reach. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label} over time`}
        aria-valuemin={0}
        aria-valuemax={end}
        aria-valuenow={at}
        aria-valuetext={`${format(point.value)}, ${point.label}`}
        className="-mx-5 mt-2 touch-pan-y rounded-[10px] px-5 pb-1 pt-3 -outline-offset-4 focus-visible:outline-2 focus-visible:outline-current/40"
        onPointerMove={(e) => {
          const chart = e.currentTarget.firstElementChild!.getBoundingClientRect();
          const i = Math.round(((e.clientX - chart.left) / chart.width) * end);
          setPicked(Math.max(0, Math.min(end, i)));
        }}
        onPointerLeave={() => setPicked(null)}
        onBlur={() => setPicked(null)}
        onKeyDown={onKeyDown}
      >
        <div className="relative h-14">
          {/* Keyed by the line, so new data draws in again. */}
          <motion.svg
            key={line}
            aria-hidden
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="size-full overflow-visible"
            initial={{ clipPath: "inset(-4px 100% -4px -4px)" }}
            animate={{ clipPath: "inset(-4px -4% -4px -4px)" }}
            transition={{ duration, ease }}
          >
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity={0.1} />
              <stop offset="1" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
            <path d={`${line}V${H}H0Z`} fill={`url(#${id})`} />
            <path d={line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </motion.svg>
          {/* Outside the stretched SVG, so the dot stays round. */}
          {picked !== null && <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-current/20" style={{ left: `${(x(at) / W) * 100}%` }} />}
          <motion.span
            key={`${line} dot`}
            aria-hidden
            className="pointer-events-none absolute -ml-1 -mt-1 size-2 rounded-full bg-current ring-3 ring-white dark:ring-[#1b2125]"
            style={{ left: `${(x(at) / W) * 100}%`, top: `${(y(point.value) / H) * 100}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: duration * 0.6, duration: 0.2 }}
          />
        </div>
      </div>
    </div>
  );
}
