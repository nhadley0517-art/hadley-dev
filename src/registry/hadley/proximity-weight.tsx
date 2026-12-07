"use client";

import { useRef } from "react";

type ProximityWeightProps = {
  text: string;
  /** Pointer distance, in px, where letters stop reacting. */
  radius?: number;
  /** Variable font weights at rest and at the pointer. */
  min?: number;
  max?: number;
  className?: string;
};

/**
 * Letters near your pointer grow heavier, like the text is leaning toward you.
 * Needs a variable font (Inter, Geist…) so weight can move continuously.
 * Updates the DOM directly — no React render per pointer move.
 */
export function ProximityWeight({ text, radius = 120, min = 300, max = 800, className = "" }: ProximityWeightProps) {
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const frame = useRef(0);

  function onMove(e: React.PointerEvent) {
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      for (const el of letters.current) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const d = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
        // Smooth falloff: full weight at the pointer, easing to rest at the radius.
        const k = Math.max(0, 1 - d / radius);
        const eased = k * k * (3 - 2 * k);
        el.style.fontWeight = String(Math.round(min + (max - min) * eased));
      }
    });
  }

  function onLeave() {
    cancelAnimationFrame(frame.current);
    for (const el of letters.current) if (el) el.style.fontWeight = String(min);
  }

  return (
    <span
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-label={text}
      className={`inline-block cursor-default select-none ${className}`}
      style={{ fontWeight: min }}
    >
      {[...text].map((c, i) => (
        <span
          key={i}
          ref={(el) => {
            letters.current[i] = el;
          }}
          aria-hidden
          className="inline-block transition-[font-weight] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ fontWeight: min }}
        >
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
}
