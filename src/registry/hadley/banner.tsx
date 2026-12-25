"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

type BannerProps = {
  /** The message. One sentence. */
  children: React.ReactNode;
  action?: { label: string; onClick: () => void };
  /** It can't wait: adds a mark in the signal color, and screen readers hear it right away. */
  urgent?: boolean;
  /** Leave out to let it close itself. */
  open?: boolean;
  onDismiss?: () => void;
  className?: string;
};

/** One notice at the top of the page. Dismiss it and the page moves up into its place. */
export function Banner({ children, action, urgent, open, onDismiss, className = "" }: BannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const reduced = useReducedMotion();

  function dismiss() {
    setDismissed(true);
    onDismiss?.();
  }

  return (
    <AnimatePresence initial={false}>
      {(open ?? !dismissed) && (
        <motion.div
          role={urgent ? "alert" : "status"}
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          exit={{ height: 0 }}
          transition={{ duration: reduced ? 0 : 0.26, ease: [0.23, 1, 0.32, 1] }}
          className={`flex flex-col justify-end overflow-hidden rounded-[22px] bg-[#13181b] text-[13px] text-white dark:bg-white dark:text-[#13181b] ${className}`}
        >
          <div className="flex shrink-0 items-center gap-3 py-2 pl-4 pr-2">
            {urgent && (
              <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-[var(--signal,#e4572e)]" aria-hidden>
                <circle cx="8" cy="8" r="7" fill="currentColor" />
                <path d="M8 4.5v4M8 11.25v.01" stroke="#fff" strokeWidth={1.75} strokeLinecap="round" />
              </svg>
            )}
            <p className="min-w-0 flex-1">{children}</p>
            {action && (
              <button type="button" onClick={action.onClick} className="h-7 shrink-0 rounded-full bg-white px-3 text-[12.5px] font-medium text-[#13181b] outline-offset-2 transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-current/60 dark:bg-[#13181b] dark:text-white dark:hover:bg-[#262c30] active:scale-[0.97]">
                {action.label}
              </button>
            )}
            <button type="button" aria-label="Dismiss" onClick={dismiss} className="grid size-7 shrink-0 place-items-center rounded-full opacity-60 transition hover:bg-current/10 hover:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current/60">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
