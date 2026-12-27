"use client";

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// Shared by every tooltip on the page. Only one shows at a time, and for a moment after it closes, the next opens with no wait.
let clearOpen = () => {};
let lastClosed = -Infinity;
let lastBox: DOMRect | undefined;
const WARM = 400;
/** The least room to leave between a tip and the edge of the window, in px. */
const EDGE = 8;

/** Fading in, gliding over from the last one, or just there. Then fading out, or just gone. */
type State = "fade" | "glide" | "snap" | "closing" | "gone";

type TooltipProps = {
  /** The trigger: one element, usually a button. */
  children: React.ReactElement<{ "aria-describedby"?: string }>;
  label: React.ReactNode;
  /** Shown after the label, like "⌘B". */
  shortcut?: string;
  /** A second line, for when the name isn't enough. */
  detail?: React.ReactNode;
  /** Where it goes if there's room. */
  side?: "top" | "bottom";
  /** How long to wait before the first tip shows, in ms. */
  delay?: number;
};

/** A label that waits before it first shows, then glides along to the next thing you point at. On touch, press and hold. */
export function Tooltip({ children, label, shortcut, detail, side = "top", delay = 500 }: TooltipProps) {
  const id = useId();
  const [state, setState] = useState<State>("gone");
  const open = state !== "closing" && state !== "gone";
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tip = useRef<HTMLSpanElement>(null);
  const plate = useRef<HTMLSpanElement>(null);
  const words = useRef<HTMLSpanElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(how: State) {
    clearOpen();
    clearOpen = () => setState("gone");
    setState(how);
  }

  function hide() {
    clearTimeout(timer.current);
    if (!open) return;
    lastClosed = performance.now();
    lastBox = tip.current?.getBoundingClientRect();
    setState("closing");
  }

  function onPointerEnter(e: React.PointerEvent) {
    if (e.pointerType === "touch" || open) return;
    if (performance.now() - lastClosed < WARM) show("glide");
    else timer.current = setTimeout(() => show("fade"), delay);
  }

  function onPointerDown(e: React.PointerEvent) {
    hide();
    if (e.pointerType === "touch") timer.current = setTimeout(() => show("fade"), delay);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      setState("closing");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useLayoutEffect(() => {
    const el = tip.current;
    if (!open || !el) return;
    // Keep it in the window: slide it in from the left and right edges, and flip it at the top and bottom.
    el.style.marginLeft = "";
    const trigger = el.parentElement!.getBoundingClientRect();
    const scale = trigger.width / el.parentElement!.offsetWidth;
    let box = el.getBoundingClientRect();
    const room = box.height + EDGE * 2;
    const fits = { top: trigger.top > room, bottom: innerHeight - trigger.bottom > room };
    el.dataset.side = fits[side] ? side : fits.top ? "top" : "bottom";
    el.style.marginLeft = `${(Math.max(0, EDGE - box.left) + Math.min(0, innerWidth - EDGE - box.right)) / scale}px`;

    // Straight from a neighbor, the plate starts in that one's shape and glides into its own.
    const from = lastBox;
    if (state !== "glide" || !from || performance.now() - lastClosed > 150 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box = el.getBoundingClientRect();
    if (Math.abs(from.left - box.left) > 300 || Math.abs(from.top - box.top) > 60) return;
    const gaps = [from.top - box.top, box.right - from.right, box.bottom - from.bottom, from.left - box.left].map((gap) => gap / scale);
    // For the trip, the plate is big enough to hold both shapes and clipped to one of them.
    const reach = gaps.map((gap) => Math.min(0, gap));
    const clip = (sides: number[]) => `inset(${sides.map((s) => `${s}px`).join(" ")} round 12px)`;
    const inset = reach.map((r) => `${r}px`).join(" ");
    const timing = { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" };
    plate.current!.animate([{ inset, clipPath: clip(gaps.map((gap, i) => gap - reach[i])) }, { inset, clipPath: clip(reach.map((r) => -r)) }], timing);
    // The words are cut to the same shape, so they never show outside it.
    words.current!.animate([{ opacity: 0, clipPath: clip(gaps) }, { opacity: 1, clipPath: clip([0, 0, 0, 0]) }], timing);
  }, [open, state, side]);

  const look = {
    fade: "flex transition-[opacity,translate,scale] duration-150 starting:translate-y-1 starting:scale-[0.96] starting:opacity-0 data-[side=bottom]:starting:-translate-y-1",
    glide: "flex",
    snap: "flex",
    closing: "hidden opacity-0 transition-[opacity,display] transition-discrete duration-100",
    gone: "hidden",
  }[state];

  return (
    <span className="relative inline-flex" onPointerEnter={onPointerEnter} onPointerLeave={hide} onPointerDown={onPointerDown} onFocus={(e) => e.target.matches(":focus-visible") && show("snap")} onBlur={hide}>
      {cloneElement(children, { "aria-describedby": open ? id : undefined })}
      <span
        ref={tip}
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-50 w-max max-w-[220px] origin-bottom -translate-x-1/2 ease-[cubic-bezier(0.23,1,0.32,1)] data-[side=bottom]:bottom-auto data-[side=bottom]:top-[calc(100%+8px)] data-[side=bottom]:origin-top motion-reduce:transition-none ${look}`}
      >
        <span ref={plate} className="absolute inset-0 rounded-[12px] bg-[#13181b] dark:bg-white" />
        <span ref={words} className="relative px-3 py-1.5 text-[12px] leading-[1.35] text-white dark:text-[#13181b]">
          <span className="flex items-center justify-between gap-2.5 font-medium">
            {label}
            {shortcut && <kbd className="-mr-1 rounded-full bg-current/15 px-1.5 py-px font-mono text-[10.5px] font-normal">{shortcut}</kbd>}
          </span>
          {detail && <span className="mt-0.5 block opacity-65">{detail}</span>}
        </span>
      </span>
    </span>
  );
}
