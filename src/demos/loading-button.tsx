"use client";

import { radiusOf, type DemoProps } from "@/demos";
import { LoadingButton } from "@/registry/hadley/loading-button";

export default function Demo({ values: v }: DemoProps) {
  return (
    <LoadingButton
      onAction={() =>
        new Promise((resolve, reject) =>
          setTimeout(() => (v.fail ? reject(new Error("Network")) : resolve()), v.latency as number),
        )
      }
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={radiusOf(v, 20)}
    />
  );
}
