"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { Glide } from "./glide";

export type Tab = {
  id: string;
  label: string;
  /** A small number beside the label, like unread items. */
  count?: number;
  content?: React.ReactNode;
};

export type TabsProps = {
  tabs: Tab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** How long the underline takes to move, in ms. 0 snaps. */
  speed?: number;
  className?: string;
};

/** An underline that slides to the tab you pick, and a row that scrolls when there are too many tabs. */
export function Tabs({ tabs, value, defaultValue, onValueChange, speed = 240, className = "" }: TabsProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.id);
  const active = Math.max(0, tabs.findIndex((tab) => tab.id === (value ?? inner)));
  const row = useRef<HTMLDivElement>(null);
  const [ink, setInk] = useState<{ left: number; right: number }>();
  const [over, setOver] = useState<HTMLElement | null>(null);
  const [more, setMore] = useState({ left: false, right: false });

  // Arrow keys snap; only the pointer gets the slide.
  const [keyed, setKeyed] = useState(false);
  const reduced = useReducedMotion();
  const duration = keyed || reduced ? 0 : speed;

  // Which way the content comes in from.
  const [previous, setPrevious] = useState(active);
  const [direction, setDirection] = useState(1);
  if (previous !== active) {
    setPrevious(active);
    setDirection(active > previous ? 1 : -1);
  }

  const buttons = () => row.current?.querySelectorAll<HTMLButtonElement>("[role=tab]");

  function checkEdges() {
    const { scrollLeft, clientWidth, scrollWidth } = row.current!;
    setMore({ left: scrollLeft > 1, right: scrollLeft + clientWidth < scrollWidth - 1 });
  }

  // Put the ink under the chosen tab, and again whenever the row or its labels change size.
  useLayoutEffect(() => {
    const box = row.current;
    if (!box) return;
    const measure = () => {
      const tab = buttons()?.[active];
      if (tab) setInk({ left: tab.offsetLeft + 10, right: tab.offsetLeft + tab.offsetWidth - 10 });
      checkEdges();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(box.firstElementChild!);
    return () => observer.disconnect();
  }, [active, tabs]);

  // Bring the chosen tab to the middle of a row that scrolls.
  useLayoutEffect(() => {
    const box = row.current;
    const tab = buttons()?.[active];
    if (box && tab) box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2, behavior: duration ? "smooth" : "instant" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function pick(index: number, viaKeys: boolean) {
    setKeyed(viaKeys);
    if (index === active) return;
    setInner(tabs[index].id);
    onValueChange?.(tabs[index].id);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const last = tabs.length - 1;
    const to = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to, true);
    buttons()?.[to]?.focus({ preventScroll: true });
  }

  const tab = tabs[active];
  if (!tab) return null;
  return (
    <div className={`w-full text-[#13181b] dark:text-white ${className}`}>
        <div
          ref={row}
          onScroll={checkEdges}
          className="overflow-x-auto [scrollbar-width:none]"
          style={{ maskImage: `linear-gradient(to right, ${more.left ? "transparent" : "black"}, black 32px calc(100% - 32px), ${more.right ? "transparent" : "black"})` }}
        >
          <div role="tablist" onKeyDown={onKeyDown} onPointerLeave={() => setOver(null)} className="relative flex w-max min-w-full pb-1.5">
            <Glide at={over} radius={12} className="bg-current/6" />
            {tabs.map(({ id: key, label, count }, i) => (
              <button
                key={key}
                id={`${id}-tab-${key}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={i === active ? `${id}-panel-${key}` : undefined}
                tabIndex={i === active ? 0 : -1}
                onClick={(e) => pick(i, e.detail === 0)}
                onPointerEnter={(e) => e.pointerType !== "touch" && setOver(e.currentTarget)}
                className="relative flex h-8.5 items-center gap-1.5 rounded-[12px] px-2.5 text-[13.5px] whitespace-nowrap opacity-55 -outline-offset-2 outline-current/40 transition-opacity duration-150 hover:opacity-100 focus-visible:outline-2 aria-selected:opacity-100"
              >
                {label}
                {count != null && <span className="rounded-full bg-current/10 px-1.5 text-[11px] tabular-nums">{count}</span>}
              </button>
            ))}
            {/* One bar the width of the row, clipped down to the chosen tab, so its ends never stretch. */}
            {ink && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-current transition-[clip-path] ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{ clipPath: `inset(0 calc(100% - ${ink.right}px) 0 ${ink.left}px round 2px)`, transitionDuration: `${duration}ms` }}
              />
            )}
          </div>
        </div>

      <div className="relative overflow-x-clip">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={tab.id}
            id={`${id}-panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${tab.id}`}
            tabIndex={0}
            initial={{ x: direction * 16, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: duration / 2000 } }}
            transition={{ duration: duration / 1000, ease: [0.23, 1, 0.32, 1] }}
            className="rounded-[12px] px-2.5 pt-4 text-[13px] outline-current/40 focus-visible:outline-2"
          >
            {tab.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
