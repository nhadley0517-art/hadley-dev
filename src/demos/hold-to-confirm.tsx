"use client";

import { radiusOf, type DemoProps } from "@/demos";
import { HoldToConfirm } from "@/registry/hadley/hold-to-confirm";

export default function Demo({ values: v }: DemoProps) {
  return (
    <HoldToConfirm
      resetAfter={1800}
      duration={v.duration as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={radiusOf(v, 20)}
    />
  );
}
