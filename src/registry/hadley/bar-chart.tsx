"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/45",
    bar: "#13181b",
    seg: "bg-[#13181b]/[0.05]",
    segOn: "bg-white text-[#13181b] shadow-[0_1px_2px_rgb(19_24_27/0.12)]",
    segOff: "text-[#13181b]/45 hover:text-[#13181b]",
    tip: "bg-[#13181b] text-white",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/45",
    bar: "#ffffff",
    seg: "bg-white/[0.08]",
    segOn: "bg-white/[0.16] text-white",
    segOff: "text-white/45 hover:text-white",
    tip: "bg-white text-[#13181b]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type Point = { label: string; value: number };

type BarChartProps = {
  title: string;
  /** One or more ranges of the same series. */
  series: Record<string, Point[]>;
  defaultRange?: string;
  format?: Intl.NumberFormatOptions;
  height?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * One series, read at a glance. Hover any column — the whole column is the target,
 * not just the bar — and the others step back while the headline shows its value.
 */
export function BarChart({
  title,
  series,
  defaultRange,
  format = { maximumFractionDigits: 0 },
  height = 150,
  tone = "light",
  stroke = false,
  radius = 22,
  className = "",
}: BarChartProps) {
  const t = tones[tone];
  const id = useId();
  const ranges = Object.keys(series);
  const [range, setRange] = useState(defaultRange ?? ranges[0]);
  const [hover, setHover] = useState<number | null>(null);
  const data = series[range];
  const max = Math.max(...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);
  const fmt = new Intl.NumberFormat("en-US", format);
  const head = hover === null ? { label: `Total, ${range.toLowerCase()}`, value: total } : data[hover];

  return (
    <figure style={{ borderRadius: radius }} className={`w-[440px] max-w-full p-5 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <figcaption className={t.muted}>{title}</figcaption>
          <div className="mt-2 text-[28px] leading-none tracking-[-0.03em] tabular-nums" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={`${range}-${hover}`} className="inline-block" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
                {fmt.format(head.value)}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className={`mt-1 text-[12px] ${t.muted}`}>{head.label}</div>
        </div>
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
              {r === range && <motion.span layoutId={`${id}-r`} className={`absolute inset-0 rounded-full ${t.segOn}`} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }} />}
              <span className="relative">{r}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-end gap-1.5" style={{ height }} onPointerLeave={() => setHover(null)} role="list">
        {data.map((d, i) => {
          const on = hover === i;
          return (
            <div
              key={i}
              role="listitem"
              aria-label={`${d.label}: ${fmt.format(d.value)}`}
              tabIndex={0}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="relative flex h-full flex-1 cursor-default flex-col justify-end outline-none"
            >
              <motion.div
                className="w-full rounded-t-[4px]"
                style={{ background: t.bar }}
                initial={{ height: 0 }}
                animate={{ height: `${(d.value / max) * 100}%`, opacity: hover === null || on ? 0.9 : 0.15 }}
                transition={{
                  height: { type: "spring", visualDuration: 0.5, bounce: 0.15, delay: i * 0.015 },
                  opacity: { duration: 0.2 },
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5">
        {data.map((d, i) => (
          <span key={i} className={`flex-1 text-center font-mono text-[10px] transition-colors ${hover === i ? "" : t.muted}`}>
            {d.label}
          </span>
        ))}
      </div>
    </figure>
  );
}
