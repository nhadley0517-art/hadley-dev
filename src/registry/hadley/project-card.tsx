"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const out = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.22, ease: [0.2, 0, 0, 1] } as const;

const tones = {
  light: { card: "bg-white text-[#13181b]", muted: "text-[#13181b]/50", stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]" },
  dark: { card: "bg-[#13181b] text-white", muted: "text-white/50", stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]" },
};

type ProjectCardProps = {
  title: string;
  /** Year, role, client — one short line. */
  meta: string;
  image: string;
  imageAlt?: string;
  href?: string;
  /** Replaces the meta line on hover. */
  cta?: string;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * The image leans in inside its frame; the details come to you.
 * The whole card is a single real link.
 */
export function ProjectCard({
  title,
  meta,
  image,
  imageAlt = "",
  href = "#",
  cta = "View case study",
  tone = "light",
  stroke = false,
  radius = 22,
  className = "",
}: ProjectCardProps) {
  const t = tones[tone];
  const [hot, setHot] = useState(false);
  const inner = Math.max(radius - 8, 4);

  return (
    <a
      href={href}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
      style={{ borderRadius: radius }}
      className={`block w-[300px] max-w-full p-2 text-[13px] outline-none focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] ${t.card} ${stroke ? t.stroke : ""} ${className}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden" style={{ borderRadius: inner }}>
        <motion.img
          src={image}
          alt={imageAlt}
          draggable={false}
          className="size-full object-cover"
          initial={false}
          animate={{ scale: hot ? 1.045 : 1 }}
          transition={out}
        />
        <motion.span
          aria-hidden
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white text-[#13181b]"
          initial={false}
          animate={{ opacity: hot ? 1 : 0, scale: hot ? 1 : 0.8, rotate: hot ? 0 : -45 }}
          transition={out}
        >
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
            <path d="M5 11 11 5M6 5h5v5" />
          </svg>
        </motion.span>
      </div>
      <div className="px-2 pb-1.5 pt-3.5">
        <div>{title}</div>
        <div className="relative mt-0.5 h-5 overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={hot ? "cta" : "meta"}
              className={t.muted}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={ui}
            >
              {hot ? cta : meta}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </a>
  );
}
