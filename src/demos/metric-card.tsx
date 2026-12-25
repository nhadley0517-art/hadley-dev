"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { MetricCard, type MetricPoint } from "@/registry/hadley/metric-card";
import { SegmentedControl } from "@/registry/hadley/segmented-control";
import { hover, pointer, tap, useAutoplay, wait } from "./_press";

const weeks = ["Sep 28", "Oct 5", "Oct 12", "Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14"];
const revenue = [18.2, 19.1, 18.6, 20.4, 21.8, 21.1, 22.9, 24.2, 23.6, 25.8, 25.1, 27.4];
const ranges = [
  { value: "4", label: "4 weeks" },
  { value: "12", label: "12 weeks" },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState("12");
  const recent: MetricPoint[] = revenue.map((value, i) => ({ label: `Week of ${weeks[i]}`, value })).slice(-Number(range));

  // Runs a finger along the first line, then changes the range and changes it back.
  useAutoplay(async (alive) => {
    await wait(1800);
    const chart = root.current?.querySelector("[role=slider]");
    if (!alive() || !chart) return;
    const r = chart.getBoundingClientRect();
    for (let i = 0; i <= 20; i++) {
      pointer(chart, "pointermove", r.left + (r.width * i) / 20, r.top + r.height / 2);
      await wait(90);
      if (!alive()) return;
    }
    hover(chart, false, root.current);
    for (const i of [0, 1]) {
      await wait(1600);
      if (!alive()) return;
      await tap(root.current?.querySelectorAll("[role=radio]")[i], 100);
    }
  });

  return (
    <div ref={root} className="flex w-[388px] flex-col items-center gap-4 p-6">
      <SegmentedControl aria-label="Range" options={ranges} value={range} onValueChange={setRange} />
      {/* Keyed by speed, so changing it plays the arrival again. */}
      <MetricCard key={v.speed as number} label="Revenue" data={recent} format={(n) => `$${n.toFixed(1)}k`} caption={`Last ${range} weeks`} speed={v.speed as number} />
    </div>
  );
}
