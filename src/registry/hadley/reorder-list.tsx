"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

const ROW = 52;
const PITCH = ROW + 6;
/** How far a press moves before it counts as a drag, in px. */
const SLOP = 4;

export type ReorderItem = { id: string; label: string; detail?: string };

type ReorderListProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: ReorderItem[];
  /** Called once, on drop, with the new order. Pass it back as `items`. */
  onReorder: (items: ReorderItem[]) => void;
  /** How far a held row lifts and how much it bounces as it lands. 0 does neither. */
  weight?: number;
};

/** The row in hand. `y` is where the pointer has it; from the keyboard there is none. */
type Held = { id: string; slot: number; y?: number };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Drag a row and the others make room. The keyboard does it too: Space, arrows, Space. */
export function ReorderList({ items, onReorder, weight = 1, className = "", ...props }: ReorderListProps) {
  const hintId = useId();
  const reduced = useReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  const press = useRef<{ id: string; startY: number; offset: number; dragging: boolean } | null>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const [message, setMessage] = useState("");

  const last = items.length - 1;
  const indexOf = (id: string) => items.findIndex((item) => item.id === id);
  // Rows stay put in the DOM until the drop, so the one in hand keeps its focus.
  const order = held && indexOf(held.id) >= 0 ? move(items, indexOf(held.id), held.slot) : items;

  function drop({ id, slot }: Held) {
    const from = indexOf(id);
    setHeld(null);
    if (from < 0) return;
    setMessage(`${items[from].label} dropped at position ${slot + 1} of ${items.length}.`);
    if (slot !== from) onReorder(move(items, from, slot));
  }

  const holding = held !== null;
  useEffect(() => {
    if (!holding) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      press.current = null;
      setHeld(null);
      setMessage("Cancelled. Back where it was.");
    };
    document.addEventListener("keydown", onEscape, true);
    return () => document.removeEventListener("keydown", onEscape, true);
  }, [holding]);

  // In a list that scrolls, keep the held row in view.
  useEffect(() => {
    list.current?.querySelector("[data-held]")?.scrollIntoView({ block: "nearest" });
  }, [held?.slot]);

  /** A point on screen in the list's own pixels, even inside a scaled parent. */
  function toLocal(clientY: number) {
    const box = list.current!.getBoundingClientRect();
    return ((clientY - box.top) * list.current!.offsetHeight) / box.height;
  }

  function onPointerDown(e: React.PointerEvent<HTMLLIElement>, id: string) {
    if (e.button !== 0 || press.current) return;
    // A finger drags by the grip, so the page still scrolls everywhere else.
    if (e.pointerType === "touch" && !(e.target as Element).closest("button")) return;
    list.current!.setPointerCapture(e.pointerId);
    const top = e.currentTarget.getBoundingClientRect().top;
    press.current = { id, startY: e.clientY, offset: toLocal(e.clientY) - toLocal(top), dragging: false };
  }

  function follow(e: React.PointerEvent): Held | null {
    const p = press.current;
    if (!p) return null;
    p.dragging ||= Math.abs(e.clientY - p.startY) >= SLOP;
    if (!p.dragging) return null;
    const y = clamp(toLocal(e.clientY) - p.offset, -ROW / 2, last * PITCH + ROW / 2);
    return { id: p.id, y, slot: clamp(Math.round(y / PITCH), 0, last) };
  }

  function onPointerMove(e: React.PointerEvent) {
    const next = follow(e);
    if (next) setHeld(next);
  }

  function onPointerUp(e: React.PointerEvent) {
    const next = follow(e);
    press.current = null;
    if (next) drop(next);
  }

  function onPointerCancel() {
    press.current = null;
    setHeld(null);
  }

  function toggle(id: string) {
    if (held) return drop(held);
    const slot = indexOf(id);
    setHeld({ id, slot });
    setMessage(`${items[slot].label} picked up, position ${slot + 1} of ${items.length}.`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!held || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    const slot = clamp(held.slot + (e.key === "ArrowUp" ? -1 : 1), 0, last);
    setHeld({ id: held.id, slot });
    setMessage(`Position ${slot + 1} of ${items.length}.`);
  }

  return (
    <div className={`w-[340px] max-w-full text-[#13181b] dark:text-white ${className}`} {...props}>
      <ul
        ref={list}
        className="relative"
        style={{ height: Math.max(0, items.length * PITCH - (PITCH - ROW)) }}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        {items.map((item) => {
          const inHand = held?.id === item.id;
          const byKeyboard = held !== null && held.y === undefined;
          return (
            <motion.li
              key={item.id}
              data-held={inHand || undefined}
              onPointerDown={(e) => onPointerDown(e, item.id)}
              className="group absolute inset-x-0 top-0 flex cursor-grab select-none scroll-my-14 items-center gap-2 rounded-[20px] bg-white pl-3 pr-4 text-[13.5px] transition-[box-shadow,z-index] duration-200 active:cursor-grabbing data-held:z-10 data-held:shadow-[0_0_0_1px_rgb(19_24_27/0.06),0_14px_30px_-8px_rgb(19_24_27/0.28)] dark:bg-[#1b2125] dark:shadow-none dark:data-held:bg-[#262d32] dark:data-held:shadow-[0_14px_30px_-8px_rgb(0_0_0/0.8)]"
              style={{ height: ROW }}
              initial={false}
              animate={{
                y: inHand && held.y !== undefined ? held.y : order.indexOf(item) * PITCH,
                scale: inHand && !reduced ? 1 + 0.02 * weight : 1,
              }}
              transition={{
                y: inHand || byKeyboard || reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.25, bounce: Math.min(0.2 * weight, 0.6) },
                scale: { duration: 0.15 },
              }}
            >
              <button
                type="button"
                aria-label={`Reorder ${item.label}`}
                aria-describedby={hintId}
                aria-pressed={inHand}
                // detail is 0 when the click came from the keyboard or a screen reader.
                onClick={(e) => e.detail === 0 && toggle(item.id)}
                onKeyDown={onKeyDown}
                onBlur={() => byKeyboard && drop(held)}
                className="grid size-8 shrink-0 cursor-[inherit] touch-none place-items-center rounded-full opacity-35 transition-opacity duration-150 group-hover:opacity-70 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-current/40 in-data-held:opacity-100"
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
                  <path d="M6 4h0M10 4h0M6 8h0M10 8h0M6 12h0M10 12h0" />
                </svg>
              </button>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.label}</span>
                {item.detail && <span className="block truncate text-[12px] opacity-50">{item.detail}</span>}
              </span>
            </motion.li>
          );
        })}
      </ul>
      <p id={hintId} hidden>
        Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.
      </p>
      <p className="sr-only" aria-live="assertive">
        {message}
      </p>
    </div>
  );
}
