"use client";

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// Shared by every tooltip on the page. Only one shows at a time, and for a moment after it closes, the next opens with no wait.
let closeOpen = () => {};
let lastClosed = -Infinity;
const WARM = 400;
/** The least room to leave between a tip and the edge of the window, in px. */
const EDGE = 8;

type TooltipProps = {
  /** The trigger: one element, usually a button. */
  children: React.ReactElement<{ "aria-describedby"?: string }>;
  label: React.ReactNode;
  /** Shown after the label, like "⌘B". */
  shortcut?: string;
  /** Where it goes if there's room. */
  side?: "top" | "bottom";
  /** How long to wait before the first tip shows, in ms. */
  delay?: number;
};

/** A label that waits before it first shows, then opens at once for the next thing you point at. On touch, press and hold. */
export function Tooltip({ children, label, shortcut, side = "top", delay = 500 }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState<false | "fade" | "instant">(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tip = useRef<HTMLSpanElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(how: "fade" | "instant") {
    closeOpen();
    closeOpen = () => setOpen(false);
    setOpen(how);
  }

  function onPointerEnter(e: React.PointerEvent) {
    if (e.pointerType === "touch" || open) return;
    if (performance.now() - lastClosed < WARM) show("instant");
    else timer.current = setTimeout(() => show("fade"), delay);
  }

  function onPointerDown(e: React.PointerEvent) {
    hide();
    if (e.pointerType === "touch") timer.current = setTimeout(() => show("fade"), delay);
  }

  function hide() {
    clearTimeout(timer.current);
    if (open) lastClosed = performance.now();
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep it in the window: slide it in from the left and right edges, and flip it at the top and bottom.
  useLayoutEffect(() => {
    const el = tip.current;
    if (!open || !el) return;
    const box = el.getBoundingClientRect();
    const trigger = el.parentElement!.getBoundingClientRect();
    const scale = box.width / el.offsetWidth;
    const room = box.height + EDGE * 2;
    const fits = { top: trigger.top > room, bottom: innerHeight - trigger.bottom > room };
    el.dataset.side = fits[side] ? side : fits.top ? "top" : "bottom";
    el.style.marginLeft = `${(Math.max(0, EDGE - box.left) + Math.min(0, innerWidth - EDGE - box.right)) / scale}px`;
  }, [open, side]);

  return (
    <span className="relative inline-flex" onPointerEnter={onPointerEnter} onPointerLeave={hide} onPointerDown={onPointerDown} onFocus={(e) => e.target.matches(":focus-visible") && show("instant")} onBlur={hide}>
      {cloneElement(children, { "aria-describedby": open ? id : undefined })}
      {open && (
        <span
          ref={tip}
          id={id}
          role="tooltip"
          className={`pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-50 flex w-max max-w-[220px] -translate-x-1/2 items-center gap-1.5 rounded-[10px] bg-[#13181b] px-2.5 py-1 text-[12px] font-medium leading-[1.35] text-white data-[side=bottom]:bottom-auto data-[side=bottom]:top-[calc(100%+8px)] dark:bg-white dark:text-[#13181b] ${open === "fade" ? "transition duration-150 ease-out starting:translate-y-[3px] starting:opacity-0 motion-reduce:transition-none" : ""}`}
        >
          {label}
          {shortcut && <kbd className="rounded-[4px] bg-current/15 px-1 font-mono text-[10.5px] font-normal">{shortcut}</kbd>}
        </span>
      )}
    </span>
  );
}
