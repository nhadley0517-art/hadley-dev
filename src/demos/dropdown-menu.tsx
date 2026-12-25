"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { DropdownMenu, type MenuItem } from "@/registry/hadley/dropdown-menu";
import { hover, tap, useAutoplay, wait } from "./_press";

const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState("");

  const items: (MenuItem | "separator")[] = [
    { label: "Rename", icon: <I d="M10.5 2.75 13.25 5.5 6 12.75H3.25V10Z" />, shortcut: "F2", onSelect: () => setLast("Renaming the report") },
    { label: "Duplicate", icon: <I d="M5.5 5.5h7.25v7.25H5.5ZM10.25 3.25h-7v7" />, shortcut: "⌘D", onSelect: () => setLast("Made a copy") },
    { label: "Share", icon: <I d="M8 2.5v7.5M5 5.25 8 2.5l3 2.75M3.25 9v3.75h9.5V9" />, onSelect: () => setLast("Shared with the team") },
    "separator",
    { label: "Archive", icon: <I d="M2.75 3.25h10.5v3H2.75ZM3.75 6.25v6.5h8.5v-6.5M6.5 9h3" />, onSelect: () => setLast("Moved to the archive") },
    { label: "Delete", icon: <I d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />, shortcut: "⌫", danger: true, onSelect: () => setLast("Moved to the trash") },
  ];

  // Opens it, moves down the items, and picks one, a different one each time.
  const turn = useRef(0);
  useAutoplay(async (alive) => {
    await wait(1100);
    if (!alive()) return;
    await tap(root.current?.querySelector("[aria-haspopup]"));
    await wait(500);
    const rows = [...(root.current?.querySelectorAll("[role=menuitem]") ?? [])];
    const pick = [1, 3, 2][turn.current++ % 3];
    for (let i = 0; i <= pick; i++) {
      if (!alive()) return;
      hover(rows[i], true, rows[i - 1]);
      await wait(320);
    }
    if (!alive()) return;
    await tap(rows[pick]);
    hover(rows[pick], false);
    await wait(1400);
  });

  return (
    // Previews can't take focus, so a scripted hover lights the item instead.
    <div ref={root} className="flex h-[290px] w-[230px] flex-col items-center gap-3 **:data-hovered:bg-current/7">
      <p className="h-5 text-[12.5px] text-[#13181b]/55 dark:text-white/55" aria-live="polite">
        {last}
      </p>
      <DropdownMenu label="Q3 report" items={items} variant={v.variant as "soft"} align={v.align as "start"} />
    </div>
  );
}
