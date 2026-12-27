"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ditherText } from "./dither-text";
import { Glide } from "./glide";
import { pouredTag } from "./poured-tag";

const ease = [0.23, 1, 0.32, 1] as const;
const OPEN = 216;
const SHUT = 60;
/** Row height, and the distance from one row's top to the next. */
const ROW = 36;
const STEP = 38;
/** One of these, at random, for each name tag. All deep enough for white text. */
const TAGS = ["#3aa97f", "#3a9ad0", "#df5d3d", "#e8735f", "#d9a531", "#9168d6"];
/** Never the same one twice in a row. */
const anotherColor = (color: string) => {
  const others = TAGS.filter((c) => c !== color);
  return others[Math.floor(Math.random() * others.length)];
};

export type SideNavItem = { label: string; icon: React.ReactNode; href?: string };

export type SideNavProps = Omit<React.ComponentProps<typeof motion.nav>, "children"> & {
  items: SideNavItem[];
  /** The current item's label. */
  active?: string;
  defaultActive?: string;
  /** Call `event.preventDefault()` to route on the client instead of following the link. */
  onNavigate?: (label: string, event: React.MouseEvent) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The key that folds it, from anywhere on the page. `false` for none. */
  shortcut?: string | false;
  /** Pixel size the labels dither at as they fold. 0 fades them instead. */
  grain?: number;
};

