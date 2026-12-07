"use client";

import type { DemoProps } from "@/demos";
import { StatCard } from "@/registry/hadley/stat-card";

const series = {
  "7D": [3120, 3290, 3180, 3460, 3390, 3720, 3985],
  "30D": [2410, 2380, 2620, 2550, 2790, 2710, 2980, 3050, 2940, 3210, 3380, 3290, 3520, 3610, 3985],
  "90D": [1650, 1820, 1760, 2040, 1980, 2210, 2350, 2290, 2560, 2710, 2640, 2980, 3150, 3420, 3985],
};

export default function Demo({ values: v }: DemoProps) {
  return (
    <StatCard
      label="Installs"
      series={series}
      defaultRange="30D"
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
