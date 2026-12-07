"use client";

import { AnimatePresence, motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

const out = { duration: 0.42, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: { bubble: "bg-white text-[#13181b]", dot: "bg-[#13181b]", muted: "text-[#13181b]/45" },
  dark: { bubble: "bg-[#13181b] text-white", dot: "bg-white", muted: "text-white/45" },
};

type TypingIndicatorProps = {
  /** Who's typing. Two or more read as "Maya and Jonah are typing". */
  names: string[];
  /** When set, the bubble becomes this message. */
  message?: string;
  tone?: "light" | "dark";
  className?: string;
};

/**
 * Three dots that breathe in a wave while someone's writing — then the same bubble
 * eases open into what they said, so the message arrives where you were looking.
 */
export function TypingIndicator({ names, message, tone = "light", className = "" }: TypingIndicatorProps) {
  const t = tones[tone];
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const who =
    names.length === 1 ? `${names[0]} is typing` : names.length === 2 ? `${names[0]} and ${names[1]} are typing` : `${names.length} people are typing`;

  return (
    <div className={`flex flex-col items-start gap-1.5 text-[13.5px] ${className}`}>
      <motion.div
        initial={false}
        animate={box ? { width: box.w, height: box.h } : undefined}
        transition={out}
        className={`overflow-hidden rounded-[20px] rounded-bl-[6px] ${t.bubble}`}
      >
        <div ref={inner} className="w-max max-w-[260px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {message ? (
              <motion.p
                key="message"
                className="px-4 py-2.5 leading-5"
                initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ ...out, delay: 0.12 }}
              >
                {message}
              </motion.p>
            ) : (
              <motion.span key="dots" className="flex h-10 items-center gap-1 px-4" exit={{ opacity: 0, transition: { duration: 0.12 } }} role="status" aria-label={who}>
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className={`size-[7px] rounded-full ${t.dot}`}
                    animate={{ y: [0, -3.5, 0], opacity: [0.3, 0.9, 0.3] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut", delay: i * 0.16 }}
                  />
                ))}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      <AnimatePresence>
        {!message && (
          <motion.span className={`pl-1 text-[11.5px] ${t.muted}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {who}…
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
