"use client";

import { useEffect, useId, useRef } from "react";

/** Cuts the fill to a capsule between two points on the track, 0 to 1. At its shortest it's a 30px circle, 3px in from the edge. */
function capsule(start: number, end: number) {
  const inset = (share: number) => `calc(${share * 100}% + ${3 - 36 * share}px)`;
  return `inset(3px ${inset(1 - end)} 3px ${inset(start)} round 15px)`;
}

export type ProgressBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** How far along. Leave it out when you don't know: a capsule travels instead. */
  value?: number;
  max?: number;
  /** What's in progress, shown inside the bar. */
  label: string;
  /** Turns the fill the signal color. Say what went wrong in the label. */
  error?: boolean;
  /** How long a change of value takes to pour, in ms. */
  glide?: number;
};

/** A progress bar with its label inside, which changes color exactly where the fill passes. */
export function ProgressBar({ value, max = 100, label, error = false, glide = 400, className = "", ...props }: ProgressBarProps) {
  const id = useId();
  const fill = useRef<HTMLSpanElement>(null);
  const unknown = value === undefined;
  const share = unknown ? 0 : Math.min(1, Math.max(0, value / max));

  useEffect(() => {
    if (!unknown || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const travel = fill.current!.animate(
      { clipPath: [capsule(0, 0.3), capsule(0.7, 1)] },
      { duration: 1100, easing: "ease-in-out", iterations: Infinity, direction: "alternate" },
    );
    return () => travel.cancel();
  }, [unknown]);

  const content = (
    <span className="flex h-full items-center justify-between gap-3 px-3.5">
      <span className="truncate">{label}</span>
      {share === 1 ? (
        <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 transition duration-200 ease-out starting:scale-50 starting:opacity-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
        </svg>
      ) : (
        !unknown && <span className="tabular-nums opacity-60">{Math.floor(share * 100)}%</span>
      )}
    </span>
  );

  return (
    <div
      role="progressbar"
      aria-labelledby={id}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={unknown ? undefined : share * max}
      className={`relative h-9 w-full rounded-full bg-[#13181b]/[0.08] text-[13px] text-[#13181b] dark:bg-white/[0.12] dark:text-white ${className}`}
      {...props}
    >
      <span id={id} className="sr-only">
        {label}
      </span>
      <span aria-hidden>{content}</span>
      <span
        ref={fill}
        aria-hidden
        className={`absolute inset-0 transition-[clip-path,background-color] duration-(--glide) ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${error ? "bg-[var(--signal,#e4572e)] text-white" : "bg-[#13181b] text-white dark:bg-white dark:text-[#13181b]"} ${share || unknown ? "" : "opacity-0"}`}
        style={{ clipPath: unknown ? capsule(0.35, 0.65) : capsule(0, share), "--glide": `${glide}ms` } as React.CSSProperties}
      >
        {content}
      </span>
    </div>
  );
}
