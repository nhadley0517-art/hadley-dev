"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import type { Control, Value } from "@/demos";

/* Panel controls. They sit on the gray panel, so tracks are white and selections are ink. */

export function Choice({
  id,
  options,
  value,
  onChange,
}: {
  id: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-surface p-[3px]" role="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`relative h-7 min-w-11 rounded-full pointer-coarse:h-9 px-3 text-[12px] transition-colors duration-200 ease-ui focus-visible:shadow-focus ${
              on ? "text-canvas" : "text-ink-3 hover:text-ink"
            }`}
          >
            {on && (
              <motion.span
                layoutId={`choice-${id}`}
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A bar you drag anywhere on. Label inside on the left, value on the right. */
export function BarSlider({
  label,
  value,
  min,
  max,
  step = 1,
  format = String,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  /** Where a finger landed, until we know it's sliding this and not scrolling the page. */
  const landed = useRef<{ x: number; y: number } | null>(null);
  const ratio = (value - min) / (max - min);

  function fromPointer(clientX: number) {
    const r = ref.current!.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const raw = min + t * (max - min);
    onChange(Math.round(raw / step) * step);
  }

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        if (e.pointerType === "touch") landed.current = { x: e.clientX, y: e.clientY };
        else fromPointer(e.clientX);
      }}
      onClick={(e) => fromPointer(e.clientX)}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const from = landed.current;
        if (from) {
          const across = Math.abs(e.clientX - from.x);
          if (across < 6 || across < Math.abs(e.clientY - from.y)) return;
          landed.current = null;
        }
        fromPointer(e.clientX);
      }}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        onChange(Math.min(max, Math.max(min, value + d * step * (e.shiftKey ? 5 : 1))));
      }}
      // The fill is painted as this element's own background — a separate clipped layer
      // leaves an antialiased sliver of white along the rounded edge.
      style={{
        backgroundImage: `linear-gradient(90deg, rgb(19 24 27 / 0.07) ${ratio * 100}%, transparent ${ratio * 100}%)`,
      }}
      className="group relative flex h-10 cursor-ew-resize touch-pan-y select-none items-center rounded-[12px] bg-surface px-3.5 text-[12.5px] outline-none focus-visible:shadow-focus"
    >
      <span className="relative text-ink-2">{label}</span>
      <span className="relative ml-auto tabular-nums text-ink">{format(value)}</span>
    </div>
  );
}

export function ControlRow({
  control,
  value,
  onChange,
  id,
}: {
  control: Control;
  value: Value;
  onChange: (v: Value) => void;
  id: string;
}) {
  if (control.type === "slider") {
    return (
      <BarSlider
        label={control.label}
        value={value as number}
        min={control.min}
        max={control.max}
        step={control.step}
        format={control.format}
        onChange={onChange}
      />
    );
  }
  return (
    <div data-control={control.key} className="flex h-10 items-center justify-between pointer-coarse:h-11">
      <span className="text-[12.5px] text-ink-2">{control.label}</span>
      {control.type === "segment" ? (
        <Choice id={`${id}-${control.key}`} options={control.options} value={value as string} onChange={onChange} />
      ) : (
        <Choice
          id={`${id}-${control.key}`}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ]}
          value={value ? "on" : "off"}
          onChange={(v) => onChange(v === "on")}
        />
      )}
    </div>
  );
}
