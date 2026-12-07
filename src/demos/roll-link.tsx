"use client";

import type { DemoProps } from "@/demos";
import { RollLink } from "@/registry/hadley/roll-link";

export default function Demo({ values: v }: DemoProps) {
  return (
    <nav className="flex flex-col items-start gap-1 text-[34px] font-medium tracking-[-0.035em] text-ink">
      {["Work", "About", "Journal", "Contact"].map((l) => (
        <RollLink key={l} href="#" stagger={v.stagger as number} duration={(v.duration as number) / 1000}>
          {l}
        </RollLink>
      ))}
    </nav>
  );
}
