"use client";

import { useState } from "react";
import { radiusOf, type DemoProps } from "@/demos";
import { Banner } from "@/registry/hadley/banner";

export default function Demo({ values: v }: DemoProps) {
  const [run, setRun] = useState(0);
  return (
    <div className="h-11 w-[440px] max-w-full">
      <Banner
        key={run}
        label="New"
        actionLabel="See what's new"
        tone={v.tone as "light" | "dark"}
        stroke={v.stroke as boolean}
        radius={radiusOf(v, 24) ?? 999}
        onDismiss={() => setTimeout(() => setRun((r) => r + 1), 1400)}
      >
        12 new pieces in the collection
      </Banner>
    </div>
  );
}
