"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

const out = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    choice: "text-[#13181b]/55 hover:bg-[#13181b]/[0.06] hover:text-[#13181b]",
    field: "bg-[#13181b]/[0.04] placeholder:text-[#13181b]/35",
    send: "bg-[#13181b] text-white",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/50",
    choice: "text-white/55 hover:bg-white/[0.08] hover:text-white",
    field: "bg-white/[0.06] placeholder:text-white/35",
    send: "bg-white text-[#13181b]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type FeedbackPromptProps = {
  question?: string;
  /** Asked only after a thumbs down. */
  followUp?: string;
  onFeedback?: (helpful: boolean, comment?: string) => void;
  tone?: "light" | "dark";
  stroke?: boolean;
  className?: string;
};

const THUMB = "M5 7v6.5H3a.5.5 0 0 1-.5-.5V7.5A.5.5 0 0 1 3 7h2Zm0 0 2.5-4.5a1.5 1.5 0 0 1 1.5 1.5V6h3.2a1 1 0 0 1 1 1.2l-1 5.3a1 1 0 0 1-1 .8H5";

/**
 * Asks once, thanks once. A thumbs up says thanks and gets out of the way;
 * a thumbs down opens one small question, because that's where the signal is.
 */
export function FeedbackPrompt({
  question = "Was this helpful?",
  followUp = "What was missing?",
  onFeedback,
  tone = "light",
  stroke = false,
  className = "",
}: FeedbackPromptProps) {
  const t = tones[tone];
  const [stage, setStage] = useState<"ask" | "why" | "thanks">("ask");
  const [picked, setPicked] = useState<boolean | null>(null);
  const [comment, setComment] = useState("");

  // The card eases to whatever its content measures — no layout scaling, no squash.
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function choose(helpful: boolean) {
    setPicked(helpful);
    if (helpful) {
      onFeedback?.(true);
      setTimeout(() => setStage("thanks"), 450);
    } else setStage("why");
  }

  return (
    <motion.div
      initial={false}
      animate={{ height }}
      transition={out}
      style={{ borderRadius: 22 }}
      className={`w-[320px] max-w-full overflow-hidden text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}
    >
      <div ref={inner} className="px-5 py-4">
      <AnimatePresence mode="popLayout" initial={false}>
        {stage === "thanks" ? (
          <motion.p
            key="thanks"
            role="status"
            className="flex h-9 items-center gap-2"
            initial={{ opacity: 0, y: 8, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={out}
          >
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
              <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ ...out, delay: 0.1 }} />
            </svg>
            {picked ? "Thanks — glad it helped." : "Thanks. We'll fix it."}
          </motion.p>
        ) : (
          <motion.div key="ask" exit={{ opacity: 0, y: -6, transition: ui }}>
            <div className="flex h-9 items-center justify-between">
              <span>{question}</span>
              <span className="flex gap-1">
                {[true, false].map((helpful) => {
                  const on = picked === helpful;
                  return (
                    <motion.button
                      key={String(helpful)}
                      type="button"
                      aria-label={helpful ? "Yes" : "No"}
                      aria-pressed={on}
                      onClick={() => choose(helpful)}
                      disabled={stage !== "ask"}
                      whileTap={{ scale: 0.85 }}
                      animate={{ opacity: picked !== null && !on ? 0.3 : 1 }}
                      className={`grid size-9 place-items-center rounded-full outline-none transition-colors ${on ? "" : t.choice}`}
                    >
                      <motion.svg
                        viewBox="0 0 16 16"
                        className="size-4"
                        stroke="currentColor"
                        strokeWidth={1.4}
                        strokeLinejoin="round"
                        style={{ rotate: helpful ? 0 : 180 }}
                        animate={on ? { scale: [1, 1.3, 1], fill: "currentColor", y: helpful ? [0, -3, 0] : [0, 3, 0] } : { fill: "rgba(0,0,0,0)" }}
                        transition={{ duration: 0.4, ease: [0.34, 1.45, 0.5, 1] }}
                        aria-hidden
                      >
                        <path d={THUMB} />
                      </motion.svg>
                    </motion.button>
                  );
                })}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {stage === "why" && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  transition={out}
                  className="overflow-hidden"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onFeedback?.(false, comment);
                    setStage("thanks");
                  }}
                >
                  <div className="pt-3">
                    <textarea
                      autoFocus
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={followUp}
                      rows={2}
                      className={`block w-full resize-none rounded-[12px] px-3 py-2.5 outline-none ${t.field}`}
                    />
                    <div className="mt-2 flex justify-end">
                      <button type="submit" className={`h-8 rounded-full px-3.5 transition-transform active:scale-[0.97] ${t.send}`}>
                        Send
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </motion.div>
  );
}
