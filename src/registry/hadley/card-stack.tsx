"use client";

import { animate, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

const tones = {
  light: {
    card: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/50",
    button: "bg-white text-[#13181b]/60 hover:text-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    card: "bg-[#13181b] text-white",
    muted: "text-white/50",
    button: "bg-[#13181b] text-white/60 hover:text-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type Card = { title: string; meta: string; image: string };

type CardStackProps = {
  cards: Card[];
  /** How many cards peek out behind the top one. */
  visible?: number;
  /** 0 = no overshoot, 100 = very springy. */
  bounce?: number;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * A small deck. Throw the top card either way and it slides out, then tucks
 * back in behind the others — nothing vanishes. Click, use the arrows, or swipe.
 */
export function CardStack({
  cards,
  visible = 3,
  bounce = 25,
  tone = "light",
  stroke = false,
  radius = 24,
  className = "",
}: CardStackProps) {
  const t = tones[tone];
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [seen, setSeen] = useState(0);
  const busy = useRef(false);
  const spring = { type: "spring" as const, visualDuration: 0.45, bounce: bounce / 100 };

  // Sends the top card out in a direction; the card itself animates back in behind.
  function next(dir: 1 | -1 = 1) {
    if (busy.current) return;
    busy.current = true;
    setThrow({ id: order[0], dir });
  }

  function prev() {
    if (busy.current) return;
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)]);
    setSeen((s) => (s - 1 + cards.length) % cards.length);
  }

  const [thrown, setThrow] = useState<{ id: number; dir: 1 | -1 } | null>(null);

  function landed() {
    setOrder((o) => [...o.slice(1), o[0]]);
    setSeen((s) => (s + 1) % cards.length);
    setThrow(null);
    busy.current = false;
  }

  return (
    <div className={`flex flex-col items-center gap-6 ${className}`}>
      <div
        role="region"
        aria-roledescription="card stack"
        aria-label={`${cards[order[0]].title}, ${seen + 1} of ${cards.length}`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next(1);
          if (e.key === "ArrowLeft") prev();
        }}
        className="relative h-[340px] w-[272px] outline-none"
      >
        {order.map((idx, depth) => (
          <StackCard
            key={idx}
            card={cards[idx]}
            depth={depth}
            visible={visible}
            total={cards.length}
            top={depth === 0}
            thrown={thrown?.id === idx ? thrown.dir : 0}
            onThrow={next}
            onLanded={landed}
            spring={spring}
            radius={radius}
            className={`${t.card} ${stroke ? t.stroke : ""}`}
            muted={t.muted}
          />
        ))}
      </div>

      <div className="flex items-center gap-1">
        <StepButton label="Previous card" onClick={prev} className={t.button} d="M9.5 4 5.5 8l4 4" />
        <span className={`w-16 text-center font-mono text-[11px] tabular-nums ${t.muted}`}>
          {String(seen + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")}
        </span>
        <StepButton label="Next card" onClick={() => next(1)} className={t.button} d="M6.5 4l4 4-4 4" />
      </div>
    </div>
  );
}

function StackCard({
  card,
  depth,
  visible,
  total,
  top,
  thrown,
  onThrow,
  onLanded,
  spring,
  radius,
  className,
  muted,
}: {
  card: Card;
  depth: number;
  visible: number;
  total: number;
  top: boolean;
  thrown: number;
  onThrow: (dir: 1 | -1) => void;
  onLanded: () => void;
  spring: object;
  radius: number;
  className: string;
  muted: string;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-9, 9]);
  const flying = thrown !== 0;

  const land = useEffectEvent(onLanded);

  // Out to the side, then — now sitting at the back — glide home behind the deck.
  useEffect(() => {
    if (!thrown) return;
    animate(x, thrown * 300, { duration: 0.24, ease: [0.4, 0, 1, 1] }).then(() => {
      land();
      animate(x, 0, { type: "spring", visualDuration: 0.5, bounce: 0.15 });
    });
  }, [thrown, x]);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 600) onThrow(info.offset.x > 0 ? 1 : -1);
    else animate(x, 0, spring);
  }

  const hidden = depth >= visible;

  return (
    <motion.div
      drag={top && !flying ? "x" : false}
      dragMomentum={false}
      onDragEnd={onDragEnd}
      onTap={top && !flying ? () => onThrow(1) : undefined}
      style={{ x, rotate, zIndex: flying ? total + 1 : total - depth, borderRadius: radius }}
      initial={false}
      animate={{
        y: Math.min(depth, visible) * -14,
        scale: 1 - Math.min(depth, visible) * 0.055,
        opacity: hidden ? 0 : 1,
        filter: `brightness(${1 - Math.min(depth, visible - 1) * 0.04})`,
      }}
      transition={spring}
      aria-hidden={!top}
      className={`absolute inset-0 flex origin-bottom touch-pan-y select-none flex-col p-2 ${top ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={card.image} alt="" draggable={false} className="min-h-0 flex-1 object-cover" style={{ borderRadius: Math.max(radius - 8, 4) }} />
      <div className="flex items-baseline justify-between px-2 pb-1.5 pt-3.5 text-[13px]">
        <span>{card.title}</span>
        <span className={`font-mono text-[11px] ${muted}`}>{card.meta}</span>
      </div>
    </motion.div>
  );
}

function StepButton({ label, onClick, className, d }: { label: string; onClick: () => void; className: string; d: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-9 place-items-center rounded-full outline-none transition-[color,transform] active:scale-90 focus-visible:shadow-[0_0_0_2px_rgb(19_24_27/0.3)] ${className}`}
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </button>
  );
}
