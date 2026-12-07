"use client";

import type { DemoProps } from "@/demos";
import { MarkerHighlight } from "@/registry/hadley/marker-highlight";

export default function Demo({ values: v }: DemoProps) {
  const variant = v.variant as "marker" | "underline";
  const duration = (v.duration as number) / 1000;
  return (
    <p key={`${variant}-${duration}`} className="w-[420px] max-w-full text-[24px] leading-[1.35] tracking-[-0.025em] text-ink">
      Most interfaces ask for attention they{" "}
      <MarkerHighlight variant={variant} duration={duration} delay={0.3}>
        haven&apos;t earned
      </MarkerHighlight>
      . Ours speak up only when{" "}
      <MarkerHighlight variant={variant} duration={duration} delay={0.3 + duration}>
        it actually matters
      </MarkerHighlight>
      .
    </p>
  );
}
