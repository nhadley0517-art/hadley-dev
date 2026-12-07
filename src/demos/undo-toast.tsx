"use client";

import type { DemoProps } from "@/demos";
import { UndoToast } from "@/registry/hadley/undo-toast";

export default function Demo({ values: v }: DemoProps) {
  return (
    <UndoToast
      open
      loop
      message="Archived “Q3 planning”"
      duration={v.duration as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
    />
  );
}
