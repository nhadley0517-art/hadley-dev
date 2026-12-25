"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { ReorderList, type ReorderItem } from "@/registry/hadley/reorder-list";
import { pointer, useAutoplay, wait } from "./_press";

const start: ReorderItem[] = [
  { id: "pricing", label: "Ship the pricing page", detail: "Due Thursday" },
  { id: "notes", label: "Write release notes", detail: "For 2.4" },
  { id: "review", label: "Review onboarding designs", detail: "With Sam" },
  { id: "login", label: "Fix the login bug", detail: "Blocking 40 people" },
  { id: "plan", label: "Plan next quarter", detail: "Draft by Friday" },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [tasks, setTasks] = useState(start);

  // Drags the urgent task to the top, then puts the list back.
  useAutoplay(async (alive) => {
    await wait(1300);
    const list = root.current?.querySelector("ul");
    const row = [...(list?.children ?? [])].find((el) => el.textContent?.includes("login"));
    if (!alive() || !list || !row) return;
    // A made-up pointer can't be captured, and a preview must never scroll the page.
    list.setPointerCapture = () => {};
    row.scrollIntoView = () => {};
    const r = row.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const travel = r.top - list.getBoundingClientRect().top;
    pointer(row, "pointerdown", x, y);
    for (let i = 1; i <= 24; i++) {
      await wait(28);
      if (!alive()) return;
      pointer(row, "pointermove", x, y - travel * (1 - (1 - i / 24) ** 2));
    }
    await wait(220);
    if (!alive()) return;
    pointer(row, "pointerup", x, y - travel);
    await wait(2600);
    if (alive()) setTasks(start);
  });

  return (
    <div ref={root} className="p-6">
      <ReorderList items={tasks} onReorder={setTasks} weight={v.weight as number} />
    </div>
  );
}
