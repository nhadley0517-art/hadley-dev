"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

type Person = { name: string; src?: string };

// Quiet grayscale fills for initials, picked by name so a person keeps their color.
const fills = [
  "bg-[#e4e4e6] text-[#13181b]",
  "bg-[#cfd0d3] text-[#13181b]",
  "bg-[#9a9ca0] text-white",
  "bg-[#13181b] text-white",
  "bg-[#5d6164] text-white",
];

type AvatarStackProps = {
  people: Person[];
  /** How many faces before the +N chip. */
  max?: number;
  /** Avatar size in px. */
  size?: number;
  /** How much each avatar tucks under the previous one, 0–60%. */
  overlap?: number;
  /** Ring color — match whatever the stack sits on. */
  ring?: string;
  /** 0 = no overshoot, 100 = very springy. */
  bounce?: number;
  className?: string;
};

/**
 * Faces sit tucked together until you look closer — hover or focus spreads them,
 * and each one says who it is.
 */
export function AvatarStack({
  people,
  max = 4,
  size = 36,
  overlap = 32,
  ring = "#ffffff",
  bounce = 20,
  className = "",
}: AvatarStackProps) {
  const [spread, setSpread] = useState(false);
  const [named, setNamed] = useState<number | null>(null);
  const shown = people.slice(0, max);
  const rest = people.slice(max);
  const tuck = -(size * overlap) / 100;
  const spring = { type: "spring" as const, visualDuration: 0.35, bounce: bounce / 100 };

  return (
    <div
      role="group"
      aria-label={`${people.length} people: ${people.map((p) => p.name).join(", ")}`}
      className={`flex items-center ${className}`}
      onPointerEnter={() => setSpread(true)}
      onPointerLeave={() => {
        setSpread(false);
        setNamed(null);
      }}
      onFocus={() => setSpread(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setSpread(false);
      }}
    >
      {shown.map((p, i) => (
        <motion.button
          key={p.name}
          type="button"
          aria-label={p.name}
          onPointerEnter={() => setNamed(i)}
          onFocus={() => setNamed(i)}
          initial={false}
          animate={{ marginLeft: i === 0 ? 0 : spread ? 6 : tuck, y: named === i ? -3 : 0 }}
          transition={{ ...spring, delay: spread ? i * 0.025 : 0 }}
          style={{ width: size, height: size, boxShadow: `0 0 0 2px ${ring}`, zIndex: shown.length - i }}
          className="relative shrink-0 rounded-full outline-none focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_3.5px_rgb(19_24_27/0.4)]"
        >
          <Face person={p} size={size} />
          <AnimatePresence>
            {spread && named === i && (
              <motion.span
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 2, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#13181b] px-2.5 py-1 text-[11.5px] text-white"
              >
                {p.name}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      ))}
      {rest.length > 0 && (
        <motion.span
          initial={false}
          animate={{ marginLeft: spread ? 6 : tuck }}
          transition={{ ...spring, delay: spread ? shown.length * 0.025 : 0 }}
          title={rest.map((p) => p.name).join(", ")}
          aria-label={`and ${rest.length} more: ${rest.map((p) => p.name).join(", ")}`}
          style={{ height: size, minWidth: size, boxShadow: `0 0 0 2px ${ring}` }}
          className="relative grid shrink-0 place-items-center rounded-full bg-white px-2 font-mono text-[11px] text-[#13181b]/60"
        >
          +{rest.length}
        </motion.span>
      )}
    </div>
  );
}

function Face({ person, size }: { person: Person; size: number }) {
  const [broken, setBroken] = useState(false);
  const initials = person.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const fill = fills[[...person.name].reduce((a, c) => a + c.charCodeAt(0), 0) % fills.length];

  if (person.src && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={person.src}
        alt=""
        onError={() => setBroken(true)}
        className="size-full rounded-full object-cover"
        draggable={false}
      />
    );
  }
  return (
    <span className={`grid size-full place-items-center rounded-full ${fill}`} style={{ fontSize: size * 0.34 }}>
      {initials}
    </span>
  );
}
