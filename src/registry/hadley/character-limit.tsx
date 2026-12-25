"use client";

import { AnimatePresence, motion, useAnimate, useReducedMotion, type Transition } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Cloud, Sand, type Letter } from "./sand";

const out: Transition = { duration: 0.38, ease: [0.16, 1, 0.3, 1] };
const signal = "var(--signal, #e4572e)";
/** The letters you see and the textarea you type in must wrap the same. */
const type = "whitespace-pre-wrap break-words text-[17px] leading-[26px] tracking-[-0.01em]";
/** A theme change is only a CSS color, so the transition's end tells the canvas to redraw. */
const canvas = "pointer-events-none absolute inset-0 size-full text-[#13181b] transition-[color] duration-75 [image-rendering:pixelated] dark:text-white";

type CharacterLimitProps = {
  limit?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the text once it's posted. The field empties itself. */
  onAction?: (value: string) => void;
  placeholder?: string;
  /** What the button says, before and after. */
  action?: string;
  doneLabel?: string;
  /** Size of one grain of sand, in px. */
  grain?: number;
  /** A faint dither cloud that grows around the button as you near the limit. */
  cloud?: boolean;
  className?: string;
};

/**
 * A composer that keeps a little landscape of what you wrote: every letter pours sand under itself,
 * and past the limit the sand turns the signal color. Posting blows it all toward the button.
 */
