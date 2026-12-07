"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

const out = { duration: 0.35, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    bar: "bg-white text-[#13181b]",
    link: "text-[#13181b]/50 hover:text-[#13181b]",
    sep: "text-[#13181b]/20",
    hover: "bg-[#13181b]/[0.05]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    bar: "bg-[#13181b] text-white",
    link: "text-white/50 hover:text-white",
    sep: "text-white/20",
    hover: "bg-white/[0.08]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type Crumb = { label: string; href: string };

type BreadcrumbsProps = {
  items: Crumb[];
  /** Crumbs shown before the middle collapses into "…". */
  max?: number;
  onNavigate?: (index: number) => void;
  tone?: "light" | "dark";
  stroke?: boolean;
  className?: string;
};

/**
 * Long paths fold their middle into "…" — click it and the hidden steps slide out
 * in place. One faint pill follows your pointer; the page you're on is just ink.
 */
export function Breadcrumbs({ items, max = 3, onNavigate, tone = "light", stroke = false, className = "" }: BreadcrumbsProps) {
  const t = tones[tone];
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const collapse = !expanded && items.length > max;
  // Keep the first crumb and the last (max - 1); fold the rest.
  const folded = collapse ? items.slice(1, items.length - (max - 1)) : [];

  return (
    <nav aria-label="Breadcrumb" className={`inline-flex h-11 items-center rounded-full px-1.5 text-[13px] ${t.bar} ${stroke ? t.stroke : ""} ${className}`}>
      <ol className="flex items-center" onPointerLeave={() => setHover(null)}>
        <AnimatePresence initial={false}>
          {items.map((c, i) => {
            const last = i === items.length - 1;
            if (folded.includes(c)) {
              if (c !== folded[0]) return null;
              return (
                <motion.li key="fold" className="flex items-center" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} transition={out}>
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label={`Show ${folded.length} more: ${folded.map((f) => f.label).join(", ")}`}
                    onPointerEnter={() => setHover(-1)}
                    className={`relative flex h-8 items-center rounded-full px-2.5 outline-none transition-colors ${t.link}`}
                  >
                    {hover === -1 && <motion.span layoutId={`${id}-h`} className={`absolute inset-0 rounded-full ${t.hover}`} transition={out} />}
                    <span className="relative tracking-[0.1em]">…</span>
                  </button>
                  <Sep className={t.sep} />
                </motion.li>
              );
            }
            return (
              <motion.li
                key={c.href}
                className="flex items-center overflow-hidden whitespace-nowrap"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ ...out, delay: expanded ? 0.04 * i : 0 }}
              >
                {last ? (
                  <span aria-current="page" className="flex h-8 items-center px-2.5">
                    {c.label}
                  </span>
                ) : (
                  <>
                    <a
                      href={c.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate?.(i);
                      }}
                      onPointerEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      className={`relative flex h-8 items-center rounded-full px-2.5 outline-none transition-colors ${t.link}`}
                    >
                      {hover === i && <motion.span layoutId={`${id}-h`} className={`absolute inset-0 rounded-full ${t.hover}`} transition={out} />}
                      <span className="relative">{c.label}</span>
                    </a>
                    <Sep className={t.sep} />
                  </>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </nav>
  );
}

function Sep({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-3 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
      <path d="M6 3.5 10.5 8 6 12.5" />
    </svg>
  );
}
