"use client";

import { motion } from "motion/react";

/* Site primitives. Registry components don't import these — they stay self-contained. */

const base =
  "inline-flex h-8 select-none items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] transition-[background-color,box-shadow,color,transform] duration-[120ms] ease-ui active:scale-[0.97] active:duration-[260ms] active:ease-press focus-visible:shadow-focus";

export const btn = {
  primary: `${base} bg-ink text-canvas hover:bg-ink/85`,
  secondary: `${base} bg-surface text-ink shadow-ring hover:shadow-ring-hover`,
  ghost: `${base} text-ink-2 hover:bg-fill hover:text-ink`,
  signal: `${base} bg-signal text-white hover:bg-signal/90`,
};

export function Segmented<T extends string>({
  id,
  options,
  value,
  onChange,
  size = "md",
}: {
  id: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div className="inline-flex rounded-full bg-fill p-0.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`relative rounded-full transition-colors duration-[120ms] ease-ui focus-visible:shadow-focus ${
              size === "sm" ? "h-6 px-2.5 text-[11.5px]" : "h-7 px-3 text-[12px]"
            } ${on ? "text-ink" : "text-ink-3 hover:text-ink-2"}`}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-full bg-surface shadow-ring"
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
            <span className="relative whitespace-nowrap">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
