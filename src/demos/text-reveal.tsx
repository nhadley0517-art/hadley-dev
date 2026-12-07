"use client";

import type { DemoProps } from "@/demos";
import { TextReveal } from "@/registry/hadley/text-reveal";

export default function Demo({ values: v }: DemoProps) {
  return (
    <TextReveal
      // Remount on control changes so the new settings play from the start.
      key={`${v.by}-${v.stagger}-${v.blur}`}
      text="Small interactions, decided carefully."
      by={v.by as "word" | "letter"}
      stagger={v.stagger as number}
      blur={v.blur as boolean}
      trigger="mount"
      as="h2"
      className="max-w-[420px] text-center text-[34px] leading-[40px] tracking-[-0.03em] text-ink"
    />
  );
}
