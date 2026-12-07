"use client";

import type { DemoProps } from "@/demos";
import { WordRotator } from "@/registry/hadley/word-rotator";

export default function Demo({ values: v }: DemoProps) {
  return (
    <p className="text-center text-[34px] font-medium leading-[1.15] tracking-[-0.035em] text-ink">
      <WordRotator
        key={v.effect as string}
        before="Made for"
        words={["designers", "engineers", "tinkerers", "you"]}
        interval={v.interval as number}
        effect={v.effect as "slide" | "blur" | "flip"}
        wordClassName="text-ink-3"
      />
    </p>
  );
}
