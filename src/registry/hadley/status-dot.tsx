"use client";

import { AnimatePresence, motion, type Transition } from "motion/react";

export type Status = "backlog" | "todo" | "progress" | "review" | "done" | "blocked";

const out: Transition = { duration: 0.4, ease: [0.16, 1, 0.3, 1] };
const ui: Transition = { duration: 0.2, ease: [0.2, 0, 0, 1] };
const signal = "var(--signal, #e4572e)";

// How much of the inner pie is filled for each status.
const fillFor: Record<Status, number> = {
  backlog: 0,
  todo: 0,
  progress: 0.5,
  review: 0.75,
  done: 1,
  blocked: 0,
};

export const statusLabel: Record<Status, string> = {
  backlog: "Backlog",
  todo: "Todo",
  progress: "In progress",
  review: "In review",
  done: "Done",
  blocked: "Needs you",
};

const tones = {
  light: {
    chip: "bg-white text-[#13181b]",
    hover: "hover:bg-[#fafafa]",
    ink: "#13181b",
    cut: "#ffffff",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
    focus: "focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)]",
  },
  dark: {
    chip: "bg-[#13181b] text-white",
    hover: "hover:bg-[#1f2427]",
    ink: "#ffffff",
    cut: "#13181b",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
    focus: "focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.6)]",
  },
};

type StatusDotProps = {
  status: Status;
  /** Dot size in px. */
  size?: number;
  /** Show the status name. With a label, the dot sits in a chip. */
  label?: boolean;
  tone?: "light" | "dark";
  stroke?: boolean;
  /** Makes the chip a button — e.g. to advance the status. */
  onClick?: () => void;
  className?: string;
};

/**
 * One shape that fills as work moves forward. It never swaps icons —
 * the ring just becomes more complete. "Needs you" is the only color.
 */
export function StatusDot({
  status,
  size = 14,
  label = true,
  tone = "light",
  stroke = false,
  onClick,
  className = "",
}: StatusDotProps) {
  const t = tones[tone];
  const fill = fillFor[status];
  const blocked = status === "blocked";
  const color = blocked ? signal : t.ink;

  const dot = (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0 overflow-visible">
      <motion.circle
        cx={8}
        cy={8}
        r={6.5}
        strokeWidth={1.5}
        initial={false}
        animate={{
          stroke: color,
          strokeDasharray: status === "backlog" ? "2.4 2.7" : "40.85 0",
          opacity: status === "backlog" ? 0.45 : 1,
        }}
        transition={out}
      />
      <g transform="rotate(-90 8 8)">
        <motion.circle
          cx={8}
          cy={8}
          r={2.5}
          strokeWidth={5}
          initial={false}
          animate={{ pathLength: fill, opacity: fill === 0 ? 0 : 1, stroke: color }}
          transition={out}
        />
      </g>
      <motion.path
        d="M5.4 8.2 7.2 10 10.6 6.3"
        stroke={t.cut}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: status === "done" ? 1 : 0, opacity: status === "done" ? 1 : 0 }}
        transition={{ ...out, delay: status === "done" ? 0.15 : 0 }}
      />
      <AnimatePresence>
        {blocked && (
          <motion.circle
            key="core"
            cx={8}
            cy={8}
            r={2.75}
            fill={signal}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            style={{ transformOrigin: "8px 8px" }}
            transition={out}
          />
        )}
      </AnimatePresence>
    </svg>
  );

  if (!label) {
    return (
      <span role="img" aria-label={statusLabel[status]} className={`inline-flex ${className}`}>
        {dot}
      </span>
    );
  }

  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : { role: "status" })}
      aria-label={onClick ? `Status: ${statusLabel[status]}. Click to advance.` : statusLabel[status]}
      className={`inline-flex h-9 select-none items-center gap-2 rounded-full pl-3 pr-4 text-[13px] outline-none transition-[background-color,transform] duration-150 ${t.chip} ${stroke ? t.stroke : ""} ${
        onClick ? `${t.hover} ${t.focus} active:scale-[0.96] active:duration-300 active:ease-[cubic-bezier(0.34,1.45,0.5,1)]` : ""
      } ${className}`}
    >
      {dot}
      <span className="relative inline-grid overflow-hidden">
        {/* Reserve the widest label so the chip never changes size. */}
        <span className="invisible col-start-1 row-start-1 whitespace-nowrap">In progress</span>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={status}
            className="col-start-1 row-start-1 whitespace-nowrap"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={ui}
          >
            {statusLabel[status]}
          </motion.span>
        </AnimatePresence>
      </span>
    </Tag>
  );
}
