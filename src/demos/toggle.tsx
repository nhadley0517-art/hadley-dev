"use client";

import type { DemoProps } from "@/demos";
import { Toggle } from "@/registry/hadley/toggle";

export default function Demo({ values: v }: DemoProps) {
  return (
    <Toggle
      defaultChecked
      size={v.size as "sm" | "md" | "lg"}
      stretch={v.stretch as boolean}
      bounce={v.bounce as number}
    />
  );
}
