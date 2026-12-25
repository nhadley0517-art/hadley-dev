"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { SplitButton, type SplitOption } from "@/registry/hadley/split-button";
import { hover, tap, useAutoplay, wait } from "./_press";

const options: SplitOption[] = [
  { value: "all", label: "Run all tests", detail: "248 tests, about two minutes" },
  { value: "failed", label: "Run failed tests", detail: "Only the 3 that failed last time" },
  { value: "changed", label: "Run changed tests", detail: "Just what your branch touched" },
];
const ran: Record<string, string> = { all: "248 tests passed", failed: "3 failed tests passed", changed: "16 changed tests passed" };

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState("");

  // Picks another way to run, then runs it, and does the same with the next.
  const turn = useRef(0);
  useAutoplay(async (alive) => {
    const pick = [1, 2, 0][turn.current++ % 3];
    await wait(1100);
    if (!alive()) return;
    await tap(root.current?.querySelector("[aria-haspopup]"));
    await wait(700);
    const row = root.current?.querySelectorAll("[role=menuitemradio]")[pick];
    if (!alive()) return;
    hover(row, true);
    await wait(350);
    if (!alive()) return;
    await tap(row);
    hover(row, false);
    await wait(800);
    if (!alive()) return;
    await tap(root.current?.querySelector("button"));
    await wait(900);
  });

  return (
    // Previews can't take focus, so a scripted hover lights the item instead.
    <div ref={root} className="flex h-[262px] w-[290px] flex-col items-center gap-3 **:data-hovered:bg-current/7">
      <p className="h-5 text-[12.5px] tabular-nums text-[#13181b]/55 dark:text-white/55" aria-live="polite">
        {last}
      </p>
      <SplitButton options={options} variant={v.variant as "ink"} size={v.size as "md"} onClick={(value) => setLast(ran[value])} />
    </div>
  );
}
