"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";

const sizes = {
  sm: { w: 36, h: 22, pad: 2 },
  md: { w: 44, h: 26, pad: 3 },
  lg: { w: 52, h: 30, pad: 3 },
};

type ToggleProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: keyof typeof sizes;
  /** 0 = no overshoot, 100 = very springy. */
  bounce?: number;
  /** Stretch the thumb while pressed. */
  stretch?: boolean;
  label?: string;
  className?: string;
};

/**
 * Click it, or drag the thumb across. It widens under your finger like it's being
 * pushed, then settles with a little give.
 */
export function Toggle({
  checked,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  bounce = 25,
  stretch = true,
  label = "Toggle",
  className = "",
}: ToggleProps) {
  const [inner, setInner] = useState(defaultChecked);
  const [pressed, setPressed] = useState(false);
  const on = checked ?? inner;
  const s = sizes[size];
  const thumb = s.h - s.pad * 2;
  const grow = stretch && pressed ? Math.round(thumb * 0.28) : 0;
  const travel = s.w - s.pad * 2 - thumb;
  const spring = { type: "spring" as const, visualDuration: 0.32, bounce: bounce / 100 };

  const x = useMotionValue(on ? travel : 0);
  const width = useMotionValue(thumb);
  const drag = useRef<{ start: number; from: number; moved: boolean } | null>(null);
  // The click that follows a drag must not toggle again.
  const dragged = useRef(false);

  // Settle the thumb wherever state says it should be.
  useEffect(() => {
    if (drag.current?.moved) return;
    animate(width, thumb + grow, spring);
    animate(x, on ? travel - grow : 0, spring);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, grow, thumb, travel, bounce]);

  function set(next: boolean) {
    setInner(next);
    onCheckedChange?.(next);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { start: e.clientX, from: x.get(), moved: false };
        setPressed(true);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.start;
        if (!d.moved && Math.abs(dx) < 3) return;
        d.moved = true;
        x.set(Math.min(travel - grow, Math.max(0, d.from + dx)));
      }}
      onPointerUp={() => {
        const d = drag.current;
        setPressed(false);
        if (d?.moved) {
          const next = x.get() > (travel - grow) / 2;
          drag.current = null;
          dragged.current = true;
          animate(x, next ? travel : 0, spring);
          animate(width, thumb, spring);
          if (next !== on) set(next);
        } else drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
        setPressed(false);
      }}
      onClick={() => {
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        set(!on);
      }}
      style={{ width: s.w, height: s.h, padding: s.pad }}
      className={`relative shrink-0 touch-none select-none rounded-full outline-none transition-colors duration-200 ease-[cubic-bezier(0.2,0,0,1)] focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] ${
        on ? "bg-[#13181b]" : "bg-[#13181b]/[0.12]"
      } ${className}`}
    >
      <motion.span
        aria-hidden
        className="block rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.18)]"
        style={{ x, width, height: thumb }}
      />
    </button>
  );
}
