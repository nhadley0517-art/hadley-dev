"use client";

import { motion } from "motion/react";
import { useState } from "react";

const out = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: { card: "bg-white text-[#13181b]", muted: "text-[#13181b]/50", stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]" },
  dark: { card: "bg-[#13181b] text-white", muted: "text-white/50", stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]" },
};

type Cell = {
  title: string;
  /** Revealed while the cell is in focus. */
  body: string;
  image?: string;
  /** Grid placement, e.g. "col-span-2" or "row-span-2". */
  span?: string;
  href?: string;
};

type BentoGridProps = {
  cells: Cell[];
  /** Columns in the grid. */
  columns?: number;
  /** How far the other cells step back while one is in focus (0–1). */
  dim?: number;
  gap?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * Point at one cell and the rest step back. The focused cell says a little more,
 * and its picture leans in — attention goes where you put it.
 */
export function BentoGrid({
  cells,
  columns = 3,
  dim = 0.45,
  gap = 8,
  tone = "light",
  stroke = false,
  radius = 22,
  className = "",
}: BentoGridProps) {
  const t = tones[tone];
  const [focus, setFocus] = useState<number | null>(null);

  return (
    <div
      onPointerLeave={() => setFocus(null)}
      style={{ gap, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      className={`grid h-[420px] w-[660px] max-w-full auto-rows-fr text-[13px] ${className}`}
    >
      {cells.map((cell, i) => {
        const on = focus === i;
        const away = focus !== null && !on;
        return (
          <motion.a
            key={cell.title}
            href={cell.href ?? "#"}
            onPointerEnter={() => setFocus(i)}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus(null)}
            animate={{ opacity: away ? 1 - dim : 1, scale: away ? 0.985 : 1 }}
            transition={out}
            style={{ borderRadius: radius }}
            className={`relative flex flex-col justify-end overflow-hidden p-5 outline-none focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] ${cell.span ?? ""} ${t.card} ${stroke ? t.stroke : ""}`}
          >
            {cell.image && (
              <motion.img
                src={cell.image}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-cover"
                animate={{ scale: on ? 1.05 : 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
            {/* The copy is always there, just quieter — focusing a cell never reflows it. */}
            <div
              className={`relative w-full [text-wrap:balance] ${cell.image ? "rounded-[14px] bg-white/85 px-3.5 py-3 text-[#13181b] backdrop-blur-md" : ""}`}
            >
              <div className="leading-5">{cell.title}</div>
              <motion.p
                initial={false}
                animate={{ opacity: on ? 1 : 0.55 }}
                transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
                className={`pt-0.5 leading-5 ${cell.image ? "text-[#13181b]/55" : t.muted}`}
              >
                {cell.body}
              </motion.p>
            </div>
          </motion.a>
        );
      })}
    </div>
  );
}