export function CharacterLimit({
  limit = 140,
  value,
  defaultValue = "",
  onValueChange,
  onAction,
  placeholder = "What's happening?",
  action = "Post",
  doneLabel = "Posted",
  grain = 3,
  cloud = true,
  className = "",
}: CharacterLimitProps) {
  const id = useId();
  const reduce = !!useReducedMotion();
  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  const chars = useMemo(() => graphemes(text), [text]);
  const count = chars.length;
  const left = limit - count;
  const over = left < 0;
  const near = left <= Math.max(5, Math.round(limit * 0.2));
  const [phase, setPhase] = useState<"idle" | "sending" | "sent">("idle");
  const sending = phase === "sending";
  const can = !over && !!text.trim() && phase === "idle";

  const [card, shake] = useAnimate<HTMLDivElement>();
  const [button, punch] = useAnimate<HTMLButtonElement>();
  const content = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const sandCanvas = useRef<HTMLCanvasElement>(null);
  const cloudCanvas = useRef<HTMLCanvasElement>(null);
  const sand = useRef<Sand>(null);
  const haze = useRef<Cloud>(null);
  const poured = useRef(count);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Letters there from the start appear quietly; only new ones arrive.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
    return () => clearTimeout(timer.current);
  }, []);

  /** Where a letter sits inside the card, undoing any scale on the way up the page. */
  function place(i: number): Letter {
    const el = letters.current[i];
    if (!el || !content.current || !el.textContent?.trim()) return null;
    const letter = el.getBoundingClientRect();
    const box = content.current.getBoundingClientRect();
    const scale = box.width / content.current.offsetWidth || 1;
    return { x: (letter.left - box.left + letter.width / 2) / scale, width: letter.width / scale };
  }

  useEffect(() => {
    const s = new Sand(sandCanvas.current!, band.current!, grain);
    sand.current = s;
    const lay = () => {
      // A new grid starts with the text's sand already in place.
      if (s.measure()) for (let i = 0; i < poured.current; i++) s.pour(place(i), i >= limit, true);
    };
    lay();
    const resize = new ResizeObserver(lay);
    resize.observe(content.current!);
    return () => {
      resize.disconnect();
      s.stop();
    };
  }, [grain, limit]);

  useEffect(() => {
    if (!cloud) return;
    const c = new Cloud(cloudCanvas.current!);
    haze.current = c;
    const resize = new ResizeObserver(c.wake);
    resize.observe(cloudCanvas.current!);
    return () => {
      resize.disconnect();
      c.stop();
      haze.current = null;
    };
  }, [cloud]);

  useEffect(() => {
    if (sand.current) sand.current.still = reduce;
    if (haze.current) haze.current.still = reduce;
  }, [reduce, grain, limit, cloud]);

  useEffect(() => haze.current?.fill(count / limit), [count, limit, cloud]);

  // Typing pours, deleting takes it back.
  useEffect(() => {
    const before = poured.current;
    poured.current = count;
    const s = sand.current;
    if (!s || phase !== "idle") return;
    // Most of a paste lands at once.
    for (let i = before; i < count; i++) s.pour(place(i), i >= limit, i < count - 8);
    for (let i = before - 1; i >= count; i--) s.unpour(i >= limit);
    if (count < before && count <= limit) s.sweepOver();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // Crossing the limit gets one small shake, not one for every letter after.
  const wasOver = useRef(over);
  useEffect(() => {
    if (over && !wasOver.current && !reduce) shake(card.current, { x: [0, -5, 5, -3, 3, 0] }, { duration: 0.38 });
    wasOver.current = over;
  }, [over, reduce, card, shake]);

  function change(next: string) {
    setInner(next);
    onValueChange?.(next);
  }

  function post() {
    if (!can) return;
    setPhase("sending");
    sand.current?.blow();
    haze.current?.blow();
    const after = (ms: number, then: () => void) => {
      timer.current = setTimeout(then, ms);
    };
    // The button takes the hit as the gust arrives, then says it's done.
    after(reduce ? 0 : 480, () => {
      if (!reduce) punch(button.current, { scale: [1, 0.9, 1.05, 1] }, { duration: 0.5 });
      after(reduce ? 0 : 160, () => {
        haze.current?.clear();
        setPhase("sent");
        change("");
        onAction?.(text);
        after(1260, () => setPhase("idle"));
      });
    });
  }

  return (
    <div
      ref={card}
      className={`relative w-[460px] max-w-full overflow-hidden rounded-[28px] bg-white text-[#13181b] dark:bg-[#1b2125] dark:text-white ${className}`}
    >
      {cloud && <canvas ref={cloudCanvas} className={canvas} onTransitionEnd={() => haze.current?.wake()} aria-hidden />}

      <div ref={content} className="relative px-6 pb-4 pt-5">
        <div className="relative">
          {/* What you see: one span per letter, so each can arrive and leave on its own. */}
          <motion.div aria-hidden className={`min-h-[52px] ${type}`} animate={{ y: sending && !reduce ? -10 : 0 }} transition={{ duration: sending ? 0.5 : 0, ease: [0.4, 0, 0.2, 1] }}>
            {chars.map((c, i) => (
              <motion.span
                key={i}
                ref={(el) => {
                  letters.current[i] = el;
                }}
                initial={ready && !reduce ? { opacity: 0, filter: "blur(5px)" } : false}
                animate={sending ? { opacity: 0, filter: "blur(6px)" } : { opacity: 1, filter: "blur(0px)" }}
                transition={sending ? { duration: 0.4, ease: [0.4, 0, 0.2, 1], delay: i * Math.min(0.012, 0.35 / count) } : { duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={i >= limit ? { color: signal } : undefined}
              >
                {c}
              </motion.span>
            ))}
            {/* Gives a trailing line break its line. */}
            {"\u200b"}
          </motion.div>

          {/* What you type into: a real textarea with see-through text. */}
          <textarea
            aria-label={placeholder}
            aria-invalid={over || undefined}
            aria-describedby={`${id}-count`}
            value={text}
            readOnly={sending}
            placeholder={phase === "idle" ? placeholder : ""}
            spellCheck={false}
            onChange={(e) => {
              // Starting the next one ends the "Posted" moment early.
              clearTimeout(timer.current);
              setPhase("idle");
              change(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
              e.preventDefault();
              post();
            }}
            className={`absolute inset-0 size-full resize-none overflow-hidden bg-transparent text-transparent caret-[#13181b] outline-none placeholder:text-[#13181b]/45 dark:caret-white dark:placeholder:text-white/45 ${type}`}
          />
        </div>

        {/* The sand settles here. */}
        <div ref={band} className="mt-4 h-11" aria-hidden />

        <div className="mt-3 flex h-10 items-center justify-between">
          <Count mode={over ? "over" : near ? "near" : "room"} count={count} limit={limit} />
          <button
            ref={button}
            type="button"
            // Leaves the caret in the field, ready for the next one.
            onMouseDown={(e) => e.preventDefault()}
            onClick={post}
            aria-disabled={!can}
            className={`h-10 min-w-24 overflow-hidden rounded-full bg-[#13181b] px-4 text-[13.5px] text-white outline-offset-2 transition duration-150 focus-visible:outline-2 focus-visible:outline-current/40 dark:bg-white dark:text-[#13181b] ${
              can ? "cursor-pointer hover:bg-[#2c3439] active:scale-[0.96] dark:hover:bg-white/85" : phase === "idle" ? "cursor-default opacity-30" : "cursor-default"
            }`}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={phase === "sent" ? "sent" : "post"}
                className="flex items-center justify-center gap-1.5"
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={out}
              >
                {phase === "sent" && (
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.1 }} />
                  </svg>
                )}
                {phase === "sent" ? doneLabel : action}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>

        <canvas ref={sandCanvas} className={`z-10 ${canvas}`} onTransitionEnd={() => sand.current?.wake()} aria-hidden />
      </div>

      <span id={`${id}-count`} className="sr-only" aria-live="polite">
        {phase === "sent" ? doneLabel : over ? `${-left} characters over the limit` : near ? `${left} characters left` : ""}
      </span>
    </div>
  );
}

/** "48 / 140" while there's room, "12 left" near the end, "−3" past it. */
function Count({ mode, count, limit }: { mode: "room" | "near" | "over"; count: number; limit: number }) {
  return (
    <span className="relative flex h-6 items-center overflow-hidden font-mono text-[12px] tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={mode}
          className={`flex items-center gap-1 ${mode === "over" ? "" : "text-[#13181b]/50 dark:text-white/50"}`}
          style={mode === "over" ? { color: signal } : undefined}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={out}
        >
          <Digits text={mode === "room" ? `${count}` : mode === "near" ? `${limit - count}` : `−${count - limit}`} />
          {mode === "room" && ` / ${limit}`}
          {mode === "near" && " left"}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Digits that roll when they change, counted from the right so the ones column stays the ones column. */
function Digits({ text }: { text: string }) {
  return (
    <span className="inline-flex">
      {[...text].map((digit, i) => (
        <span key={text.length - i} className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={digit} initial={{ y: "100%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} exit={{ y: "-100%", opacity: 0 }} transition={{ type: "spring", visualDuration: 0.25, bounce: 0.2 }}>
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/** Splits text into what people see as characters, so an emoji counts as one. */
function graphemes(text: string) {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), (part) => part.segment);
}
