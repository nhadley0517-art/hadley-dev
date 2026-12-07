"use client";

import type { DemoProps } from "@/demos";
import { Accordion } from "@/registry/hadley/accordion";

const items = [
  {
    question: "Do I need to install anything else?",
    answer: "Just motion. Each piece is one file with Tailwind classes — no provider, no theme, no config.",
  },
  {
    question: "Can I change the colors?",
    answer: "Everything is in the file. The only token is --signal, and it falls back to orange if you never set it.",
  },
  {
    question: "Is it accessible?",
    answer: "Every piece handles keyboard, focus and screen readers. The notes on each piece list exactly how.",
  },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <Accordion
      items={items}
      defaultOpen={[0]}
      multiple={v.multiple as boolean}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
