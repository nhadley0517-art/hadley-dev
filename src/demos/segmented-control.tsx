"use client";

import { useRef } from "react";
import { radiusOf, type DemoProps } from "@/demos";
import { SegmentedControl } from "@/registry/hadley/segmented-control";
import { tap, useAutoplay, wait } from "./_press";

const options = [
  { value: "work", label: "Selected work" },
  { value: "play", label: "Playground" },
  { value: "writing", label: "Writing" },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);

  useAutoplay(async (alive) => {
    for (const i of [1, 2, 0]) {
      await wait(1300);
      if (!alive()) return;
      await tap(root.current?.querySelectorAll("[role=radio]")[i], 100);
    }
  });

  return (
    <div ref={root} className="p-6">
      <SegmentedControl aria-label="Section" options={options} defaultValue="work" bounce={v.bounce as number} radius={radiusOf(v, 20) ?? 999} />
    </div>
  );
}
