"use client";

import { AnimatePresence, animate, motion, useMotionValue, usePresence, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']";

type BottomSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** How much shows at first, in px; pull it up for the rest. Leave out to open it all the way. */
  peek?: number;
  /** The element to open inside. Defaults to the whole page. */
  container?: HTMLElement | null;
  children: React.ReactNode;
};

/** A sheet that rises from the bottom edge. It follows your finger, and a flick down puts it away. */
export function BottomSheet({ open, ...props }: BottomSheetProps) {
  return <AnimatePresence>{open && typeof document !== "undefined" && <Sheet key="sheet" {...props} />}</AnimatePresence>;
}

function Sheet({ onOpenChange, title, peek = 0, container, children }: Omit<BottomSheetProps, "open">) {
  const id = useId();
  const [present, remove] = usePresence();
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(!peek);
  const sheet = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const drag = useRef<{ moving: boolean; start: number; from: number; scale: number; last: number; at: number; speed: number } | null>(null);

  // y is how far the sheet sits below fully open. At its own height, it's out of sight.
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  const dim = useTransform(() => Math.min(1, Math.max(0, (height.get() - y.get()) / (Math.min(peek, height.get()) || height.get() || 1))));
  /** Closed: past the edge with room to spare, in case the container doesn't clip. */
  const hidden = () => height.get() + 120;
  const peekY = () => (peek ? Math.max(0, height.get() - peek) : 0);

  function settle(to: number, onComplete?: () => void) {
    return animate(y, to, reduced ? { duration: 0, onComplete } : { type: "spring", visualDuration: 0.25, bounce: 0, restDelta: 1, restSpeed: 20, velocity: y.getVelocity(), onComplete });
  }

  useLayoutEffect(() => {
    if (!present) {
      const run = settle(hidden(), remove);
      return () => run.stop();
    }
    const el = sheet.current!;
    if (!height.get()) y.set(el.offsetHeight + 120);
    if (!expanded) body.current!.scrollTop = 0;
    const observer = new ResizeObserver(() => {
      height.set(el.offsetHeight);
      if (!drag.current?.moving) settle(expanded ? 0 : peekY());
    });
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present, expanded, peek]);

  // Focus goes in when it opens, and back to where it was as soon as it closes.
  useEffect(() => {
    if (!present) return;
    const before = document.activeElement as HTMLElement | null;
    sheet.current!.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, [present]);

  useLayoutEffect(() => {
    if (container || !present) return;
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = "hidden";
    return () => {
      style.overflow = before;
    };
  }, [container, present]);

  function onPointerDown(e: React.PointerEvent) {
    // Fully open, the content scrolls and only the header drags. Before that, grab it anywhere.
    const onHeader = header.current!.contains(e.target as Node);
    if (e.button !== 0 || (expanded && !onHeader)) return;
    // Hold on from the first press, or a quick pull up leaves the sheet before the drag begins.
    if (onHeader && !(e.target as Element).closest("button")) sheet.current!.setPointerCapture(e.pointerId);
    drag.current = { moving: false, start: e.clientY, from: 0, scale: 1, last: e.clientY, at: e.timeStamp, speed: 0 };
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (!d.moving) {
      // A few pixels of slack, so buttons in the sheet still get their clicks.
      if (Math.abs(e.clientY - d.start) < 4) return;
      const el = sheet.current!;
      el.setPointerCapture(e.pointerId);
      y.stop();
      d.moving = true;
      d.start = e.clientY;
      d.from = y.get();
      d.scale = el.getBoundingClientRect().height / el.offsetHeight;
    }
    const elapsed = e.timeStamp - d.at;
    if (elapsed > 0) {
      // In px per second, smoothed over the last few moves.
      d.speed = d.speed * 0.4 + ((e.clientY - d.last) / d.scale / elapsed) * 1000 * 0.6;
      d.last = e.clientY;
      d.at = e.timeStamp;
    }
    const to = d.from + (e.clientY - d.start) / d.scale;
    y.set(to < 0 ? to * 0.15 : Math.min(to, height.get()));
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d?.moving) return;
    // Settle where it was heading, so a quick flick counts for more than distance.
    const speed = e.timeStamp - d.at < 80 ? d.speed : 0;
    const aim = y.get() + speed * 0.3;
    const nearest = [0, peekY(), height.get()].reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a));
    if (nearest === height.get()) return onOpenChange(false);
    settle(nearest);
    setExpanded(nearest === 0);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.defaultPrevented) return;
    if (e.key === "Escape") {
      e.preventDefault();
      y.jump(hidden());
      onOpenChange(false);
    }
    if (e.key !== "Tab") return;
    const stops = [...sheet.current!.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const [first, last] = [stops[0], stops[stops.length - 1]];
    const at = document.activeElement;
    if (e.shiftKey ? at === first || at === sheet.current : at === last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }

  return createPortal(
    <div onKeyDown={onKeyDown} className={`${container ? "absolute" : "fixed"} inset-0 z-50 overflow-clip ${present ? "" : "pointer-events-none"}`}>
      <motion.div aria-hidden className="absolute inset-0 bg-[#13181b]/20 dark:bg-black/50" style={{ opacity: dim }} onClick={() => onOpenChange(false)} />
      <motion.div
        ref={sheet}
        role="dialog"
        aria-modal
        aria-labelledby={id}
        tabIndex={-1}
        style={{ y }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        // The part below the edge is there so pulling past the top never shows a gap.
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[92%] max-w-[520px] flex-col rounded-t-[28px] bg-white text-[#13181b] outline-none after:absolute after:inset-x-0 after:top-full after:h-40 after:bg-inherit dark:bg-[#262d32] dark:text-white"
      >
        <div ref={header} className="shrink-0 cursor-grab touch-none select-none px-6 pt-2 active:cursor-grabbing">
          <div aria-hidden className="mx-auto h-1 w-9 rounded-full bg-current/20" />
          <div className="flex items-center justify-between gap-3 pb-2 pt-3">
            <h2 id={id} className="text-[17px] font-medium tracking-[-0.01em]">
              {title}
            </h2>
            <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="-mr-1 grid size-7 shrink-0 place-items-center rounded-full bg-current/[0.07] transition-colors hover:bg-current/[0.12] focus-visible:outline-2 focus-visible:outline-current/40">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <div
          ref={body}
          onWheel={(e) => e.deltaY > 0 && setExpanded(true)}
          onFocus={(e) => e.target.matches(":focus-visible") && setExpanded(true)}
          className={`min-h-0 flex-1 overscroll-contain px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] ${expanded ? "overflow-y-auto" : "touch-none select-none overflow-hidden"}`}
        >
          {children}
        </div>
      </motion.div>
    </div>,
    container ?? document.body,
  );
}
