"use client";

import { AnimatePresence, motion, type Transition } from "motion/react";
import { useEffect, useEffectEvent, useState } from "react";

const out: Transition = { duration: 0.36, ease: [0.16, 1, 0.3, 1] };
const ui: Transition = { duration: 0.2, ease: [0.2, 0, 0, 1] };
const signal = "var(--signal, #e4572e)";

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
    muted: "text-[#13181b]/50",
    mark: "bg-[#13181b] text-white",
    secondary: "bg-[#13181b]/[0.05] hover:bg-[#13181b]/[0.08]",
    primary: "bg-[#13181b] text-white hover:bg-[#2a2f32]",
    sweep: "bg-white/20",
    focus: "focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_3.5px_rgb(19_24_27/0.4)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
    muted: "text-white/50",
    mark: "bg-white text-[#13181b]",
    secondary: "bg-white/[0.08] hover:bg-white/[0.12]",
    primary: "bg-white text-[#13181b] hover:bg-white/90",
    sweep: "bg-[#13181b]/10",
    focus: "focus-visible:shadow-[0_0_0_2px_#13181b,0_0_0_3.5px_rgb(255_255_255/0.5)]",
  },
};

type Phase = "asking" | "working" | "allowed" | "denied";

type AgentPermissionProps = {
  /** Who is asking. */
  agent: string;
  /** What will happen if you allow it, as a sentence. */
  action: string;
  /** Why it stopped to ask. Keep it to a few words. */
  consequence: string;
  allowLabel?: string;
  denyLabel?: string;
  /** Shown while onAllow is running. */
  workingLabel?: string;
  /** Shown once it's done. */
  allowedLabel?: string;
  deniedLabel?: string;
  /** Return a promise to hold the working state until your action finishes. */
  onAllow?: () => void | Promise<void>;
  onDeny?: () => void;
  /** Seconds until the request denies itself. The countdown shows in the Deny button. */
  expiresIn?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  /** Corner radius in px. */
  radius?: number;
  className?: string;
};

/**
 * The agent stops before anything irreversible and says so in plain words.
 * Only the answer area changes — the question stays exactly where you read it.
 */
export function AgentPermission({
  agent,
  action,
  consequence,
  allowLabel = "Allow",
  denyLabel = "Deny",
  workingLabel = "Working",
  allowedLabel = "Done",
  deniedLabel = "Stopped. Nothing happened.",
  onAllow,
  onDeny,
  expiresIn,
  tone = "light",
  stroke = false,
  radius = 20,
  className = "",
}: AgentPermissionProps) {
  const t = tones[tone];
  const [phase, setPhase] = useState<Phase>("asking");
  const [left, setLeft] = useState(expiresIn);

  const expire = useEffectEvent(() => onDeny?.());

  // Unanswered requests expire into a denial — silence is never consent.
  useEffect(() => {
    if (phase !== "asking" || left == null) return;
    const id = setTimeout(() => {
      if (left > 1) return setLeft(left - 1);
      setPhase("denied");
      expire();
    }, 1000);
    return () => clearTimeout(id);
  }, [left, phase]);

  async function allow() {
    if (phase !== "asking") return;
    setPhase("working");
    await onAllow?.();
    setPhase("allowed");
  }

  function deny() {
    if (phase !== "asking") return;
    setPhase("denied");
    onDeny?.();
  }

  const asking = phase === "asking" || phase === "working";

  return (
    <div
      role="group"
      aria-label={`${agent} is asking to: ${action}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") deny();
      }}
      style={{ borderRadius: radius }}
      className={`w-[320px] max-w-full p-5 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <span className={`grid size-6 shrink-0 place-items-center rounded-[8px] ${t.mark}`} aria-hidden>
          <svg viewBox="0 0 16 16" className="size-3" fill="currentColor">
            <path d="M8 1.5c.3 2.9 1.6 4.2 4.5 4.5v.1C9.6 6.4 8.3 7.7 8 10.6h-.1C7.6 7.7 6.3 6.4 3.4 6.1V6C6.3 5.7 7.6 4.4 7.9 1.5Z" />
            <circle cx="12.5" cy="12" r="1.5" />
          </svg>
        </span>
        <span>{agent}</span>
        <span className={t.muted}>wants to</span>
      </div>

      <p className="mt-4 text-[15px] leading-[22px] tracking-[-0.01em]">{action}</p>

      <p className="mt-1.5 flex items-center gap-2 text-[12.5px]">
        <motion.span
          className="size-1.5 shrink-0 rounded-full"
          animate={{ background: asking ? signal : "currentColor", opacity: asking ? 1 : 0.3 }}
          transition={ui}
        />
        <span className={t.muted}>{consequence}</span>
      </p>

      {/* Only this area changes. */}
      <motion.div className="relative mt-5" initial={false} animate={{ height: asking ? 36 : 20 }} transition={out}>
        <AnimatePresence initial={false} mode="popLayout">
          {asking ? (
            <motion.div
              key="ask"
              className="grid grid-cols-2 gap-2"
              exit={{ opacity: 0, y: -4, filter: "blur(2px)" }}
              transition={ui}
            >
              <button
                type="button"
                onClick={deny}
                disabled={phase !== "asking"}
                className={`h-9 rounded-full outline-none transition-[background-color,opacity,transform] duration-150 active:scale-[0.97] disabled:opacity-40 ${t.secondary} ${t.focus}`}
              >
                {denyLabel}
                {left != null && phase === "asking" && (
                  <span className="ml-1.5 font-mono text-[11px] tabular-nums opacity-50">{left}s</span>
                )}
              </button>
              <button
                type="button"
                onClick={allow}
                className={`relative h-9 overflow-hidden rounded-full outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] ${t.primary} ${t.focus}`}
              >
                {phase === "working" && (
                  <motion.span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-1/2 ${t.sweep}`}
                    initial={{ x: "-100%" }}
                    animate={{ x: "200%" }}
                    transition={{ duration: 1, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }}
                  />
                )}
                <span className="relative inline-grid overflow-hidden">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={phase}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={ui}
                      className="flex items-center justify-center gap-2"
                    >
                      {phase === "working" && (
                        // An arc that runs while the work does — the button is busy, not frozen.
                        <motion.svg
                          viewBox="0 0 16 16"
                          className="size-3.5"
                          fill="none"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                          aria-hidden
                        >
                          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity={0.25} strokeWidth={1.75} />
                          <motion.circle
                            cx="8"
                            cy="8"
                            r="6"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            initial={{ pathLength: 0.15 }}
                            animate={{ pathLength: [0.15, 0.6, 0.15] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                          />
                        </motion.svg>
                      )}
                      {phase === "working" ? workingLabel : allowLabel}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            </motion.div>
          ) : (
            <motion.p
              key="result"
              role="status"
              className={`flex h-5 items-center gap-2 text-[13px] ${phase === "denied" ? t.muted : ""}`}
              initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ ...out, delay: 0.08 }}
            >
              {phase === "allowed" && (
                <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden>
                  <motion.path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut", delay: 0.15 }}
                  />
                </svg>
              )}
              {phase === "allowed" ? allowedLabel : deniedLabel}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
