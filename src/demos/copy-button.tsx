"use client";

import type { DemoProps } from "@/demos";
import { CopyButton } from "@/registry/hadley/copy-button";

export default function Demo({ values: v }: DemoProps) {
  return (
    <CopyButton
      value="npx shadcn@latest add https://hadley.dev/r/copy-button.json"
      timeout={v.timeout as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
    />
  );
}
