"use client";

import { useState } from "react";

export type ToggleProps = Omit<React.ComponentProps<"button">, "type" | "role" | "children"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** How long the thumb takes to cross, in ms. */
  speed?: number;
};

/** A switch that flips the moment you click it. Name it with a <label htmlFor> or aria-label. */
export function Toggle({ checked, defaultChecked = false, onCheckedChange, speed = 180, onClick, className = "", style, ...props }: ToggleProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        setInner(!on);
        onCheckedChange?.(!on);
      }}
      style={{ "--speed": `${speed}ms`, ...style } as React.CSSProperties}
      className={`group inline-flex h-7 w-[46px] shrink-0 cursor-pointer touch-manipulation items-center rounded-full bg-[#13181b]/20 p-[3px] outline-offset-2 transition-colors duration-(--speed) ease-out enabled:not-aria-checked:hover:bg-[#13181b]/30 focus-visible:outline-2 focus-visible:outline-current/40 aria-checked:bg-[#13181b] enabled:aria-checked:hover:bg-[#30383d] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white/20 dark:enabled:not-aria-checked:hover:bg-white/30 dark:aria-checked:bg-white dark:enabled:aria-checked:hover:bg-[#dcdedf] ${className}`}
      {...props}
    >
      {/* Pressed, the thumb widens toward where it's going: checked, it starts 4px earlier to stay against its edge. */}
      <span className="h-[22px] w-[22px] rounded-full bg-white shadow-[0_1px_3px_rgb(19_24_27/0.3)] transition-[translate,width,background-color] duration-(--speed) ease-[cubic-bezier(0.23,1,0.32,1)] group-enabled:group-active:w-[26px] group-aria-checked:translate-x-[18px] group-enabled:group-active:group-aria-checked:translate-x-[14px] motion-reduce:transition-colors dark:group-aria-checked:bg-[#13181b]" />
    </button>
  );
}