/** A nav that folds to its icons. The labels dither away, and a folded icon's name pours out beside it when you point at it. */
export function SideNav({
  items,
  active,
  defaultActive,
  onNavigate,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  shortcut = "[",
  grain = 2,
  className = "",
  ...props
}: SideNavProps) {
  const [innerShut, setInnerShut] = useState(defaultCollapsed);
  const [over, setOver] = useState<HTMLElement | null>(null);
  const shut = collapsed ?? innerShut;
  const [innerActive, setInnerActive] = useState(defaultActive ?? items[0]?.label);
  const current = items.findIndex((item) => item.label === (active ?? innerActive));
  /** The row under the pointer or focus. */
  const [row, setRow] = useState<number | null>(null);
  const [color, setColor] = useState(TAGS[0]);
  // Anything done from the keyboard snaps.
  const [byKey, setByKey] = useState(false);
  const still = useReducedMotion() || byKey;

  function fold(viaKey: boolean) {
    setByKey(viaKey);
    setRow(null);
    setInnerShut(!shut);
    onCollapsedChange?.(!shut);
  }

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]");
      if (e.key !== shortcut || typing || e.repeat || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
      e.preventDefault();
      fold(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function point(i: number) {
    if (i === row) return;
    setRow(i);
    setColor(anotherColor);
  }

  const label = (text: string, i: number) => (
    <Dithered show={!shut} grain={grain} still={still} delay={shut ? i * 0.01 : 0.06 + i * 0.014}>
      {text}
    </Dithered>
  );

  return (
    <motion.nav
      aria-label="Main"
      {...props}
      initial={false}
      animate={{ width: shut ? SHUT : OPEN }}
      transition={{ duration: still ? 0 : 0.26, ease }}
      className={`relative z-10 flex flex-col rounded-[20px] bg-white p-2.5 text-[13px] text-[#13181b] dark:bg-[#1b2125] dark:text-white ${className}`}
    >
      <ul className="relative flex flex-col gap-0.5" onPointerLeave={() => {
        setRow(null);
        setOver(null);
      }}>
        <CurrentPlate row={current} still={still} />
        <Glide at={over} radius={10} className="bg-[#13181b]/[0.045] dark:bg-white/[0.06]" />
        <NameTag name={shut && row !== null ? items[row].label : null} row={row} color={color} grain={grain} />

        {items.map((item, i) => (
          <li key={item.label} className="relative">
            <a
              href={item.href ?? "#"}
              aria-current={i === current ? "page" : undefined}
              onClick={(e) => {
                if (!item.href) e.preventDefault();
                setByKey(e.detail === 0);
                setInnerActive(item.label);
                onNavigate?.(item.label, e);
              }}
              onPointerEnter={(e) => {
                point(i);
                setOver(shut || i === current || e.pointerType === "touch" ? null : e.currentTarget.parentElement);
              }}
              onFocus={() => point(i)}
              onBlur={() => setRow(null)}
              className={`flex h-9 items-center gap-3 overflow-hidden rounded-[10px] pl-[11px] transition-[color,background-color,scale] duration-150 active:scale-[0.97] focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-current/50 ${
                shut && row === i ? "text-white" : i === current ? "" : "text-[#13181b]/55 hover:text-[#13181b] dark:text-white/55 dark:hover:text-white"
              }`}
            >
              <span className="grid size-4 shrink-0 place-items-center transition-transform duration-200 [:active>&]:scale-[0.82]">{item.icon}</span>
              {label(item.label, i)}
            </a>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={(e) => fold(e.detail === 0)}
        aria-expanded={!shut}
        aria-label="Sidebar"
        aria-keyshortcuts={shortcut || undefined}
        className="mt-2 flex h-9 items-center gap-3 overflow-hidden rounded-[10px] pl-[11px] text-[#13181b]/50 transition-[color,background-color,scale] duration-150 hover:bg-[#13181b]/[0.05] hover:text-[#13181b] active:scale-[0.97] focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-current/50 dark:text-white/50 dark:hover:bg-white/[0.08] dark:hover:text-white"
      >
        <svg viewBox="0 0 16 16" className={`size-4 shrink-0 ${still ? "" : "transition-transform duration-250"} ${shut ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="2" y="2.5" width="12" height="11" rx="2.5" />
          <path d="M6 2.5v11M10.5 6.5 9 8l1.5 1.5" />
        </svg>
        {label("Collapse", items.length)}
      </button>
    </motion.nav>
  );
}

/** Text that dithers in from its first letter, and out toward it. Turning back halfway picks up where it was. */
function Dithered({ show, from = show, grain, still, delay = 0, children }: { show: boolean; from?: boolean; grain: number; still: boolean; delay?: number; children: string }) {
  const word = useRef<HTMLSpanElement>(null);
  const [start] = useState(from ? 1 : 0);
  const level = useMotionValue(start);
  useMotionValueEvent(level, "change", (v) => {
    if (word.current) ditherText(word.current, v, grain);
  });
  useLayoutEffect(() => {
    const run = animate(level, show ? 1 : 0, still ? { duration: 0 } : { duration: 0.2, delay, ease: "linear" });
    return () => run.stop();
    // Only a change of `show` moves it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);
  return (
    <span ref={word} className="whitespace-nowrap" style={{ opacity: start }}>
      {children}
    </span>
  );
}

/** The current row's plate. Its leading edge goes first and the trailing edge catches up. */
function CurrentPlate({ row, still }: { row: number; still: boolean }) {
  const top = useMotionValue(row * STEP);
  const bottom = useMotionValue(row * STEP + ROW);
  const height = useTransform(() => bottom.get() - top.get());
  useEffect(() => {
    const y = row * STEP;
    const lead = { type: "spring", stiffness: 900, damping: 55 } as const;
    const trail = { type: "spring", stiffness: 260, damping: 30 } as const;
    const down = y > top.get();
    const runs = [animate(top, y, still ? { duration: 0 } : down ? trail : lead), animate(bottom, y + ROW, still ? { duration: 0 } : down ? lead : trail)];
    return () => runs.forEach((run) => run.stop());
  }, [row, still, top, bottom]);
  if (row < 0) return null;
  return <motion.span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 rounded-[10px] bg-[#13181b]/[0.07] dark:bg-white/[0.1]" style={{ y: top, height }} />;
}

/** Folded, the icon you point at pours its name out beside it, as one liquid shape. */
function NameTag({ name, row, color, grain }: { name: string | null; row: number | null; color: string; grain: number }) {
  const still = useReducedMotion() ?? false;
  const text = useRef<HTMLSpanElement>(null);
  // Keeps the last name while it pours back.
  const [shown, setShown] = useState(name);
  if (name && name !== shown) setShown(name);

  const open = name !== null;
  const y = useMotionValue(0);
  const width = useMotionValue(0);
  const poured = useMotionValue(0);
  const shape = useTransform(() => pouredTag(y.get(), ROW, width.get(), poured.get()));
  const textX = useTransform(poured, (p) => 40 + 18 * p);
  const textY = useTransform(y, (v) => v + 6);
  const textOpacity = useTransform(poured, [0.55, 0.9], [0, 1]);

  useLayoutEffect(() => {
    if (!open || row === null) return;
    const w = text.current!.offsetWidth;
    // Fresh out of an icon it starts there; already out, it glides over.
    if (still || poured.get() < 0.05) {
      y.jump(row * STEP);
      width.jump(w);
      return;
    }
    const runs = [animate(y, row * STEP, { type: "spring", visualDuration: 0.2, bounce: 0 }), animate(width, w, { duration: 0.2, ease })];
    return () => runs.forEach((run) => run.stop());
  }, [open, row, still, y, width, poured]);

  useEffect(() => {
    const run = animate(poured, open ? 1 : 0, still ? { duration: 0 } : open ? { type: "spring", visualDuration: 0.38, bounce: 0.18 } : { duration: 0.18, ease });
    return () => run.stop();
  }, [open, still, poured]);

  return (
    <div aria-hidden className="pointer-events-none absolute left-0 top-0">
      <svg className={`absolute size-px overflow-visible transition-opacity duration-150 ${open ? "" : "opacity-0"}`}>
        <motion.path d={shape} fill={color} className="transition-[fill] duration-200" />
      </svg>
      <motion.span ref={text} className="absolute flex h-6 items-center whitespace-nowrap px-2 text-[12px] text-white" style={{ x: textX, y: textY, opacity: textOpacity }}>
        {shown && (
          <Dithered key={shown} show from={false} grain={grain} still={still} delay={0.04}>
            {shown}
          </Dithered>
        )}
      </motion.span>
    </div>
  );
}
