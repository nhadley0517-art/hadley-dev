"use client";

import { motion, useMotionValue, useSpring } from "motion/react";

const variants = {
  light: {
    primary: "bg-[#13181b] text-white hover:bg-[#2a2f32]",
    secondary: "bg-white text-[#13181b] hover:bg-[#fafafa]",
    ghost: "text-[#13181b]/65 hover:bg-[#13181b]/[0.05] hover:text-[#13181b]",
    destructive: "text-white",
  },
  dark: {
    primary: "bg-white text-[#13181b] hover:bg-white/90",
    secondary: "bg-[#13181b] text-white hover:bg-[#1f2427]",
    ghost: "text-white/65 hover:bg-white/[0.08] hover:text-white",
    destructive: "text-white",
  },
};

const sizes = {
  sm: "h-8 px-3.5 text-[12.5px] gap-1.5",
  md: "h-10 px-4.5 text-[13.5px] gap-2",
  lg: "h-12 px-6 text-[15px] gap-2.5",
};

const glyphs = {
  arrow: "M3.5 8h9M9 4.5 12.5 8 9 11.5",
  plus: "M8 3.5v9M3.5 8h9",
  external: "M5.5 10.5l5-5M6 5.5h4.5V10",
};

type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"> & {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  size?: keyof typeof sizes;
  icon?: keyof typeof glyphs;
  /** Follows the pointer a little while hovered. 0 = off. */
  magnetic?: number;
  /** How far it sinks when pressed, 0–10. */
  depth?: number;
  tone?: "light" | "dark";
  radius?: number;
};

/**
 * The plain button, done properly: it sinks under a press and rebounds on release,
 * its icon nudges toward where it's going, and — if you want — it leans toward
 * your pointer before you even click.
 */
export function Button({
  variant = "primary",
  size = "md",
  icon,
  magnetic = 0,
  depth = 4,
  tone = "light",
  radius,
  className = "",
  children,
  style,
  ...props
}: ButtonProps) {
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });

  function onMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!magnetic) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * magnetic);
    y.set(((e.clientY - r.top) / r.height - 0.5) * magnetic * 0.6);
  }

  return (
    <motion.button
      type="button"
      {...props}
      onPointerMove={onMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 1 - depth / 100 }}
      transition={{ type: "spring", visualDuration: 0.25, bounce: 0.45 }}
      style={{
        x,
        y,
        borderRadius: radius ?? 999,
        ...(variant === "destructive" ? { background: "var(--signal, #e4572e)" } : {}),
        ...style,
      }}
      className={`group inline-flex select-none items-center justify-center whitespace-nowrap outline-none transition-[background-color,color,opacity] duration-150 focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] disabled:pointer-events-none disabled:opacity-40 ${sizes[size]} ${variants[tone][variant]} ${className}`}
    >
      {children}
      {icon && (
        <svg
          viewBox="0 0 16 16"
          className={`size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            icon === "arrow" ? "group-hover:translate-x-0.5" : icon === "plus" ? "group-hover:rotate-90" : "group-hover:-translate-y-px group-hover:translate-x-px"
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d={glyphs[icon]} />
        </svg>
      )}
    </motion.button>
  );
}
