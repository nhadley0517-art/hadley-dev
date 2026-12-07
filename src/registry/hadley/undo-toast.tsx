"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  type AnimationPlaybackControls,
  type PanInfo,
} from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

const out = { duration: 0.34, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;

const tones = {
  light: {
    toast: "bg-white text-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
    time: "bg-[#13181b]/[0.04]",
    undo: "text-[#13181b]/55 hover:bg-[#13181b]/[0.06] hover:text-[#13181b]",
    kbd: "bg-[#13181b]/[0.06] text-[#13181b]/50",
    focus: "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_3.5px_rgb(19_24_27/0.4)]",
  },
  dark: {
    toast: "bg-[#13181b] text-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
    time: "bg-white/[0.07]",
    undo: "text-white/60 hover:bg-white/[0.1] hover:text-white",
    kbd: "bg-white/[0.1] text-white/55",
    focus: "focus-visible:shadow-[0_0_0_2px_#13181b,0_0_0_3.5px_rgb(255_255_255/0.5)]",
  },
};

type UndoToastProps = {
  open: boolean;
  /** What just happened, past tense. "Archived “Q3 planning”". */
  message: React.ReactNode;
  /** Change this for each new action; the old toast leaves and the new one arrives. */
  toastKey?: string | number;
  /** Shown briefly after undoing. */
  undoneMessage?: React.ReactNode;
  /** Time to change your mind, in ms. Pauses while hovered or focused. */
  duration?: number;
  onUndo?: () => void;
  /** Called when the toast is finished — expired, undone or swiped away. */
  onClose?: () => void;
  /** Showcase mode: instead of closing, settle back to the start and run again. */
  loop?: boolean;
  tone?: "light" | "dark";
  stroke?: boolean;
  className?: string;
};

/**
 * The action already happened; this is the way back.
 * A faint fill recedes as the window closes, and stops while you're deciding.
 */
export function UndoToast({ open, toastKey = 0, ...props }: UndoToastProps) {
  // "wait": the old toast fully leaves before the new one arrives — nothing overlaps or slides.
  return <AnimatePresence mode="wait">{open && <Toast key={toastKey} {...props} />}</AnimatePresence>;
}

function Toast({
  message,
  undoneMessage = "Restored",
  duration = 5000,
  onUndo,
  onClose,
  loop = false,
  tone = "light",
  stroke = false,
  className = "",
}: Omit<UndoToastProps, "open" | "toastKey">) {
  const t = tones[tone];
  const remaining = useMotionValue(1);
  const x = useMotionValue(0);
  const timer = useRef<AnimationPlaybackControls>(undefined);
  const [undone, setUndone] = useState(false);
  const [cycle, setCycle] = useState(0);

  // A toast that is already leaving must not close the one replacing it.
  const present = useIsPresent();
  function complete() {
    if (!present) return;
    if (loop) {
      // Settle back: the message returns and the time refills, like a button resetting.
      setUndone(false);
      setCycle((c) => c + 1);
    } else onClose?.();
  }
  const finish = useEffectEvent(complete);

  useEffect(() => {
    // Refill first (instant on the first run), then drain.
    const refill = cycle === 0 ? 0 : 0.55;
    timer.current = animate(remaining, 1, { duration: refill, ease: [0.16, 1, 0.3, 1] });
    const id = setTimeout(() => {
      timer.current = animate(remaining, 0, {
        duration: duration / 1000,
        ease: "linear",
        onComplete: () => finish(),
      });
    }, refill * 1000);
    return () => {
      clearTimeout(id);
      timer.current?.stop();
    };
  }, [duration, remaining, cycle]);

  // Hold "Restored" just long enough to read.
  useEffect(() => {
    if (!undone) return;
    const id = setTimeout(() => finish(), 900);
    return () => clearTimeout(id);
  }, [undone]);

  function undo() {
    if (undone) return;
    timer.current?.stop();
    setUndone(true);
    onUndo?.();
  }

  const onShortcut = useEffectEvent((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undo();
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) {
      timer.current?.stop();
      animate(x, Math.sign(info.offset.x) * 360, { duration: 0.2, ease: [0.4, 0, 1, 1] }).then(() => {
        x.set(0);
        complete();
      });
    } else animate(x, 0, { type: "spring", visualDuration: 0.3, bounce: 0.2 });
  }

  const mac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  const pause = () => !undone && timer.current?.pause();
  const resume = () => !undone && timer.current?.play();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97, transition: ui }}
      transition={out}
      drag="x"
      dragMomentum={false}
      onDragEnd={onDragEnd}
      style={{ x }}
      onPointerEnter={pause}
      onPointerLeave={resume}
      onFocus={pause}
      onBlur={resume}
      className={`relative flex h-11 cursor-grab touch-pan-y select-none items-center gap-6 overflow-hidden rounded-full pl-5 pr-2 text-[13px] active:cursor-grabbing ${t.toast} ${stroke ? t.stroke : ""} ${className}`}
    >
      {/* Time left, as a fill that recedes behind the content. */}
      <motion.span
        aria-hidden
        style={{ scaleX: remaining }}
        animate={{ opacity: undone ? 0 : 1 }}
        transition={ui}
        className={`pointer-events-none absolute inset-0 origin-left ${t.time}`}
      />

      <span className="relative grid min-w-0 overflow-hidden">
        {/* Both messages reserve space, so the toast never changes width. */}
        <span className="invisible col-start-1 row-start-1 whitespace-nowrap">{message}</span>
        <span className="invisible col-start-1 row-start-1 whitespace-nowrap pl-5">{undoneMessage}</span>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={undone ? "undone" : `done-${cycle}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={ui}
            className="col-start-1 row-start-1 flex items-center gap-1.5 whitespace-nowrap"
          >
            {undone && (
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
                  transition={{ duration: 0.28, ease: "easeOut", delay: 0.05 }}
                />
              </svg>
            )}
            {undone ? undoneMessage : message}
          </motion.span>
        </AnimatePresence>
      </span>

      <motion.button
        type="button"
        onClick={undo}
        disabled={undone}
        animate={{ opacity: undone ? 0 : 1 }}
        transition={ui}
        className={`relative ml-auto inline-flex h-7 shrink-0 items-center gap-2 rounded-full pl-3 pr-1.5 outline-none transition-colors ${t.undo} ${t.focus}`}
      >
        Undo
        <kbd className={`inline-flex h-5 items-center rounded-full px-1.5 font-mono text-[10.5px] ${t.kbd}`}>
          {mac ? "⌘Z" : "Ctrl Z"}
        </kbd>
      </motion.button>
    </motion.div>
  );
}
