"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

/** Every toast is this tall, so the stack lines up without measuring. */
const HEIGHT = 58;
const GAP = 8;
/** How far each toast behind shows above the one in front, in px. */
const PEEK = 9;
/** How many show while stacked, and how many it keeps at once. */
const STACKED = 3;
const MOST = 4;

export type ToastItem = {
  id: string;
  title: string;
  message?: string;
  /** One action, usually Undo. Taking it dismisses the toast. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in ms. */
  duration?: number;
};

/** Holds the toasts. Call toast() to add one, and pass the rest to the Toaster. */
export function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toast = useCallback((item: Omit<ToastItem, "id">) => {
    const id = crypto.randomUUID();
    setToasts((all) => [...all, { ...item, id }].slice(-MOST));
    return id;
  }, []);
  const dismiss = useCallback((id: string) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  return { toasts, toast, dismiss };
}

type ToasterProps = {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  /** Where it sits. Anchor it to the bottom; it grows upward. */
  className?: string;
};

/** Toasts stack up, newest in front. Point at them and they fan out and stop counting down. */
export function Toaster({ toasts, onDismiss, className = "fixed bottom-4 right-4" }: ToasterProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = toasts.length;
  if (!count && (hovered || focused)) {
    setHovered(false);
    setFocused(false);
  }
  const open = hovered || focused;

  return (
    <section aria-label="Notifications" aria-live="polite" className={`z-50 w-[340px] max-w-[calc(100%-2rem)] ${className}`}>
      <ol
        className="relative isolate"
        style={{ height: !count ? 0 : open ? count * (HEIGHT + GAP) - GAP : HEIGHT + (Math.min(count, STACKED) - 1) * PEEK }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      >
        <AnimatePresence>
          {[...toasts].reverse().map((item, depth) => (
            <Toast key={item.id} item={item} depth={depth} open={open} onDismiss={onDismiss} />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}

function Toast({ item, depth, open, onDismiss }: { item: ToastItem; depth: number; open: boolean; onDismiss: (id: string) => void }) {
  const { id, title, message, action, duration = 5000 } = item;
  const reduced = useReducedMotion();
  const [flung, setFlung] = useState(0);
  // The time left, from 1 to 0. Pausing stops it where it is.
  const left = useMotionValue(1);

  useEffect(() => {
    if (open) return;
    const run = animate(left, 0, { duration: (left.get() * duration) / 1000, ease: "linear", onComplete: () => onDismiss(id) });
    return () => run.stop();
  }, [open, left, duration, id, onDismiss]);

  const behind = Math.min(depth, STACKED - 1);
  const place = open ? { y: -depth * (HEIGHT + GAP), scale: 1, opacity: 1 } : { y: -behind * PEEK, scale: 1 - behind * 0.05, opacity: depth < STACKED ? 1 : 0 };

  function close(e: React.MouseEvent<HTMLButtonElement>) {
    // Let go of focus first, or the stack would stay open around a button that's gone.
    e.currentTarget.blur();
    onDismiss(id);
  }

  return (
    <motion.li
      inert={!open && depth > 0}
      style={{ height: HEIGHT, zIndex: -depth }}
      className="absolute inset-x-0 bottom-0 flex origin-top touch-pan-y select-none items-center gap-2 overflow-hidden rounded-[20px] bg-white pl-5 pr-3 text-[13px] text-[#13181b] shadow-[0_12px_32px_-12px_rgb(19_24_27/0.22)] dark:bg-[#262d32] dark:text-white dark:shadow-none"
      initial={{ y: 24, scale: 0.96, opacity: 0 }}
      animate={{ ...place, x: 0 }}
      exit={{ x: flung * 380, opacity: 0, transition: { duration: reduced ? 0 : 0.18 } }}
      transition={{ duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.6}
      dragTransition={{ bounceStiffness: 500, bounceDamping: 40 }}
      onDragEnd={(_, { offset, velocity }) => {
        if (Math.abs(offset.x) < 80 && Math.abs(velocity.x) < 600) return;
        setFlung(Math.sign(offset.x));
        onDismiss(id);
      }}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{title}</p>
        {message && <p className="truncate text-[12.5px] text-current/60">{message}</p>}
      </div>
      {action && (
        <button
          type="button"
          onClick={(e) => {
            action.onClick();
            close(e);
          }}
          className="h-8 shrink-0 rounded-full bg-current/[0.07] px-3 text-[12.5px] font-medium transition hover:bg-current/[0.12] focus-visible:outline-2 focus-visible:outline-current/40 active:scale-[0.97]"
        >
          {action.label}
        </button>
      )}
      <button type="button" aria-label={`Dismiss: ${title}`} onClick={close} className="grid size-7 shrink-0 place-items-center rounded-full text-current/50 transition-colors hover:text-current focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current/40">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
          <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
        </svg>
      </button>
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 origin-left bg-current/[0.05]" style={{ scaleX: left }} />
    </motion.li>
  );
}
