"use client";

import { AnimatePresence, motion, useAnimate, type Transition } from "motion/react";
import { useEffect, useRef, useState } from "react";

const out: Transition = { duration: 0.34, ease: [0.16, 1, 0.3, 1] };
const ui: Transition = { duration: 0.2, ease: [0.2, 0, 0, 1] };

const tones = {
  light: {
    base: "bg-white text-[#13181b] hover:bg-[#fafafa]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
    focus: "focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)]",
  },
  dark: {
    base: "bg-[#13181b] text-white hover:bg-[#1f2427]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
    focus: "focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.6)]",
  },
};

type Phase = "idle" | "loading" | "done" | "error";
const phases: Phase[] = ["idle", "loading", "done", "error"];

type LoadingButtonProps = {
  children?: string;
  loadingLabel?: string;
  doneLabel?: string;
  /** Shown when onAction rejects. Clicking again retries. */
  errorLabel?: string;
  /** Minimum time in "loading", in ms, so fast work doesn't flash. */
  minLoading?: number;
  /** Your async work. The button stays in "loading" until it resolves. */
  onAction?: () => Promise<void>;
  /** How long "done" holds before returning, in ms. */
  doneFor?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  /** Corner radius in px. Omit for a pill. */
  radius?: number;
  className?: string;
};

/**
 * Save → Saving → Saved. The label swaps in place and the button eases
 * to each new width, so nothing around it jumps.
 */
export function LoadingButton({
  children = "Save",
  loadingLabel = "Saving",
  doneLabel = "Saved",
  errorLabel = "Try again",
  minLoading = 600,
  onAction,
  doneFor = 1500,
  tone = "light",
  stroke = false,
  radius,
  className = "",
}: LoadingButtonProps) {
  const t = tones[tone];
  const [phase, setPhase] = useState<Phase>("idle");
  const [widths, setWidths] = useState<Record<Phase, number> | null>(null);
  const sizer = useRef<HTMLSpanElement>(null);
  const [scope, shake] = useAnimate<HTMLButtonElement>();

  useEffect(() => {
    const measure = () => {
      const els = sizer.current?.children;
      if (!els) return;
      setWidths(Object.fromEntries(phases.map((ph, i) => [ph, (els[i] as HTMLElement).offsetWidth])) as Record<Phase, number>);
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [children, loadingLabel, doneLabel, errorLabel]);

  useEffect(() => {
    if (phase !== "done") return;
    const id = setTimeout(() => setPhase("idle"), doneFor);
    return () => clearTimeout(id);
  }, [phase, doneFor]);

  async function run() {
    if (phase === "loading" || phase === "done") return;
    setPhase("loading");
    const started = performance.now();
    const settle = () => new Promise((r) => setTimeout(r, Math.max(0, minLoading - (performance.now() - started))));
    try {
      await onAction?.();
      await settle();
      setPhase("done");
    } catch {
      await settle();
      setPhase("error");
      shake(scope.current, { x: [0, -4, 4, -3, 3, 0] }, { duration: 0.36 });
    }
  }

  // In the sizer, icons are plain placeholders so nothing animates off-screen.
  const face = (p: Phase, measuring = false) => (
    <>
      {p !== "idle" &&
        (measuring ? <span className="size-3.5 shrink-0" /> : p === "loading" ? <Spinner /> : p === "done" ? <Check /> : <Alert />)}
      <span>{{ idle: children, loading: loadingLabel, done: doneLabel, error: errorLabel }[p]}</span>
    </>
  );

  return (
    <motion.button
      ref={scope}
      type="button"
      onClick={run}
      aria-busy={phase === "loading"}
      initial={false}
      animate={{ width: widths ? widths[phase] : "auto" }}
      transition={out}
      style={{ borderRadius: radius == null ? 999 : radius }}
      className={`relative inline-flex h-10 select-none items-center justify-center overflow-hidden text-[13px] outline-none transition-[background-color,box-shadow] duration-150 active:scale-[0.97] ${t.base} ${stroke ? t.stroke : ""} ${t.focus} ${className}`}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={phase}
          className="flex items-center gap-2 whitespace-nowrap px-5"
          initial={{ opacity: 0, y: 10, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
          transition={ui}
        >
          {face(phase)}
        </motion.span>
      </AnimatePresence>

      {/* Measures each face so the width can ease between them. */}
      <span ref={sizer} aria-hidden className="pointer-events-none invisible absolute left-0 top-0 flex">
        {phases.map((p) => (
          <span key={p} className="flex items-center gap-2 whitespace-nowrap px-5">
            {face(p, true)}
          </span>
        ))}
      </span>

      <span className="sr-only" aria-live="polite">
        {phase === "done" ? doneLabel : phase === "error" ? "Failed. " + errorLabel : ""}
      </span>
    </motion.button>
  );
}

function Spinner() {
  return (
    <motion.svg
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0"
      fill="none"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
      aria-hidden
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity={0.2} strokeWidth={1.6} />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </motion.svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden>
      <motion.path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, ease: "easeOut", delay: 0.08 }}
      />
    </svg>
  );
}

function Alert() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
      <path d="M8 4.5v4.25" />
      <circle cx="8" cy="11.5" r="0.4" fill="currentColor" />
    </svg>
  );
}
