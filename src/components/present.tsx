"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { demos, type Values } from "@/demos";
import { Fit } from "./fit";

/**
 * Demo mode: the piece alone, blown up to fill the screen, ready to record.
 * Goes browser-fullscreen when allowed. R replays, B swaps the background, Esc exits.
 */
export function Present({ slug, values, onClose }: { slug: string; values: Values; onClose?: () => void }) {
  const def = demos[slug];
  const Demo = def.Component;
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [white, setWhite] = useState(false);
  const [hint, setHint] = useState(true);

  // Go fullscreen if the browser lets us; leaving fullscreen (Esc) leaves demo mode.
  useEffect(() => {
    const el = root.current;
    if (!onClose || !el?.requestFullscreen) return;
    el.requestFullscreen().catch(() => {});
    const onChange = () => {
      if (!document.fullscreenElement) onClose();
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]");
      if (e.key === "Escape" && onClose) {
        e.stopImmediatePropagation();
        onClose();
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "r" || e.key === "R") setRun((r) => r + 1);
      if (e.key === "b" || e.key === "B") setWhite((w) => !w);
    };
    // Capture, so the detail view underneath doesn't also react.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  // The key hint shows briefly, then gets out of the shot.
  useEffect(() => {
    const id = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(id);
  }, []);

  return (
    <motion.div
      ref={root}
      className={`fixed inset-0 z-[70] transition-colors duration-300 ${white ? "bg-white" : "bg-tile"}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal
      aria-label="Demo mode"
    >
      <Fit margin={0.72} max={3}>
        <Demo key={run} values={values} />
      </Fit>

      <AnimatePresence>
        {hint && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.3 }}
          >
            <span className="flex items-center gap-3 rounded-full bg-white px-4 py-2 font-mono text-[11px] text-ink-3">
              <span>
                <Key>R</Key> replay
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

function Key({ children }: { children: React.ReactNode }) {
  return <kbd className="mr-1 rounded-full bg-fill-2 px-1.5 py-0.5 text-ink-2">{children}</kbd>;
}
