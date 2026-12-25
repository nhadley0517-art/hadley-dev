"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { TreeView, type TreeNode } from "@/registry/hadley/tree-view";
import { tap, useAutoplay, wait } from "./_press";

const files = (...names: string[]): TreeNode[] => names.map((name) => ({ id: name, name }));

const data: TreeNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "app", name: "app", children: files("layout.tsx", "page.tsx") },
      { id: "components", name: "components", children: [{ id: "forms", name: "forms", children: files("field.tsx", "select.tsx") }, ...files("button.tsx", "modal.tsx")] },
      { id: "lib", name: "lib", children: files("dates.ts", "utils.ts") },
    ],
  },
  ...files("package.json", "README.md"),
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);

  // Opens folders and picks files, then starts over.
  useAutoplay(async (alive) => {
    for (const name of ["components", "forms", "select.tsx", "forms", "app", "lib", "utils.ts"]) {
      await wait(1300);
      if (!alive()) return;
      await tap(root.current?.querySelector(`[aria-label="${name}"] > div`));
    }
    await wait(1800);
    if (alive()) setRound((r) => r + 1);
  });

  // Tall enough for every folder open at once.
  return (
    <div ref={root} className="h-[460px] w-[280px]">
      <TreeView key={round} className="rounded-[24px] bg-white p-2.5 dark:bg-[#1b2125]" data={data} defaultExpanded={["src", "app"]} defaultSelected="page.tsx" speed={v.speed as number} />
    </div>
  );
}
