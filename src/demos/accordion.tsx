"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { Accordion, type AccordionItem } from "@/registry/hadley/accordion";
import { tap, useAutoplay, wait } from "./_press";

const items: AccordionItem[] = [
  { id: "ship", title: "How long does shipping take?", content: "Two to four days in the US, about a week everywhere else. You get a tracking link the moment it leaves." },
  { id: "return", title: "Can I return something I've used?", content: "Yes, within 30 days. Send it back clean and we refund the full price, minus shipping." },
  { id: "repair", title: "Do you do repairs?", content: "For as long as you own it. Zips and seams are free. For anything bigger we send you a quote first." },
  { id: "gift", title: "Can you wrap it as a gift?", content: "Tick the box at checkout. It comes in plain paper with a card, and no prices on the slip." },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);

  // Opens one question after another, then closes the last.
  useAutoplay(async (alive) => {
    for (const i of [0, 1, 2, 2]) {
      await wait(1500);
      if (!alive()) return;
      await tap(root.current?.querySelectorAll("h3 button")[i]);
    }
  });

  return (
    <div ref={root} className={`w-[400px] ${v.type === "multiple" ? "h-[500px]" : "h-[310px]"}`}>
      <Accordion items={items} type={v.type as "single" | "multiple"} speed={v.speed as number} />
    </div>
  );
}
