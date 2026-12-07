"use client";

import type { DemoProps } from "@/demos";
import { ProximityWeight } from "@/registry/hadley/proximity-weight";

export default function Demo({ values: v }: DemoProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <ProximityWeight
        text="Lean closer"
        radius={v.radius as number}
        min={v.min as number}
        max={v.max as number}
        className="text-[56px] leading-none tracking-[-0.04em] text-ink"
      />
      <span className="text-[12px] text-ink-3">Move your pointer across the words</span>
    </div>
  );
}
