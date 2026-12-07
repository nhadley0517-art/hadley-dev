"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

const H = 60;
const GAP = 8;

const tones = {
  light: {
    toast: "bg-white text-[#13181b] shadow-[0_8px_24px_-12px_rgb(19_24_27/0.25)]",
    muted: "text-[#13181b]/50",
    close: "text-[#13181b]/40 hover:bg-[#13181b]/[0.06] hover:text-[#13181b]",
    stroke: "ring-1 ring-[#13181b]/10",
  },
  dark: {
    toast: "bg-[#13181b] text-white shadow-[0_8px_24px_-12px_rgb(0_0_0/0.5)]",
    muted: "text-white/50",
    close: "text-white/40 hover:bg-white/[0.1] hover:text-white",
    stroke: "ring-1 ring-inset ring-white/10",
  },
};

export type Toast = { id: string | number; title: string; description?: string };

type ToastStackProps = {
  toasts: Toast[];
  onDismiss: (id: Toast["id"]) => void;
  /** Lifetime of each toast, in ms. Everything pauses while you hover. */
  duration?: number;
  /** How many show in the collapsed stack. */
  visible?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  className?: string;
};

/**
 * New toasts land on top and older ones tuck behind, smaller and further back.
 * Hover the stack and it fans out into a readable list, with every timer paused.
 */
export function ToastStack({ toasts, onDismiss, duration = 5000, visible = 3, tone = "light", stroke = false, className = "" }: ToastStackProps) {
  const t = tones[tone];
  const [open, setOpen] = useState(false);
  const newest = [...toasts].reverse();

  return (
    <motion.ol
      aria-label="Notifications"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      className={`relative w-[340px] max-w-full text-[13px] ${className}`}
      initial={false}
      animate={{ height: open ? Math.max(1, newest.length) * (H + GAP) - GAP : H + Math.max(0, Math.min(newest.length, visible) - 1) * 12 }}
      transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }}
    >
      <AnimatePresence initial={false}>
        {newest.map((toast, i) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            index={i}
            open={open}
            visible={visible}
            count={newest.length}
            duration={duration}
            onDismiss={onDismiss}
            className={`${t.toast} ${stroke ? t.stroke : ""}`}
            muted={t.muted}
            close={t.close}
          />
        ))}
      </AnimatePresence>
    </motion.ol>
  );
}

function ToastItem({
  toast,
  index,
  open,
  visible,
  count,
  duration,
  onDismiss,
  className,
  muted,
  close,
}: {
  toast: Toast;
  index: number;
  open: boolean;
  visible: number;
  count: number;
  duration: number;
  onDismiss: (id: Toast["id"]) => void;
  className: string;
  muted: string;
  close: string;
}) {
  // Remaining time survives pauses: hovering stops the clock, leaving resumes it.
  const left = useRef(duration);
  const dismiss = useEffectEvent(() => onDismiss(toast.id));
  useEffect(() => {
    if (open) return;
    const started = Date.now();
    const id = setTimeout(() => dismiss(), left.current);
    return () => {
      clearTimeout(id);
      left.current -= Date.now() - started;
    };
  }, [open]);

  const hidden = !open && index >= visible;
  return (
    <motion.li
      role="status"
      layout={false}
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{
        opacity: hidden ? 0 : 1,
        y: open ? -index * (H + GAP) : -index * 12,
        scale: open ? 1 : 1 - index * 0.05,
      }}
      exit={{ opacity: 0, scale: 0.96, x: 24, transition: { duration: 0.2 } }}
      transition={{ type: "spring", visualDuration: 0.4, bounce: 0.15 }}
      style={{ zIndex: count - index, height: H, transformOrigin: "50% 100%" }}
      className={`group absolute inset-x-0 bottom-0 flex items-center gap-3 rounded-[18px] pl-4 pr-2 ${className}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate">{toast.title}</span>
        {toast.description && <span className={`block truncate text-[12px] ${muted}`}>{toast.description}</span>}
      </span>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => onDismiss(toast.id)}
        className={`grid size-7 place-items-center rounded-full opacity-0 transition-[opacity,background-color,color] group-hover:opacity-100 focus-visible:opacity-100 ${close}`}
      >
        <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden>
          <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
        </svg>
      </button>
    </motion.li>
  );
}
