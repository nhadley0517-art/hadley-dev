"use client";

import { useState } from "react";
import { btn, Segmented } from "@/components/ui";

/* ---------- Motion curves ---------- */

const curves = [
  { name: "ui", css: "cubic-bezier(0.2, 0, 0, 1)", dur: 220, use: "Hover, color, fills. Source: recent.design" },
  { name: "out", css: "cubic-bezier(0.16, 1, 0.3, 1)", dur: 380, use: "Anything that moves or changes shape. Source: your site" },
  { name: "press", css: "cubic-bezier(0.34, 1.45, 0.5, 1)", dur: 260, use: "Physical only: press, hold, drag. Source: your site" },
  { name: "css ease", css: "ease", dur: 380, use: "Reference only. What we're avoiding" },
];

export function MotionCurves() {
  const [on, setOn] = useState(false);
  return (
    <div>
      <div className="flex flex-col divide-y divide-hairline">
        {curves.map((c) => (
          <div key={c.name} className="grid grid-cols-[88px_1fr] items-center gap-6 py-4 sm:grid-cols-[88px_1fr_260px]">
            <div>
              <div className="text-ink">{c.name}</div>
              <div className="font-mono text-[11px] text-ink-3">{c.dur}ms</div>
            </div>
            <div className="relative h-6 rounded-full bg-fill">
              {/* The wrapper is exactly the travel distance, so 100% lands the dot at the end. */}
              <span
                className="absolute inset-y-1 left-1 right-5"
                style={{
                  transform: on ? "translateX(100%)" : "translateX(0)",
                  transition: `transform ${c.dur}ms ${c.css}`,
                }}
              >
                <span className="absolute left-0 top-0 size-4 rounded-full bg-ink" />
              </span>
            </div>
            <div className="hidden text-ink-3 sm:block">{c.use}</div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setOn((v) => !v)} className={btn.secondary + " mt-4"}>
        {on ? "Reset" : "Play"}
      </button>
    </div>
  );
}

/* ---------- Primitives ---------- */

export function Buttons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={btn.primary}>Primary</button>
      <button type="button" className={btn.secondary}>Secondary</button>
      <button type="button" className={btn.ghost}>Ghost</button>
      <button type="button" className={btn.signal}>Delete</button>
      <button type="button" className={btn.secondary} disabled style={{ opacity: 0.4 }}>
        Disabled
      </button>
    </div>
  );
}

export function Switch() {
  const [on, setOn] = useState(true);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className={`relative h-[18px] w-8 rounded-full transition-colors duration-[220ms] ease-ui focus-visible:shadow-focus ${
        on ? "bg-ink" : "bg-fill-2"
      }`}
    >
      <span
        className="absolute left-0.5 top-0.5 size-3.5 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-[260ms] ease-press"
        style={{ transform: on ? "translateX(14px)" : "translateX(0)" }}
      />
    </button>
  );
}

export function SegmentedDemo() {
  const [v, setV] = useState("week");
  return (
    <Segmented
      id="demo"
      value={v}
      onChange={setV}
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  );
}

/* ---------- Signature patterns ---------- */

const rows = [
  ["01", "Character Limit", "Precision"],
  ["02", "Search Bar", "Precision"],
  ["03", "Profile Card", "Presence"],
  ["04", "Side Nav", "Navigation"],
  ["05", "Segmented Control", "Precision"],
];

/** Hover one row and the rest step back. Lifted from your project list. */
export function DimList() {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div onPointerLeave={() => setHover(null)}>
      {rows.map(([n, name, cat], i) => (
        <a
          key={n}
          href="#"
          onClick={(e) => e.preventDefault()}
          onPointerEnter={() => setHover(i)}
          className="grid grid-cols-[40px_1fr_auto] items-baseline border-b border-hairline py-3.5 transition-opacity duration-[220ms] ease-ui last:border-b-0"
          style={{ opacity: hover === null || hover === i ? 1 : 0.35 }}
        >
          <span className="font-mono text-[11px] tabular-nums text-ink-4">{n}</span>
          <span className={`transition-colors duration-[220ms] ease-ui ${hover === i ? "text-ink" : "text-ink-2"}`}>
            {name}
          </span>
          <span className="text-[12px] text-ink-3">{cat}</span>
        </a>
      ))}
    </div>
  );
}
