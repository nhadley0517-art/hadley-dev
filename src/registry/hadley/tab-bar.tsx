"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

const W = 44; // tab width — the 44px minimum touch target
const GAP = 2;
const at = (i: number) => i * (W + GAP);

const tones = {
  light: {
    glass: "bg-white/80 backdrop-blur-xl shadow-[0_12px_32px_-14px_rgb(19_24_27/0.4),0_0_0_1px_rgb(19_24_27/0.04)]",
    pill: "bg-[#13181b]/[0.07]",
    on: "text-[#13181b]",
    off: "text-[#13181b]/40 hover:text-[#13181b]/70",
    fab: "bg-[#13181b] text-white",
    item: "hover:bg-[#13181b]/[0.05] text-[#13181b]",
    muted: "text-[#13181b]/45",
  },
  dark: {
    glass: "bg-[#13181b]/85 backdrop-blur-xl shadow-[0_12px_32px_-14px_rgb(0_0_0/0.6),inset_0_0_0_1px_rgb(255_255_255/0.08)]",
    pill: "bg-white/[0.14]",
    on: "text-white",
    off: "text-white/40 hover:text-white/70",
    fab: "bg-white text-[#13181b]",
    item: "hover:bg-white/[0.08] text-white",
    muted: "text-white/45",
  },
};

type Tab = {
  value: string;
  label: string;
  icon: React.ReactNode;
  /** Filled version shown while active. */
  activeIcon?: React.ReactNode;
  /** Unread count, in the signal color. */
  badge?: number;
};

type Action = { label: string; icon: React.ReactNode; hint?: string; onSelect?: () => void };

type TabBarProps = {
  tabs: Tab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** A detached create button that opens a quick sheet. */
  actions?: Action[];
  onActionsOpenChange?: (open: boolean) => void;
  tone?: "light" | "dark";
  /** How much the pill stretches between tabs, 0–100. */
  stretch?: number;
  className?: string;
};

/**
 * A frosted capsule of icons with a detached create button. The active pill
 * stretches as it travels — the leading edge springs ahead, the trailing edge
 * catches up — and the + opens a quick sheet right where your thumb is.
 */
export function TabBar({
  tabs,
  value,
  defaultValue,
  onValueChange,
  actions,
  onActionsOpenChange,
  tone = "light",
  stretch = 50,
  className = "",
}: TabBarProps) {
  const t = tones[tone];
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.value);
  const current = value ?? inner;
  const index = Math.max(0, tabs.findIndex((x) => x.value === current));
  const [open, setOpen] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const left = useMotionValue(at(index));
  const right = useMotionValue(at(index) + W);
  const width = useTransform(() => right.get() - left.get());
  const last = useRef(index);

  // The edge moving toward the new tab leads; the other trails. Stretch sets the gap between them.
  useEffect(() => {
    const from = last.current;
    last.current = index;
    if (from === index) return;
    const s = stretch / 100;
    const lead = { type: "spring" as const, stiffness: 520, damping: 40 };
    const trail = { type: "spring" as const, stiffness: 520 - 330 * s, damping: 40 - 10 * s };
    const forward = index > from;
    animate(right, at(index) + W, forward ? lead : trail);
    animate(left, at(index), forward ? trail : lead);
  }, [index, left, right, stretch]);

  function choose(v: string) {
    if (v !== current) navigator.vibrate?.(6);
    setInner(v);
    onValueChange?.(v);
  }

  function setSheet(next: boolean) {
    setOpen(next);
    onActionsOpenChange?.(next);
  }

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setSheet(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div ref={root} className={`relative flex items-end justify-between gap-1.5 ${className}`}>
      <motion.div
        role="tablist"
        onKeyDown={(e) => {
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          const n = (index + d + tabs.length) % tabs.length;
          choose(tabs[n].value);
          refs.current[n]?.focus();
        }}
        animate={{ opacity: open ? 0.5 : 1, scale: open ? 0.97 : 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className={`relative flex rounded-full p-1 ${t.glass}`}
        style={{ gap: GAP }}
      >
        <motion.span aria-hidden className={`absolute left-1 top-1 h-11 rounded-full ${t.pill}`} style={{ x: left, width }} />
        {tabs.map((tab, i) => {
          const on = i === index;
          return (
            <motion.button
              key={tab.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={on}
              aria-label={tab.badge ? `${tab.label}, ${tab.badge} unread` : tab.label}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(tab.value)}
              whileTap={{ scale: 0.86 }}
              transition={{ type: "spring", visualDuration: 0.25, bounce: 0.4 }}
              style={{ width: W }}
              className={`relative grid h-11 place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:shadow-[inset_0_0_0_1.5px_currentColor] ${on ? t.on : t.off}`}
            >
              <span className="relative grid size-5 place-items-center [&_svg]:size-5">
                {on ? (tab.activeIcon ?? tab.icon) : tab.icon}
                <AnimatePresence initial={false}>
                  {!!tab.badge && (
                    <motion.span
                      key="badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4 }}
                      className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 font-mono text-[9.5px] text-white"
                      style={{ background: "var(--signal, #e4572e)" }}
                    >
                      {tab.badge > 9 ? "9+" : tab.badge}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </motion.button>
          );
        })}
      </motion.div>

      {actions && (
        <>
          <motion.button
            type="button"
            aria-label={open ? "Close" : "Create"}
            aria-expanded={open}
            onClick={() => setSheet(!open)}
            whileTap={{ scale: 0.88 }}
            transition={{ type: "spring", visualDuration: 0.25, bounce: 0.4 }}
            className={`relative grid size-[52px] shrink-0 place-items-center rounded-full outline-none focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_3.5px_rgb(19_24_27/0.4)] ${t.fab}`}
          >
            <motion.svg
              viewBox="0 0 16 16"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              animate={{ rotate: open ? 45 : 0 }}
              transition={{ type: "spring", visualDuration: 0.3, bounce: 0.3 }}
              aria-hidden
            >
              <path d="M8 3v10M3 8h10" />
            </motion.svg>
          </motion.button>

          <AnimatePresence>
            {open && (
              <motion.div
                role="menu"
                className={`absolute bottom-[62px] right-0 w-[210px] origin-bottom-right rounded-[26px] p-1.5 ${t.glass}`}
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 6, transition: { duration: 0.16 } }}
                transition={{ type: "spring", visualDuration: 0.32, bounce: 0.2 }}
              >
                {actions.map((a, i) => (
                  <motion.button
                    key={a.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      a.onSelect?.();
                      setSheet(false);
                    }}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.04 + (actions.length - 1 - i) * 0.035 } }}
                    className={`flex h-11 w-full items-center gap-3 rounded-[20px] px-3.5 text-left text-[13.5px] outline-none transition-colors focus-visible:bg-black/5 ${t.item}`}
                  >
                    <span className="grid size-5 place-items-center">{a.icon}</span>
                    <span className="flex-1">{a.label}</span>
                    {a.hint && <span className={`font-mono text-[11px] ${t.muted}`}>{a.hint}</span>}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
