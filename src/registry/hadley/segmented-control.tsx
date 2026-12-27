"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Glide } from "./glide";
import { useClip } from "./use-clip";

export type SegmentedControlProps<T extends string> = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** Each option can bring its own thumb color; without one the thumb is ink. */
  options: { value: T; label: string; color?: string }[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** 0 = no overshoot, 100 = very springy. */
  bounce?: number;
  /** Corner radius in px; the thumb sits 4px inside it. Leave it out for pills. */
  radius?: number;
};

/** One surface travels to your choice, and each label changes color exactly where the surface covers it. */
export function SegmentedControl<T extends string>({ options, value, defaultValue, onValueChange, bounce = 15, radius = 999, className = "", style, ...props }: SegmentedControlProps<T>) {
  const box = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const [over, setOver] = useState<HTMLElement | null>(null);
  const current = value ?? inner;
  const at = options.findIndex((o) => o.value === current);
  const inset = Math.max(radius - 4, 2);
  const clip = useClip(box, "[aria-checked=true]", current, inset);
  // Keyboard choices snap; pointer choices travel.
  const [byKey, setByKey] = useState(false);
  const snap = useReducedMotion() || byKey;

  function choose(next: T, viaKey: boolean) {
    setByKey(viaKey);
    if (next === current) return;
    setInner(next);
    onValueChange?.(next);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const n = options.length;
    const next = { ArrowRight: (at + 1) % n, ArrowDown: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, ArrowUp: (at - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(options[next].value, true);
    box.current?.querySelectorAll<HTMLElement>("[role=radio]")[next].focus();
  }

  return (
    <div
      {...props}
      ref={box}
      role="radiogroup"
      onKeyDown={onKeyDown}
      onPointerLeave={() => setOver(null)}
      style={{ borderRadius: radius, ...style }}
      className={`relative inline-flex select-none gap-0.5 bg-white p-1 text-[13px] dark:bg-[#1b2125] ${className}`}
    >
      <Glide at={over} radius={inset} className="bg-[#13181b]/5 dark:bg-white/7" />
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={i === at}
          tabIndex={i === Math.max(at, 0) ? 0 : -1}
          onClick={(e) => choose(o.value, e.detail === 0)}
          onPointerEnter={(e) => e.pointerType !== "touch" && setOver(e.currentTarget)}
          style={{ borderRadius: inset }}
          className="relative h-8 whitespace-nowrap px-4 text-[#13181b]/55 outline-offset-1 transition-colors duration-150 hover:text-[#13181b] focus-visible:outline-2 focus-visible:outline-[#13181b]/40 dark:text-white/55 dark:hover:text-white dark:focus-visible:outline-white/50"
        >
          {o.label}
        </button>
      ))}
      {/* The thumb: the same labels in its own colors, clipped to the choice. */}
      {clip && (
        <motion.div
          aria-hidden
          initial={false}
          animate={{ clipPath: clip }}
          transition={snap ? { duration: 0 } : { type: "spring", visualDuration: 0.3, bounce: bounce / 100 }}
          style={{ backgroundColor: options[at]?.color }}
          className={`pointer-events-none absolute inset-0 flex gap-0.5 bg-[#13181b] p-1 text-white transition-[background-color] duration-200 ${options[at]?.color ? "" : "dark:bg-white dark:text-[#13181b]"}`}
        >
          {options.map((o) => (
            <span key={o.value} className="flex h-8 items-center whitespace-nowrap px-4">
              {o.label}
            </span>
          ))}
        </motion.div>
      )}
    </div>
  );
}
