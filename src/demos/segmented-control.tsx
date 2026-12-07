"use client";

import { radiusOf, type DemoProps } from "@/demos";
import { SegmentedControl } from "@/registry/hadley/segmented-control";

const options = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <SegmentedControl
      options={options}
      defaultValue="week"
      bounce={v.bounce as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={radiusOf(v, 20)}
    />
  );
}
