"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const out = { duration: 0.45, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    tick: "bg-[#13181b]",
    tickOff: "bg-[#13181b]/[0.12]",
    inset: "bg-[#13181b]/[0.04]",
    primary: "bg-[#13181b] text-white hover:bg-[#2a2f32]",
    secondary: "bg-[#13181b]/[0.06] hover:bg-[#13181b]/[0.1]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/50",
    tick: "bg-white",
    tickOff: "bg-white/[0.15]",
    inset: "bg-white/[0.06]",
    primary: "bg-white text-[#13181b] hover:bg-white/90",
    secondary: "bg-white/[0.08] hover:bg-white/[0.14]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type AutomatePromptProps = {
  /** The repeated request, e.g. "Archive newsletters older than 30 days". */
  action: string;
  agent?: string;
  /** Approvals before suggesting automation. */
  threshold?: number;
  onApprove?: () => void;
  onAutomate?: () => void;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * Trust, earned in public. Each approval leaves a mark; after enough of them the
 * agent offers to stop asking — and turning it on is always one tap from undone.
 */
export function AutomatePrompt({
  action,
  agent = "Inbox agent",
  threshold = 3,
  onApprove,
  onAutomate,
  tone = "light",
  stroke = false,
  radius = 22,
  className = "",
}: AutomatePromptProps) {
  const t = tones[tone];
  const [count, setCount] = useState(0);
  const [stage, setStage] = useState<"asking" | "offer" | "auto" | "dismissed">("asking");

  function approve() {
    const n = count + 1;
    setCount(n);
    onApprove?.();
    if (n >= threshold && stage === "asking") setTimeout(() => setStage("offer"), 350);
  }

  return (
    <div style={{ borderRadius: radius }} className={`w-[340px] max-w-full p-5 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}>
      <div className="flex items-center justify-between">
        <span className={t.muted}>{agent}</span>
        {/* One mark per approval: the record that justifies the offer. */}
        <span className="flex gap-1" aria-label={`Approved ${count} of ${threshold} times`}>
          {Array.from({ length: threshold }, (_, i) => (
            <motion.span
              key={i}
              className={`h-1.5 w-4 rounded-full ${i < count ? t.tick : t.tickOff}`}
              initial={false}
              animate={{ scaleX: i === count - 1 ? [0.4, 1.15, 1] : 1 }}
              transition={{ duration: 0.4, ease: [0.34, 1.45, 0.5, 1] }}
            />
          ))}
        </span>
      </div>

      <p className="mt-3 text-[15px] leading-[22px] tracking-[-0.01em]">{action}</p>

      <AnimatePresence initial={false} mode="popLayout">
        {stage === "asking" || stage === "dismissed" ? (
          <motion.div key="ask" className="mt-4 flex items-center gap-2" exit={{ opacity: 0, transition: ui }}>
            <button type="button" onClick={approve} className={`h-9 rounded-full px-4 transition-[background-color,transform] active:scale-[0.97] ${t.primary}`}>
              Approve
            </button>
            <span className={`text-[12px] ${t.muted}`}>{count === 0 ? "Asks every time" : `Approved ${count}×`}</span>
          </motion.div>
        ) : (
          <motion.div
            key="offer"
            className={`mt-4 overflow-hidden rounded-[16px] p-4 ${t.inset}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={out}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {stage === "offer" ? (
                <motion.div key="q" exit={{ opacity: 0, y: -6, transition: ui }}>
                  <p className="leading-5">
                    You&apos;ve approved this {count} times. <span className={t.muted}>Let {agent.toLowerCase()} do it without asking?</span>
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStage("auto");
                        onAutomate?.();
                      }}
                      className={`h-8 rounded-full px-3.5 transition-[background-color,transform] active:scale-[0.97] ${t.primary}`}
                    >
                      Automate
                    </button>
                    <button type="button" onClick={() => setStage("dismissed")} className={`h-8 rounded-full px-3.5 transition-colors ${t.secondary}`}>
                      Keep asking
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="auto"
                  className="flex items-center gap-2.5"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={out}
                  role="status"
                >
                  <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z" />
                  </svg>
                  <span className="flex-1">Automated</span>
                  <button type="button" onClick={() => setStage("offer")} className={`text-[12px] underline-offset-2 hover:underline ${t.muted}`}>
                    Undo
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
