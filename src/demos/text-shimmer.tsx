"use client";

import type { DemoProps } from "@/demos";
import { TextShimmer } from "@/registry/hadley/text-shimmer";

export default function Demo({ values: v }: DemoProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <TextShimmer duration={v.duration as number} spread={(v.spread as number) / 100} className="text-[30px] font-medium tracking-[-0.03em]">
        Thinking it through
      </TextShimmer>
      <TextShimmer duration={(v.duration as number) * 1.2} spread={(v.spread as number) / 100} className="text-[13px]">
        Reading 6 documents…
      </TextShimmer>
    </div>
  );
}
