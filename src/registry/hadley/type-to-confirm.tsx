"use client";

import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useId, useState } from "react";

const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;
const out = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;
const signal = "var(--signal, #e4572e)";

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    field: "bg-[#13181b]/[0.04]",
    ghost: "text-[#13181b]/22",
    locked: "bg-[#13181b]/[0.06] text-[#13181b]/35",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/50",
    field: "bg-white/[0.06]",
    ghost: "text-white/22",
    locked: "bg-white/[0.08] text-white/35",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type TypeToConfirmProps = {
  /** What has to be typed exactly. Usually the thing being destroyed. */
  phrase: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  doneLabel?: string;
  onConfirm?: () => void | Promise<void>;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * The most friction we have: type the name to prove you mean it. Your letters land
 * on a ghost of the phrase, a wrong one flags itself, and the button unlocks only
 * on an exact match.
 */
export function TypeToConfirm({
  phrase,
  title = "Delete this repository?",
  description = "This permanently removes every file and its history.",
  actionLabel = "Delete repository",
  doneLabel = "Deleted",
  onConfirm,
  tone = "light",
  stroke = false,
  radius = 22,
  className = "",
}: TypeToConfirmProps) {
  const t = tones[tone];
  const id = useId();
  const [value, setValue] = useState("");
  const [phase, setPhase] = useState<"typing" | "working" | "done">("typing");
  const [field, shake] = useAnimate<HTMLLabelElement>();
  const match = value === phrase;
  const wrongAt = [...value].findIndex((c, i) => c !== phrase[i]);

  function onChange(next: string) {
    // A new wrong character gets a small shake, once.
    const bad = [...next].findIndex((c, i) => c !== phrase[i]);
    if (bad !== -1 && bad === next.length - 1 && next.length > value.length) {
      shake(field.current, { x: [0, -3, 3, -2, 0] }, { duration: 0.24 });
    }
    setValue(next.slice(0, phrase.length + 4));
  }

  async function confirm() {
    if (!match || phase !== "typing") return;
    setPhase("working");
    await onConfirm?.();
    setPhase("done");
  }

  return (
    <div style={{ borderRadius: radius }} className={`w-[340px] max-w-full p-6 text-[13px] ${t.card} ${stroke ? t.stroke : ""} ${className}`}>
      <p className="text-[15px] leading-[22px] tracking-[-0.01em]">{title}</p>
      <p className={`mt-1 leading-5 ${t.muted}`}>{description}</p>

      <p className={`mt-5 text-[12px] ${t.muted}`}>
        Type <span className="font-mono text-current">{phrase}</span> to confirm
      </p>
      <label ref={field} htmlFor={id} className={`relative mt-2 block cursor-text rounded-[12px] px-3.5 py-3 font-mono text-[13px] ${t.field}`}>
        {/* The ghost: typed letters sit on top of the phrase they're matching. */}
        <span aria-hidden className="pointer-events-none whitespace-pre">
          {[...phrase].map((c, i) => {
            const typed = value[i];
            const state = typed == null ? "ghost" : typed === c ? "ok" : "bad";
            return (
              <span
                key={i}
                className={`transition-colors duration-150 ${state === "ghost" ? t.ghost : ""}`}
                style={state === "bad" ? { color: signal } : undefined}
              >
                {typed ?? c}
              </span>
            );
          })}
          {value.length > phrase.length && <span style={{ color: signal }}>{value.slice(phrase.length)}</span>}
        </span>
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirm()}
          disabled={phase !== "typing"}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={wrongAt !== -1 || undefined}
          aria-describedby={`${id}-hint`}
          className="absolute inset-0 w-full bg-transparent px-3.5 font-mono text-transparent caret-current outline-none"
        />
      </label>
      <span id={`${id}-hint`} className="sr-only" aria-live="polite">
        {match ? "Matches. You can confirm." : wrongAt !== -1 ? `Character ${wrongAt + 1} doesn't match.` : ""}
      </span>

      <motion.button
        type="button"
        onClick={confirm}
        disabled={!match || phase !== "typing"}
        animate={{ scale: match && phase === "typing" ? [0.98, 1.02, 1] : 1 }}
        transition={{ duration: 0.35, ease: [0.34, 1.45, 0.5, 1] }}
        className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full outline-none transition-colors duration-300 ${match ? "text-white" : t.locked}`}
        style={match ? { background: signal } : undefined}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={phase === "done" ? "done" : match ? "ready" : "locked"}
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={ui}
          >
            {phase === "done" ? (
              <>
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                  <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={out} />
                </svg>
                {doneLabel}
              </>
            ) : (
              <>
                <motion.svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
                  <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
                  {/* The shackle lifts when it unlocks. */}
                  <motion.path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" animate={{ y: match ? -1.5 : 0 }} transition={out} />
                </motion.svg>
                {phase === "working" ? "Deleting…" : actionLabel}
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
