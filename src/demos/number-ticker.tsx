"use client";

import { useState } from "react";
import type { DemoProps } from "@/demos";
import { NumberTicker } from "@/registry/hadley/number-ticker";

const step =
  "grid size-9 place-items-center rounded-full bg-surface text-ink-2 transition-[background-color,color,transform] duration-150 hover:text-ink active:scale-90 active:duration-300 active:ease-press focus-visible:shadow-focus";

export default function Demo({ values: v }: DemoProps) {
  const [n, setN] = useState(1284);
  const nudge = (d: number) => setN((x) => Math.max(0, x + d * (1 + Math.floor(Math.random() * 18))));

  return (
    <div className="flex flex-col items-center gap-6">
      <NumberTicker
        value={n}
        stagger={v.stagger as number}
        bounce={v.bounce as number}
        className="text-[44px] leading-none tracking-[-0.03em] text-ink"
      />
      <div className="flex gap-2">
        <button type="button" aria-label="Decrease" onClick={() => nudge(-1)} className={step}>
          <svg viewBox="0 0 16 16" className="size-3.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
            <path d="M3.5 8h9" />
          </svg>
        </button>
        <button type="button" aria-label="Increase" onClick={() => nudge(1)} className={step}>
          <svg viewBox="0 0 16 16" className="size-3.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
            <path d="M3.5 8h9M8 3.5v9" />
          </svg>
        </button>
      </div>
    </div>
  );
}
