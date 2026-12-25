"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

const ROW = 64;
const PITCH = ROW + 6;
/** How far a swipe has to be heading, as a share of the row, to count. */
const COMMIT = 0.4;
const UNDO_MS = 4000;

export type SwipeItem = { id: string; title: string; preview?: string; unread?: boolean };

type SwipeListProps = Omit<React.ComponentProps<"ul">, "children"> & {
  items: SwipeItem[];
  /** Called once, when the time to undo has passed. Remove the item here. */
  onArchive: (id: string) => void;
  onUnreadChange: (id: string, unread: boolean) => void;
};

/** Swipe a row left to archive it, or right to mark it read. Both are buttons on the row too. */
export function SwipeList({ items, onArchive, onUnreadChange, className = "", ...props }: SwipeListProps) {
  return (
    <ul
      className={`relative w-[380px] max-w-full text-[#13181b] dark:text-white ${className}`}
      style={{ height: Math.max(0, items.length * PITCH - (PITCH - ROW)) }}
      {...props}
    >
      <AnimatePresence initial={false}>
        {items.map((item, i) => (
          <Row key={item.id} item={item} slot={i} onArchive={() => onArchive(item.id)} onToggleRead={() => onUnreadChange(item.id, !item.unread)} />
        ))}
      </AnimatePresence>
    </ul>
  );
}

function Row({ item, slot, onArchive, onToggleRead }: { item: SwipeItem; slot: number; onArchive: () => void; onToggleRead: () => void }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const readShown = useTransform(x, (v) => (v > 0 ? 1 : 0));
  const archiveShown = useTransform(x, (v) => (v < 0 ? 1 : 0));
  const row = useRef<HTMLDivElement>(null);
  const archiveButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const press = useRef<{ startX: number; from: number; scale: number; swiping: boolean } | null>(null);
  const [armed, setArmed] = useState(false);
  const [archived, setArchived] = useState(false);
  const [undoFocused, setUndoFocused] = useState(false);

  // Archiving waits for Undo to run out, or for the list to go away.
  const pending = useRef(false);
  const commit = useRef(() => {});
  useEffect(() => {
    commit.current = () => {
      if (pending.current) onArchive();
      pending.current = false;
    };
  });
  useEffect(() => () => commit.current(), []);
  useEffect(() => {
    if (!archived || undoFocused) return;
    const timer = setTimeout(() => commit.current(), UNDO_MS);
    return () => clearTimeout(timer);
  }, [archived, undoFocused]);

  const slide = (to: number) => animate(x, to, reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.28, bounce: 0 });

  function setArchive(on: boolean, fromKeyboard = false) {
    pending.current = on;
    setArchived(on);
    setUndoFocused(false);
    slide(on ? -row.current!.offsetWidth : 0);
    // The button just used is about to hide, so hand focus to its opposite.
    if (fromKeyboard) requestAnimationFrame(() => (on ? undoButton : archiveButton).current?.focus());
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    x.stop();
    const el = e.currentTarget;
    // A scaled parent makes screen pixels and the row's own pixels differ.
    const scale = el.getBoundingClientRect().width / el.offsetWidth;
    press.current = { startX: e.clientX, from: x.get(), scale, swiping: false };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p) return;
    const moved = (e.clientX - p.startX) / p.scale;
    if (!p.swiping) {
      if (Math.abs(moved) < 6) return;
      p.swiping = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    x.set(p.from + moved);
    setArmed(Math.abs(x.get()) > COMMIT * e.currentTarget.offsetWidth);
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p) return;
    press.current = null;
    setArmed(false);
    // Where the throw would carry it, so a short flick counts and pulling back doesn't.
    const end = x.get() + x.getVelocity() * 0.15;
    const counts = p.swiping && Math.abs(end) > COMMIT * e.currentTarget.offsetWidth && Math.sign(end) === Math.sign(x.get());
    if (counts && end < 0) return setArchive(true);
    if (counts) onToggleRead();
    slide(0);
  }

  function onPointerCancel() {
    press.current = null;
    setArmed(false);
    slide(0);
  }

  const readLabel = item.unread ? "Mark read" : "Mark unread";
  const readIcon = <Icon d={item.unread ? "M2.5 6.5 8 3l5.5 3.5v6h-11ZM2.5 6.5 8 10l5.5-3.5" : "M2.5 4.5h11v7h-11ZM2.5 4.5 8 9l5.5-4.5"} />;
  const archiveIcon = <Icon d="M2.75 3.25h10.5v3H2.75ZM3.75 6.25v6.5h8.5v-6.5M6.5 9h3" />;
  const button =
    "grid h-9 place-items-center rounded-full text-[13px] font-medium opacity-60 transition duration-150 hover:bg-current/8 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-current/40 active:scale-95";

  return (
    <motion.li
      data-archived={archived || undefined}
      data-armed={armed || undefined}
      className="group absolute inset-x-0 top-0 overflow-hidden rounded-[20px] transition-shadow duration-150 data-archived:shadow-none dark:shadow-none"
      style={{ height: ROW }}
      initial={false}
      animate={{ y: slot * PITCH }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.28, bounce: 0 }}
    >
      <div inert={!archived} className="absolute inset-0 flex items-center justify-between bg-[#13181b]/5 pl-4 pr-2 text-[13px] opacity-0 transition-opacity duration-150 group-data-archived:opacity-100 dark:bg-white/6">
        <span className="opacity-60">Archived</span>
        <button
          ref={undoButton}
          type="button"
          aria-label={`Undo archiving ${item.title}`}
          onClick={(e) => setArchive(false, e.detail === 0)}
          onFocus={() => setUndoFocused(true)}
          onBlur={() => setUndoFocused(false)}
          className={`px-3 ${button}`}
        >
          Undo
        </button>
      </div>

      <div className="pointer-events-none absolute inset-0 transition-opacity duration-150 group-data-archived:opacity-0" aria-hidden>
        <motion.div className="absolute inset-0 flex items-center bg-[#dcdddd] pl-5 dark:bg-[#343b40]" style={{ opacity: readShown }}>
          <span className="transition-transform duration-150 group-data-armed:scale-130">{readIcon}</span>
        </motion.div>
        <motion.div className="absolute inset-0 flex items-center justify-end bg-[#13181b] pr-5 text-white dark:bg-white dark:text-[#13181b]" style={{ opacity: archiveShown }}>
          <span className="transition-transform duration-150 group-data-armed:scale-130">{archiveIcon}</span>
        </motion.div>
      </div>

      <motion.div
        ref={row}
        inert={archived}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="relative flex h-full touch-pan-y select-none items-center gap-3 rounded-[20px] bg-white pl-5 pr-3 dark:bg-[#1b2125]"
        style={{ x }}
      >
        <span className={`size-2 shrink-0 rounded-full bg-current transition-opacity duration-200 ${item.unread ? "" : "opacity-0"}`} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[13.5px] ${item.unread ? "font-medium" : ""}`}>
            {item.title}
            {item.unread && <span className="sr-only"> (unread)</span>}
          </span>
          {item.preview && <span className="block truncate text-[12.5px] opacity-50">{item.preview}</span>}
        </span>
        <span className="flex shrink-0 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
          <button type="button" aria-label={`${readLabel}: ${item.title}`} onClick={onToggleRead} className={`w-9 ${button}`}>
            {readIcon}
          </button>
          <button ref={archiveButton} type="button" aria-label={`Archive: ${item.title}`} onClick={(e) => setArchive(true, e.detail === 0)} className={`w-9 ${button}`}>
            {archiveIcon}
          </button>
        </span>
      </motion.div>
    </motion.li>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
