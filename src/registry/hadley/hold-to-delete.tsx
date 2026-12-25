"use client";

import { useEffect, useRef, useState } from "react";

const trash = (
  <svg viewBox="0 0 16 16" className="size-4 overflow-visible" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2.75 4.25h10.5M6.25 4.25V2.75h3.5v1.5" className="origin-[13.25px_4.25px] transition-transform duration-200 ease-out group-data-[state=holding]:rotate-24 motion-reduce:rotate-0!" />
    <path d="M4 4.25l.6 8.6a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-8.6M6.75 7v4M9.25 7v4" />
  </svg>
);

export type HoldToDeleteProps = {
  /** The row's content. It's drawn twice, so keep it to text and icons. */
  children: React.ReactNode;
  /** The item's name, for screen readers and the undo line. */
  label: string;
  /** The action in words: "delete", "sign out". */
  verb?: string;
  /** What the undo line says. */
  done?: string;
  icon?: React.ReactNode;
  /** How long the hold takes, in ms. */
  duration?: number;
  /** How long Undo stays, in ms. */
  undoFor?: number;
  /** Called once Undo has passed: remove the item here. Unmounting before that keeps it. */
  onDelete?: () => void;
  /** True when the hold completes, false if it's undone. */
  onPendingChange?: (pending: boolean) => void;
  className?: string;
};

/** A row you hold to delete. Color pours across it from the icon, drains back if you let go early, and leaves an Undo. */
export function HoldToDelete({
  children,
  label,
  verb = "delete",
  done = `Deleted ${label}`,
  icon = trash,
  duration = 1200,
  undoFor = 5000,
  onDelete,
  onPendingChange,
  className = "",
}: HoldToDeleteProps) {
  const [state, setState] = useState<"idle" | "holding" | "deleted" | "gone">("idle");
  const row = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const pour = useRef<Animation>(null);
  const callbacks = useRef({ onDelete, onPendingChange });
  useEffect(() => {
    callbacks.current = { onDelete, onPendingChange };
  });

  // One timeline does it all: forward while held, backward to drain or undo. It starts as a circle around the icon.
  useEffect(() => {
    const animation = fill.current!.animate(
      [
        { clipPath: "inset(6px 6px 6px calc(100% - 50px) round 22px)", opacity: 0 },
        { opacity: 1, offset: 0.06 },
        { clipPath: "inset(6px 6px 6px 6px round 22px)", offset: 0.95 },
        { clipPath: "inset(0px 0px 0px 0px round 20px)", opacity: 1 },
      ],
      { duration, fill: "both" },
    );
    animation.pause();
    animation.onfinish = () => {
      if (animation.playbackRate < 0) return;
      setState("deleted");
      callbacks.current.onPendingChange?.(true);
    };
    pour.current = animation;
    return () => animation.cancel();
  }, [duration]);

  useEffect(() => {
    if (state !== "deleted") return;
    const id = setTimeout(() => {
      setState("gone");
      callbacks.current.onDelete?.();
    }, undoFor);
    return () => clearTimeout(id);
  }, [state, undoFor]);

  function hold() {
    pour.current!.playbackRate = 1;
    pour.current!.play();
    setState("holding");
  }

  function release() {
    if (state !== "holding" || pour.current!.playState !== "running") return;
    pour.current!.playbackRate = -2;
    setState("idle");
  }

  function undo() {
    pour.current!.playbackRate = -2;
    pour.current!.play();
    setState("idle");
    onPendingChange?.(false);
    row.current?.focus();
  }

  const deleted = state === "deleted" || state === "gone";
  const content = (
    <span className="flex h-14 items-center gap-3 pl-5 pr-[21px]">
      <span className="flex min-w-0 flex-1 items-center gap-3">{children}</span>
      <span className="shrink-0 text-xs opacity-0 transition-opacity duration-150 group-hover:opacity-60 group-focus-visible:opacity-60 group-data-[state=holding]:opacity-100">
        Hold to {verb}
      </span>
      {icon}
    </span>
  );

  return (
    <div className={`relative text-[13px] text-[#13181b] dark:text-white ${className}`}>
      <button
        ref={row}
        type="button"
        data-state={state}
        aria-label={`Hold to ${verb} ${label}`}
        aria-hidden={deleted}
        tabIndex={deleted ? -1 : 0}
        onPointerDown={(e) => e.button === 0 && hold()}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onBlur={release}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!e.repeat) hold();
          } else if (e.key === "Escape" && state === "holding") {
            e.preventDefault();
            release();
          }
        }}
        onKeyUp={release}
        className="group relative block w-full touch-pan-y select-none rounded-[20px] bg-white text-left outline-offset-2 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-current/40 data-[state=deleted]:opacity-0 data-[state=gone]:opacity-0 dark:bg-[#1b2125]"
      >
        {content}
        {/* The same row in white, cut to the pour, so text changes color exactly where it passes. */}
        <span ref={fill} aria-hidden className="absolute inset-0 bg-[var(--signal,#e4572e)] text-white opacity-0">
          {content}
        </span>
      </button>

      <div role="status">
        {deleted && (
          <div className="absolute inset-0 flex items-center justify-between gap-3 rounded-[20px] bg-current/[0.05] pl-4 pr-3 transition-opacity delay-100 duration-150 starting:opacity-0">
            <span className="truncate opacity-60">{done}</span>
            {state === "deleted" && (
              <button
                type="button"
                autoFocus
                aria-label={`Undo ${verb} ${label}`}
                onClick={undo}
                // The key that held the row is still down when focus lands here: it mustn't undo.
                onKeyDown={(e) => e.repeat && e.preventDefault()}
                className="h-8 shrink-0 rounded-full px-3 font-medium transition-colors hover:bg-current/[0.08] focus-visible:outline-2 focus-visible:outline-current/40"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
