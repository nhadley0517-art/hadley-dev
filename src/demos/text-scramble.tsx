"use client";

import type { DemoProps } from "@/demos";
import { TextScramble } from "@/registry/hadley/text-scramble";

const lines = ["Signal acquired", "Room 09 / Type", "Hover to decode"];

export default function Demo({ values: v }: DemoProps) {
  return (
    <div className="flex flex-col items-start gap-3 font-mono text-[22px] tracking-[-0.01em] text-ink">
      {lines.map((l, i) => (
        <TextScramble
          key={`${l}-${v.duration}`}
          text={l}
          trigger={i === 0 ? "mount" : "hover"}
          duration={v.duration as number}
          className={i === 0 ? "" : "text-ink-3 transition-colors hover:text-ink"}
        />
      ))}
    </div>
  );
}
