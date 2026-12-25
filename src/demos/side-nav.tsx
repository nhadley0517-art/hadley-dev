"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { SideNav } from "@/registry/hadley/side-nav";
import { hover, tap, useAutoplay, useDemoMode, wait } from "./_press";
import { icons } from "./icons";

const items = [
  { label: "Home", icon: icons.home },
  { label: "Inbox", icon: icons.inbox },
  { label: "Projects", icon: icons.folder },
  { label: "Insights", icon: icons.chart },
  { label: "Team", icon: icons.users },
  { label: "Settings", icon: icons.gear },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const mode = useDemoMode();

  // Goes to a page, folds, looks along the icons, and opens again.
  useAutoplay(async (alive) => {
    const links = root.current!.querySelectorAll("a");
    const toggle = root.current!.querySelector("button");
    await wait(1200);
    if (!alive()) return;
    await tap(links[2]);
    await wait(900);
    if (!alive()) return;
    await tap(toggle);
    await wait(700);
    for (const i of [1, 2, 3, 4]) {
      if (!alive()) return;
      hover(links[i], true, i > 1 ? links[i - 1] : null);
      await wait(650);
    }
    if (!alive()) return;
    hover(links[4], false, root.current);
    await wait(500);
    if (!alive()) return;
    await tap(toggle);
    await wait(900);
    if (alive()) await tap(links[0]);
  });

  return (
    // A fixed width with the nav centered in it, wide enough for the name tags beside it when it's folded.
    <div ref={root} className="flex w-[300px] justify-center py-6">
      <SideNav aria-label="Workspace" items={items} grain={v.grain as number} shortcut={mode === "hands" && "["} />
    </div>
  );
}
