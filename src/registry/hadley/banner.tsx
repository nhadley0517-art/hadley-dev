"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const out = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    bar: "bg-white text-[#13181b]",
    chip: "bg-[#13181b] text-white",
    muted: "text-[#13181b]/55",
    close: "text-[#13181b]/40 hover:bg-[#13181b]/[0.06] hover:text-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    bar: "bg-[#13181b] text-white",
    chip: "bg-white text-[#13181b]",
    muted: "text-white/55",
    close: "text-white/45 hover:bg-white/[0.1] hover:text-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type BannerProps = {
  children: React.ReactNode;
  /** Short tag before the message. */
  label?: string;
  href?: string;
  actionLabel?: string;
  dismissible?: boolean;
  /** When set, dismissal is remembered in localStorage under this id. */
  id?: string;
  onDismiss?: () => void;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * An announcement that leaves politely: dismissing collapses its height,
 * so whatever sits below eases up instead of jumping.
 */
export function Banner({
  children,
  label = "New",
  href = "#",
  actionLabel = "Read more",
  dismissible = true,
  id,
  onDismiss,
  tone = "light",
  stroke = false,
  radius = 999,
  className = "",
}: BannerProps) {
  const t = tones[tone];
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (!id) return;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (localStorage.getItem(`banner:${id}`)) setOpen(false);
    } catch {}
  }, [id]);

  function dismiss() {
    setOpen(false);
    try {
      if (id) localStorage.setItem(`banner:${id}`, "1");
    } catch {}
    onDismiss?.();
  }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          role="region"
          aria-label="Announcement"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0, filter: "blur(2px)" }}
          transition={out}
          className={`w-full overflow-hidden ${className}`}
        >
          <div
            style={{ borderRadius: radius }}
            className={`group relative flex h-11 items-center gap-3 pl-1.5 pr-1.5 text-[13px] ${t.bar} ${stroke ? t.stroke : ""}`}
          >
            <span className={`inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[12px] ${t.chip}`}>{label}</span>
            <a href={href} className="flex min-w-0 flex-1 items-center gap-3 outline-none after:absolute after:inset-0 after:content-['']">
              <span className="truncate">{children}</span>
              <span className={`ml-auto flex shrink-0 items-center gap-1 ${t.muted}`}>
                {actionLabel}
                <svg
                  viewBox="0 0 16 16"
                  className="size-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
                </svg>
              </span>
            </a>
            {dismissible && (
              <button
                type="button"
                onClick={dismiss}
                aria-label="Dismiss"
                className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full outline-none transition-colors ${t.close} focus-visible:shadow-[0_0_0_1.5px_currentColor]`}
              >
                <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                  <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                </svg>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
