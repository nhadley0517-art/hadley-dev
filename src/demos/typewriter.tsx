"use client";

import type { DemoProps } from "@/demos";
import { Typewriter } from "@/registry/hadley/typewriter";

export default function Demo({ values: v }: DemoProps) {
  return (
    <div className="w-[440px] max-w-full text-[28px] font-medium leading-[1.2] tracking-[-0.03em] text-ink">
      <Typewriter
        key={`${v.speed}-${v.hold}`}
        lines={["Hold to delete.", "Undo, for ten seconds.", "Ask before sending, always."]}
        speed={v.speed as number}
        hold={v.hold as number}
      />
    </div>
  );
}
