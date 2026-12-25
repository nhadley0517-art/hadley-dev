"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState } from "react";
import { useClip } from "./use-clip";

export type Choice = { value: string; label: string; description?: string; aside?: React.ReactNode };

export type ChoiceCardsProps = Omit<React.ComponentProps<"fieldset">, "defaultValue" | "onChange"> & {
  options: Choice[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** What the group picks, for screen readers: "Plan". */
  label: string;
  /** Set it to send the choice with a form. */
  name?: string;
  /** How long the plate takes to move, in ms. 0 snaps. */
  speed?: number;
};

/** Radio buttons as cards, where the white plate under the chosen one slides over to the next. */
export function ChoiceCards({ options, value, defaultValue, onValueChange, label, name, speed = 240, className = "", ...props }: ChoiceCardsProps) {
  const id = useId();
  const box = useRef<HTMLFieldSetElement>(null);
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  const clip = useClip(box, "[data-on=true]", current, 20);
  // Keyboard choices snap; pointer choices glide.
  const [byKey, setByKey] = useState(false);
  const duration = useReducedMotion() || byKey ? 0 : speed / 1000;

  return (
    <fieldset
      {...props}
      ref={box}
      aria-label={label}
      onKeyDown={() => setByKey(true)}
      onPointerDown={() => setByKey(false)}
      className={`relative flex w-[380px] min-w-0 max-w-full flex-col gap-1.5 text-[#13181b] dark:text-white ${className}`}
    >
      {/* The plate: one surface behind the cards, clipped to the chosen one. */}
      {clip && (
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-white dark:bg-[#262d32]" initial={false} animate={{ clipPath: clip }} transition={{ duration, ease: [0.23, 1, 0.32, 1] }} />
      )}
      {options.map((o) => {
        const on = o.value === current;
        return (
          <label
            key={o.value}
            data-on={on}
            className={`relative flex select-none items-start gap-3 rounded-[20px] px-4 py-3.5 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-current/40 ${
              on ? "" : "bg-[#13181b]/[0.05] hover:bg-[#13181b]/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
            }`}
          >
            <input
              type="radio"
              name={name ?? id}
              value={o.value}
              checked={on}
              onChange={() => {
                setInner(o.value);
                onValueChange?.(o.value);
              }}
              aria-labelledby={`${id}-${o.value}`}
              aria-describedby={o.description && `${id}-${o.value}-more`}
              className="peer absolute size-0 opacity-0"
            />
            <span
              aria-hidden
              className="mt-[3px] grid size-4 shrink-0 place-items-center rounded-full bg-[#13181b]/15 transition-colors duration-150 after:size-1.5 after:scale-50 after:rounded-full after:bg-white after:opacity-0 after:transition after:duration-150 peer-checked:bg-[#13181b] peer-checked:after:scale-100 peer-checked:after:opacity-100 dark:bg-white/20 dark:after:bg-[#13181b] dark:peer-checked:bg-white"
            />
            <span className="min-w-0 flex-1">
              <span id={`${id}-${o.value}`} className="block text-[13.5px] font-medium">
                {o.label}
              </span>
              {o.description && (
                <span id={`${id}-${o.value}-more`} className="mt-0.5 block text-[12.5px] leading-snug opacity-60">
                  {o.description}
                </span>
              )}
            </span>
            {o.aside && <span className="shrink-0 text-[13px] font-medium tabular-nums">{o.aside}</span>}
          </label>
        );
      })}
    </fieldset>
  );
}
