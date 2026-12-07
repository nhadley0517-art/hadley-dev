"use client";

import type { DemoProps } from "@/demos";
import { SplitSection } from "@/registry/hadley/split-section";

const items = [
  { title: "One file each", body: "Copy it in and it's yours. No provider, no config.", image: "/art/column.svg" },
  { title: "Tuned, not themed", body: "Every control you see is a real prop.", image: "/art/planes.svg" },
  { title: "Quiet by default", body: "Grayscale, with one color that means: this needs you.", image: "/art/sphere.svg" },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <SplitSection
      eyebrow="Why hadley.dev"
      title="Built to be taken home."
      items={items}
      interval={v.interval as number}
      reverse={v.reverse as boolean}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
