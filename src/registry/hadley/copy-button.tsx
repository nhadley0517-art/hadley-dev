"use client";

import { AnimatePresence, motion, useAnimate, type Transition } from "motion/react";
import { useEffect, useRef, useState } from "react";

const out: Transition = { duration: 0.28, ease: [0.16, 1, 0.3, 1] };
const swap = {
  initial: { opacity: 0, scale: 0.5, filter: "blur(2px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.5, filter: "blur(2px)" },
};

const tones = {
  light: {
    base: "bg-white text-[#13181b] hover:bg-[#fafafa]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
    focus: "focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)]",
  },
  dark: {
    base: "bg-[#13181b] text-white hover:bg-[#1f2427]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
    focus: "focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.6)]",
  },
};

type CopyButtonProps = {
  /** Text written to the clipboard. */
  value: string;
  tone?: "light" | "dark";
  stroke?: boolean;
  /** How long "Copied" holds, in ms. */
  timeout?: number;
  onCopy?: (value: string) => void;
  className?: string;
};

/**
 * Copy → Copied. "Cop" never moves; only the ending changes,
 * and the button eases to its new width.
 */
export function CopyButton({
  value,
  tone = "light",
  stroke = false,
  timeout = 1600,
  onCopy,
  className = "",
}: CopyButtonProps) {
  const t = tones[tone];
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const [scope, shake] = useAnimate<HTMLButtonElement>();
  const [widths, setWidths] = useState<[number, number]>([0, 0]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const short = useRef<HTMLSpanElement>(null);
  const long = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const measure = () => setWidths([short.current?.offsetWidth ?? 0, long.current?.offsetWidth ?? 0]);
    measure();
    document.fonts?.ready.then(measure);
    return () => clearTimeout(timer.current);
  }, []);

  async function copy() {
    const ok = await writeClipboard(value);
    clearTimeout(timer.current);
    if (!ok) {
      // Say it didn't work instead of pretending it did.
      setFailed(true);
      shake(scope.current, { x: [0, -3, 3, -2, 2, 0] }, { duration: 0.32 });
      timer.current = setTimeout(() => setFailed(false), timeout);
      return;
    }
    setFailed(false);
    onCopy?.(value);
    setCopied(true);
    timer.current = setTimeout(() => setCopied(false), timeout);
  }

  return (
    <button
      ref={scope}
      type="button"
      onClick={copy}
      className={`relative inline-flex h-9 select-none items-center gap-2 rounded-full pl-3.5 pr-4 text-[13px] outline-none transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.96] active:duration-300 active:ease-[cubic-bezier(0.34,1.45,0.5,1)] ${t.base} ${stroke ? t.stroke : ""} ${t.focus} ${className}`}
    >
      <span className="relative size-3.5" aria-hidden>
        <AnimatePresence initial={false}>
          {copied ? (
            <motion.svg key="check" viewBox="0 0 16 16" className="absolute inset-0 size-3.5" {...swap} transition={out}>
              <motion.path
                d="M3.5 8.5 6.5 11.5 12.5 4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3, ease: "easeOut", delay: 0.05 }}
              />
            </motion.svg>
          ) : (
            <motion.svg
              key="copy"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.4}
              className="absolute inset-0 size-3.5"
              {...swap}
              transition={out}
            >
              <rect x="5.25" y="5.25" width="8.5" height="8.5" rx="2" />
              <path d="M10.75 3.5A1.5 1.5 0 0 0 9.25 2h-5.5A1.75 1.75 0 0 0 2 3.75v5.5a1.5 1.5 0 0 0 1.5 1.5" />
            </motion.svg>
          )}
        </AnimatePresence>
      </span>

      <span className="inline-flex" aria-hidden>
        <span>Cop</span>
        <motion.span
          className="relative inline-flex overflow-hidden"
          initial={false}
          animate={{ width: widths[copied ? 1 : 0] || "auto" }}
          transition={out}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={copied ? "ied" : "y"}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={out}
            >
              {copied ? "ied" : "y"}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </span>

      {/* Measures both endings so the width can ease between them. */}
      <span aria-hidden className="pointer-events-none invisible absolute">
        <span ref={short}>y</span>
        <span ref={long}>ied</span>
      </span>

      <span className="sr-only">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : failed ? "Couldn't copy" : ""}
      </span>

      {/* Failure replaces the label entirely, so it can't be mistaken for success. */}
      <AnimatePresence>
        {failed && (
          <motion.span
            aria-hidden
            className={`absolute inset-0 flex items-center justify-center rounded-full ${t.base}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={out}
          >
            Failed
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/** Clipboard API first; a hidden textarea when it's blocked (iframes, http, older Safari). */
async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      el.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
