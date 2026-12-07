"use client";

import type { DemoProps } from "@/demos";
import { CardStack } from "@/registry/hadley/card-stack";

const cards = [
  { title: "Arch", meta: "No. 01", image: "/art/arch.svg" },
  { title: "Sphere", meta: "No. 02", image: "/art/sphere.svg" },
  { title: "Planes", meta: "No. 03", image: "/art/planes.svg" },
  { title: "Column", meta: "No. 04", image: "/art/column.svg" },
  { title: "Arch, later", meta: "No. 05", image: "/art/arch.svg" },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <div className="pt-8">
      <CardStack
        cards={cards}
        bounce={v.bounce as number}
        tone={v.tone as "light" | "dark"}
        stroke={v.stroke as boolean}
        radius={v.radius as number}
      />
    </div>
  );
}
