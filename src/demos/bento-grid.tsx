"use client";

import type { DemoProps } from "@/demos";
import { BentoGrid } from "@/registry/hadley/bento-grid";

const cells = [
  { title: "Judgment", body: "Friction proportional to consequence.", image: "/art/arch.svg", span: "col-span-2 row-span-1" },
  { title: "Signals", body: "Interruptions that earn it.", span: "row-span-2", image: "/art/column.svg" },
  { title: "Type", body: "Words that arrive, not appear." },
  { title: "Data", body: "Numbers you can read at a glance.", image: "/art/planes.svg" },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <BentoGrid
      cells={cells}
      dim={(v.dim as number) / 100}
      gap={v.gap as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
