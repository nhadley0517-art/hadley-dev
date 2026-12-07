"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const tones = {
  light: { base: "bg-white text-[#13181b] hover:bg-[#fafafa]", muted: "text-[#13181b]/55", stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]" },
  dark: { base: "bg-[#13181b] text-white hover:bg-[#1f2427]", muted: "text-white/55", stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]" },
};

const HEART = "M8 13.5S2 10 2 5.8A3 3 0 0 1 8 4.5a3 3 0 0 1 6 1.3C14 10 8 13.5 8 13.5Z";

type LikeButtonProps = {
  count?: number;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  /** Particles in the burst. */
  particles?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  className?: string;
};

/**
 * The heart fills with a pop, a ring and a small burst — then the count rolls.
 * Un-liking is quiet: no burst for taking something back.
 */
export function LikeButton({
  count = 128,
  defaultLiked = false,
  onLikedChange,
  particles = 8,
  tone = "light",
  stroke = false,
  className = "",
}: LikeButtonProps) {
  const t = tones[tone];
  const [liked, setLiked] = useState(defaultLiked);
  const [bursts, setBursts] = useState(0);
  const total = count + (liked && !defaultLiked ? 1 : !liked && defaultLiked ? -1 : 0);

  function toggle() {
    const next = !liked;
    setLiked(next);
    if (next) {
      setBursts((b) => b + 1);
      navigator.vibrate?.(8);
    }
    onLikedChange?.(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={`${liked ? "Unlike" : "Like"}, ${total} likes`}
      className={`inline-flex h-10 select-none items-center gap-2 rounded-full pl-3.5 pr-4 text-[13.5px] outline-none transition-[background-color,transform] duration-150 active:scale-95 focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] ${t.base} ${stroke ? t.stroke : ""} ${className}`}
    >
      <span className="relative grid size-4 place-items-center">
        {/* Ring + burst, fresh each time you like. */}
        <AnimatePresence>
          {liked && (
            <motion.span key={`ring-${bursts}`} className="pointer-events-none absolute inset-0" aria-hidden>
              <motion.span
                className="absolute -inset-1.5 rounded-full border-2 border-current"
                initial={{ scale: 0.3, opacity: 0.6 }}
                animate={{ scale: 1.5, opacity: 0, borderWidth: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
              {Array.from({ length: particles }, (_, i) => {
                const a = (i / particles) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 size-1 rounded-full bg-current"
                    initial={{ x: "-50%", y: "-50%", scale: 1, opacity: 1 }}
                    animate={{ x: `calc(-50% + ${Math.cos(a) * 16}px)`, y: `calc(-50% + ${Math.sin(a) * 16}px)`, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
                  />
                );
              })}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.svg
          viewBox="0 0 16 16"
          className="relative size-4"
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinejoin="round"
          initial={false}
          animate={liked ? { scale: [1, 0.6, 1.25, 1], fill: "currentColor" } : { scale: 1, fill: "rgba(0,0,0,0)" }}
          transition={liked ? { duration: 0.45, ease: [0.34, 1.45, 0.5, 1], times: [0, 0.2, 0.6, 1] } : { duration: 0.2 }}
          aria-hidden
        >
          <path d={HEART} />
        </motion.svg>
      </span>

      {/* The count rolls in the direction it moved. */}
      <span className="relative inline-flex overflow-hidden tabular-nums" aria-hidden>
        <AnimatePresence mode="popLayout" initial={false} custom={liked}>
          <motion.span
            key={total}
            custom={liked}
            variants={{
              in: (up: boolean) => ({ y: up ? "100%" : "-100%", opacity: 0 }),
              shown: { y: "0%", opacity: 1 },
              out: (up: boolean) => ({ y: up ? "-100%" : "100%", opacity: 0 }),
            }}
            initial="in"
            animate="shown"
            exit="out"
            transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }}
            className={liked ? "" : t.muted}
          >
            {total.toLocaleString("en-US")}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
