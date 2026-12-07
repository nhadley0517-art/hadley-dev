"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

const tones = {
  light: {
    bar: "bg-white text-[#13181b]",
    link: "text-[#13181b]/55 hover:text-[#13181b]",
    current: "text-white",
    here: "bg-[#13181b]",
    hover: "bg-[#13181b]/[0.05]",
    mark: "bg-[#13181b]",
    cta: "bg-[#13181b]/[0.06] text-[#13181b] hover:bg-[#13181b]/[0.1]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    bar: "bg-[#13181b] text-white",
    link: "text-white/55 hover:text-white",
    current: "text-[#13181b]",
    here: "bg-white",
    hover: "bg-white/[0.08]",
    mark: "bg-white",
    cta: "bg-white/[0.1] text-white hover:bg-white/[0.16]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type NavbarProps = {
  brand?: string;
  links: { label: string; href: string }[];
  active?: string;
  defaultActive?: string;
  onNavigate?: (href: string) => void;
  cta?: { label: string; href: string };
  tone?: "light" | "dark";
  stroke?: boolean;
  /** 0 = no overshoot, 100 = very springy. */
  bounce?: number;
  className?: string;
};

/**
 * Two states that never look alike: a solid pill marks where you are, a faint
 * one glides to where you're pointing. Choosing a link moves the solid pill there.
 */
export function Navbar({
  brand = "Studio",
  links,
  active,
  defaultActive,
  onNavigate,
  cta,
  tone = "light",
  stroke = false,
  bounce = 10,
  className = "",
}: NavbarProps) {
  const t = tones[tone];
  const id = useId();
  const [inner, setInner] = useState(defaultActive ?? links[0]?.href);
  const current = active ?? inner;
  const [hover, setHover] = useState<string | null>(null);
  const spring = { type: "spring" as const, visualDuration: 0.32, bounce: bounce / 100 };

  return (
    <nav
      aria-label="Main"
      className={`flex h-14 items-center gap-6 rounded-full pl-6 pr-2 text-[13.5px] ${t.bar} ${stroke ? t.stroke : ""} ${className}`}
    >
      <a href="#" className="flex items-center gap-2 outline-none">
        <span className={`size-[9px] rounded-full ${t.mark}`} aria-hidden />
        {brand}
      </a>

      <ul className="flex items-center gap-0.5" onPointerLeave={() => setHover(null)}>
        {links.map((l) => {
          const here = l.href === current;
          return (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={here ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  setInner(l.href);
                  onNavigate?.(l.href);
                }}
                onPointerEnter={() => setHover(l.href)}
                onFocus={() => setHover(l.href)}
                onBlur={() => setHover(null)}
                className={`relative flex h-10 items-center rounded-full px-4 outline-none transition-colors duration-200 focus-visible:shadow-[inset_0_0_0_1.5px_currentColor] ${here ? t.current : t.link}`}
              >
                {/* Where you're pointing: faint, and never on top of where you are. */}
                <AnimatePresence>
                  {hover === l.href && !here && (
                    <motion.span
                      layoutId={`${id}-hover`}
                      className={`absolute inset-0 rounded-full ${t.hover}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={spring}
                    />
                  )}
                </AnimatePresence>
                {/* Where you are: solid. */}
                {here && <motion.span layoutId={`${id}-here`} className={`absolute inset-0 rounded-full ${t.here}`} transition={spring} />}
                <span className="relative">{l.label}</span>
              </a>
            </li>
          );
        })}
      </ul>

      {cta && (
        <a href={cta.href} className={`group flex h-10 items-center gap-1.5 rounded-full pl-4 pr-3.5 outline-none transition-colors ${t.cta}`}>
          {cta.label}
          <svg
            viewBox="0 0 16 16"
            className="size-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
          </svg>
        </a>
      )}
    </nav>
  );
}
