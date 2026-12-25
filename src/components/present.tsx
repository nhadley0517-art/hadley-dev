"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { demos, type Values } from "@/demos";
import { Fit } from "./fit";

/**
 * Demo mode: the piece alone, blown up to fill the screen, ready to record.
 * Goes browser-fullscreen when allowed. R resets, B swaps the background, Esc exits.
 */
export function Present({ slug, values, onClose }: { slug: string; values: Values; onClose?: () => void }) {
  const def = demos[slug];
  const Demo = def.Component;
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [white, setWhite] = useState(false);
  const dark = values.tone === "dark";
  const [hint, setHint] = useState(true);

  // Go fullscreen if the browser lets us; leaving fullscreen (Esc) leaves demo mode.
  useEffect(() => {
    const el = root.current;
    if (!onClose || !el?.requestFullscreen) return;
    // Chrome and Edge can hand us Escape in fullscreen, so it closes an open menu before it closes demo mode.
    const keyboard = (navigator as Navigator & { keyboard?: { lock?: (keys: string[]) => Promise<void>; unlock?: () => void } }).keyboard;
    el.requestFullscreen()
      .then(() => keyboard?.lock?.(["Escape"]))
      .catch(() => {});
    const onChange = () => {
      if (!document.fullscreenElement) onClose();
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      keyboard?.unlock?.();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]");
      // The piece used this key itself, like Escape closing its own menu.
      if (e.defaultPrevented) return;
      if (e.key === "Escape") onClose?.();
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "r" || e.key === "R") setRun((r) => r + 1);
      if (e.key === "b" || e.key === "B") setWhite((w) => !w);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // The key hint shows briefly, then gets out of the shot.
  useEffect(() => {
    const id = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(id);
  }, []);

  return (
    <motion.div
      ref={root}
      className={`fixed inset-0 z-[70] transition-colors duration-300 ${dark ? (white ? "dark theme-dark bg-black text-white" : "dark theme-dark bg-[#0b0e10] text-white") : white ? "bg-white" : "bg-tile"}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal
      aria-label="Demo mode"
    >
      <Fit margin={0.72} max={3} phone="hold">
        <Demo key={run} values={values} />
      </Fit>

      {/* No keys to press on a phone, so it gets buttons. */}
      <div className="absolute right-4 top-4 hidden gap-2 pointer-coarse:flex">
        <RoundButton label="Reset" onClick={() => setRun((r) => r + 1)}>
          <path d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71" />
          <path d="M2.5 2.5v2.25h2.25" />
        </RoundButton>
        {onClose && (
          <RoundButton label="Exit demo mode" onClick={onClose}>
            <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
          </RoundButton>
        )}
      </div>

      <AnimatePresence>
        {hint && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center pointer-coarse:hidden"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.3 }}
          >
            <span className="flex items-center gap-3 rounded-full bg-surface px-4 py-2 font-mono text-[11px] text-ink-3">
              <span>
                <Key>R</Key> reset
              </span>
              <span>
                <Key>B</Key> background
              </span>
              {onClose && (
                <span>
                  <Key>Esc</Key> exit
                </span>
              )}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-11 place-items-center rounded-full bg-surface text-ink-2 transition-transform duration-150 active:scale-90">
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return <kbd className="mr-1 rounded-full bg-fill-2 px-1.5 py-0.5 text-ink-2">{children}</kbd>;
}
