"use client";

import { useEffect, useState } from "react";
import type { DemoProps } from "@/demos";
import { SideNav } from "@/registry/hadley/side-nav";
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
  const [shut, setShut] = useState(v.collapsed as boolean);
  const [hands, setHands] = useState(false);

  // The Collapsed control wins over autoplay.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShut(v.collapsed as boolean);
  }, [v.collapsed]);

  // Folds and unfolds on its own until someone reaches in.
  useEffect(() => {
    if (hands) return;
    const id = setInterval(() => setShut((s) => !s), 2600);
    return () => clearInterval(id);
  }, [hands]);

  return (
    // A fixed stage with the nav centered in it, so it stays centered and grows evenly both ways.
    <div className="flex w-[300px] justify-center" onPointerDownCapture={() => setHands(true)} onKeyDownCapture={() => setHands(true)}>
      <SideNav
        title="Hadley"
        items={items}
        collapsed={shut}
        onCollapsedChange={setShut}
        grain={v.grain as number}
        tone={v.tone as "light" | "dark"}
        stroke={v.stroke as boolean}
      />
    </div>
  );
}
