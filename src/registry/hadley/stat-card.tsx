"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useMemo, useState } from "react";

const out = { duration: 0.6, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;
const W = 280;
const H = 72;
const POINTS = 24;

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    chip: "bg-[#13181b]/[0.05] text-[#13181b]/70",
    seg: "bg-[#13181b]/[0.05]",
    segOn: "bg-white text-[#13181b] shadow-[0_1px_2px_rgb(19_24_27/0.12)]",
    segOff: "text-[#13181b]/45 hover:text-[#13181b]",
    ink: "#13181b",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/50",
    chip: "bg-white/[0.08] text-white/75",
    seg: "bg-white/[0.08]",
    segOn: "bg-white/[0.16] text-white",
    segOff: "text-white/45 hover:text-white",
    ink: "#ffffff",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type StatCardProps = {
  label: string;
  /** Values per range, oldest first. Any length; they're resampled so lines can morph. */
  series: Record<string, number[]>;
  defaultRange?: string;
  format?: Intl.NumberFormatOptions;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * A number, its direction, and the shape of how it got there.
 * Switching range morphs the line; hovering it scrubs the headline.
 */
export function StatCard({
  label,
  series,
  defaultRange,
  format = { maximumFractionDigits: 0 },
  tone = "light",
  stroke = false,
  radius = 20,
  className = "",
}: StatCardProps) {
  const t = tones[tone];
  const id = useId();
  const ranges = Object.keys(series);
  const [range, setRange] = useState(defaultRange ?? ranges[0]);
  const [scrub, setScrub] = useState<number | null>(null);

  const values = useMemo(() => resample(series[range], POINTS), [series, range]);
  const { line, area, points } = useMemo(() => shape(values), [values]);
  const i = scrub ?? values.length - 1;
  const value = values[i];
  const change = (values[values.length - 1] - values[0]) / values[0];
  const fmt = new Intl.NumberFormat("en-US", format);

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setScrub(Math.round((x / W) * (POINTS - 1)));
  }

  return (
    <div style={{ borderRadius: radius }} className={`w-[320px] max-w-full p-5 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}>
      <div className="flex items-center justify-between">
        <span className={t.muted}>{label}</span>
        <div className={`flex rounded-full p-0.5 ${t.seg}`} role="radiogroup" aria-label="Range">
          {ranges.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={r === range}
              onClick={() => setRange(r)}
              className={`relative h-6 rounded-full px-2.5 font-mono text-[11px] outline-none transition-colors ${r === range ? "" : t.segOff}`}
            >
              {r === range && (
                <motion.span
                  layoutId={`${id}-range`}
                  className={`absolute inset-0 rounded-full ${t.segOn}`}
                  transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }}
                />
              )}
              <span className="relative">{r}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-2.5">
        <Figure text={fmt.format(value)} className="text-[32px] leading-none tracking-[-0.03em]" />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={scrub == null ? `${range}-delta` : "scrub"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={ui}
            className={`inline-flex h-6 items-center gap-1 rounded-full px-2 font-mono text-[11px] tabular-nums ${t.chip}`}
          >
            {scrub == null ? (
              <>
                <svg viewBox="0 0 16 16" className="size-2.5" fill="currentColor" aria-hidden style={{ rotate: change < 0 ? "180deg" : "0deg" }}>
                  <path d="M8 3 13 11H3z" />
                </svg>
                {Math.abs(change * 100).toFixed(1)}%
              </>
            ) : (
              `${POINTS - 1 - i === 0 ? "Latest" : `${POINTS - 1 - i} ago`}`
            )}
          </motion.span>
        </AnimatePresence>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-5 block h-[72px] w-full cursor-crosshair touch-none overflow-visible"
        onPointerMove={onMove}
        onPointerLeave={() => setScrub(null)}
        role="img"
        aria-label={`${label}, ${range}: from ${fmt.format(values[0])} to ${fmt.format(values[values.length - 1])}`}
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={t.ink} stopOpacity={0.1} />
            <stop offset="1" stopColor={t.ink} stopOpacity={0} />
          </linearGradient>
        </defs>
        <motion.path initial={false} animate={{ d: area }} transition={out} fill={`url(#${id}-fill)`} />
        <motion.path
          initial={{ pathLength: 0, d: line }}
          animate={{ pathLength: 1, d: line }}
          transition={{ d: out, pathLength: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }}
          fill="none"
          stroke={t.ink}
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <motion.circle
          r={4}
          fill={t.ink}
          initial={false}
          animate={{ cx: points[i][0], cy: points[i][1], opacity: scrub == null ? 0 : 1 }}
          transition={{ type: "spring", visualDuration: 0.18, bounce: 0 }}
        />
      </svg>
    </div>
  );
}

/** Each character rolls when it changes; unchanged ones stay still. */
function Figure({ text, className }: { text: string; className: string }) {
  const chars = text.split("").map((c, i, all) => ({ c, pos: all.length - 1 - i }));
  return (
    <span className={`inline-flex tabular-nums ${className}`} aria-live="polite" aria-label={text}>
      {chars.map(({ c, pos }) => (
        <span key={pos} className="relative inline-flex overflow-hidden" aria-hidden>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={c}
              initial={{ y: "60%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1], delay: pos * 0.02 }}
            >
              {c}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

function resample(v: number[], n: number) {
  return Array.from({ length: n }, (_, i) => {
    const x = (i / (n - 1)) * (v.length - 1);
    const a = Math.floor(x);
    const b = Math.min(v.length - 1, a + 1);
    return v[a] + (v[b] - v[a]) * (x - a);
  });
}

/** A smooth line through the points (Catmull-Rom as cubic Béziers), plus its filled area. */
function shape(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = 6;
  const points = values.map((v, i) => [
    (i / (values.length - 1)) * W,
    pad + (1 - (v - min) / (max - min || 1)) * (H - pad * 2),
  ]);
  let line = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    line += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return { line, area: `${line} L${W},${H} L0,${H} Z`, points };
}
