"use client";

import { useEffect, useState } from "react";

export const standard = [
  "Purpose in one glance — the demo shows the situation",
  "Only what changes moves",
  "Zero layout shift",
  "Spam-proof — interrupt mid-animation, nothing glitches",
  "Every state reachable fast (replay, controls)",
  "Every frame is postable",
  "Only our three curves and our tokens",
  "Keyboard, screen reader, reduced motion",
  "Light-only, holds up on canvas and tile",
  "One file, motion is the only dependency",
];

export function Checklist({ slug }: { slug: string }) {
  const storageKey = `check:${slug}`;
  const [done, setDone] = useState<number[]>([]);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDone(JSON.parse(localStorage.getItem(storageKey) ?? "[]"));
    } catch {}
  }, [storageKey]);

  function toggle(i: number) {
    const next = done.includes(i) ? done.filter((d) => d !== i) : [...done, i];
    setDone(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }

  return (
    <div>
      <div className="mb-3 font-mono text-[11px] tabular-nums text-ink-3">
        {done.length}/{standard.length} passing
      </div>
      <ul className="space-y-0.5">
        {standard.map((item, i) => {
          const on = done.includes(i);
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => toggle(i)}
                className="flex w-full items-start gap-2.5 rounded-[8px] px-2 py-1.5 text-left transition-colors duration-[120ms] ease-ui hover:bg-fill focus-visible:shadow-focus"
              >
                <span
                  className={`mt-[3px] grid size-3.5 shrink-0 place-items-center rounded-[4px] transition-colors duration-[120ms] ease-ui ${
                    on ? "bg-ink text-canvas" : "shadow-[inset_0_0_0_1px_var(--ink-4)]"
                  }`}
                >
                  {on && (
                    <svg viewBox="0 0 16 16" className="size-2.5" fill="none" stroke="currentColor" strokeWidth={2.2}>
                      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className={on ? "text-ink-3" : "text-ink-2"}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
