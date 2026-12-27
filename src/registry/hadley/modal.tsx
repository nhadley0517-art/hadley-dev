"use client";

import { AnimatePresence, animate, mix, motion, useMotionValue, usePresence, usePresenceData, useReducedMotion, useTransform } from "motion/react";
import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']";

type ModalProps = {
  /** The button that opens it. The dialog grows out of it. */
  trigger?: React.ReactElement<React.ComponentProps<"button">>;
  title: string;
  description?: string;
  children?: React.ReactNode;
  /** The buttons along the bottom. */
  footer?: (close: () => void) => React.ReactNode;
  /** Leave out to let the trigger run it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** How long it takes to grow, in ms. 0 snaps. */
  speed?: number;
  /** The element to open inside. Defaults to the whole page. */
  container?: HTMLElement | null;
  /** Classes for the dialog, like a different max-w. */
  className?: string;
};

/** A dialog that grows out of the button that opened it, and goes back into it when it closes. */
export function Modal({ trigger, open: controlled, onOpenChange, ...panel }: ModalProps) {
  const [inner, setInner] = useState(false);
  const open = controlled ?? inner;
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  // Opened or closed from the keyboard: don't make anyone wait for the motion.
  const [snap, setSnap] = useState(false);

  function change(next: boolean, viaKeys: boolean) {
    setSnap(viaKeys);
    setInner(next);
    onOpenChange?.(next);
  }

  return (
    <>
      {trigger &&
        cloneElement(trigger, {
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
            trigger.props.onClick?.(e);
            setOrigin(e.currentTarget);
            change(true, e.detail === 0);
          },
        })}
      <AnimatePresence custom={snap}>
        {open && typeof document !== "undefined" && <Panel key="panel" {...panel} origin={origin} onClose={(viaKeys) => change(false, viaKeys)} />}
      </AnimatePresence>
    </>
  );
}

type PanelProps = Omit<ModalProps, "trigger" | "open" | "onOpenChange"> & {
  origin: HTMLElement | null;
  onClose: (viaKeys: boolean) => void;
};

function Panel({ title, description, children, footer, speed = 280, container, className = "max-w-[420px]", origin, onClose }: PanelProps) {
  const id = useId();
  const [present, remove] = usePresence();
  // Props stop updating once it's on its way out; this doesn't.
  const snap: boolean = usePresenceData();
  const reduced = useReducedMotion();
  const layer = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  // One shape, clipped out of the whole layer: the button's outline at 0, the dialog's at 1.
  const progress = useMotionValue(0);
  const from = useMotionValue("");
  const to = useMotionValue("");
  const clipPath = useTransform(() => mix(from.get(), to.get())(progress.get()));
  const shape = useTransform(progress, [0, 0.15], [0, 1]);
  const content = useTransform(progress, [0.8, 0.98], [0, 1]);

  useLayoutEffect(() => {
    const measure = () => {
      const frame = layer.current!.getBoundingClientRect();
      const scale = frame.width / layer.current!.offsetWidth;
      const outline = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        const sides = [r.top - frame.top, frame.right - r.right, frame.bottom - r.bottom, r.left - frame.left];
        return `inset(${sides.map((s) => `${(s / scale).toFixed(1)}px`).join(" ")} round ${Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius), r.height / scale / 2)}px)`;
      };
      to.set(outline(dialog.current!));
      from.set(outline(origin ?? dialog.current!));
    };
    measure();
    const run = animate(progress, present ? 1 : 0, {
      duration: snap || reduced ? 0 : speed / 1000,
      ease: [0.23, 1, 0.32, 1],
      onComplete: () => remove?.(),
    });
    // The shape keeps up when the content or the window changes size.
    const observer = new ResizeObserver(measure);
    observer.observe(layer.current!);
    observer.observe(dialog.current!);
    return () => {
      run.stop();
      observer.disconnect();
    };
  }, [present, remove, reduced, speed, snap, origin, progress, from, to]);

  // Focus goes in when it opens, and back to where it was as soon as it closes.
  useEffect(() => {
    if (!present) return;
    const before = document.activeElement as HTMLElement | null;
    (dialog.current!.querySelector<HTMLElement>(FOCUSABLE) ?? dialog.current!).focus({ preventScroll: true });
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

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.defaultPrevented) return;
    if (e.key === "Escape") {
      e.preventDefault();
      onClose(true);
    }
    if (e.key !== "Tab") return;
    const stops = [...dialog.current!.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const [first, last] = [stops[0], stops[stops.length - 1]];
    const at = document.activeElement;
    if (e.shiftKey ? at === first || at === dialog.current : at === last || !last) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  }

  return createPortal(
    <div ref={layer} onKeyDown={onKeyDown} className={`${container ? "absolute" : "fixed"} inset-0 z-50 ${present ? "" : "pointer-events-none"}`}>
      <motion.div aria-hidden className="absolute inset-0 bg-[#13181b]/20 dark:bg-black/50" style={{ opacity: progress }} onClick={() => onClose(false)} />
      {/* The shadow is on a wrapper, because the clip would cut it off. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 drop-shadow-[0_16px_24px_rgb(19_24_27/0.14)] dark:drop-shadow-none">
        <motion.div className="absolute inset-0 bg-white dark:bg-[#262d32]" style={{ clipPath, opacity: shape }} />
      </div>
      <div className="pointer-events-none absolute inset-0 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center p-5">
        <motion.div
          ref={dialog}
          role="dialog"
          aria-modal
          aria-labelledby={`${id}-title`}
          aria-describedby={description && `${id}-description`}
          tabIndex={-1}
          style={{ opacity: content }}
          className={`pointer-events-auto relative flex max-h-full w-full flex-col rounded-[20px] p-6 text-[#13181b] outline-none dark:text-white ${className}`}
        >
          <h2 id={`${id}-title`} className="pr-9 text-[16px] font-medium tracking-[-0.01em]">
            {title}
          </h2>
          {description && (
            <p id={`${id}-description`} className="mt-1 text-[13px] leading-normal text-[#13181b]/60 dark:text-white/60">
              {description}
            </p>
          )}
          {/* Long content scrolls here, between the title and the buttons. */}
          {children && <div className="-mx-6 mt-5 min-h-0 overflow-y-auto overscroll-contain px-6">{children}</div>}
          {footer && <div className="mt-6 flex shrink-0 items-center justify-end gap-2">{footer(() => onClose(false))}</div>}
          {/* Last, so focus lands on the content first. */}
          <button
            type="button"
            aria-label="Close"
            onClick={(e) => onClose(e.detail === 0)}
            className="absolute right-4 top-4 grid size-8 place-items-center rounded-full text-current/50 transition duration-150 hover:bg-current/[0.08] hover:text-current focus-visible:outline-2 focus-visible:outline-current/40 active:scale-90"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
              <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
            </svg>
          </button>
        </motion.div>
      </div>
    </div>,
    container ?? document.body,
  );
}
