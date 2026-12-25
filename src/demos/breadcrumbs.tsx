"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Breadcrumbs } from "@/registry/hadley/breadcrumbs";
import { Button } from "@/registry/hadley/button";
import { tap, useAutoplay, wait } from "./_press";

type Folders = { [name: string]: Folders };

const drive: Folders = {
  Studio: {
    Clients: {
      "Fern & Co": {
        Branding: { Logos: { Final: {}, Drafts: {} }, Colors: {}, Type: {} },
        Website: { Wireframes: {}, Photos: { Selects: {}, Raw: {} } },
        Invoices: {},
      },
      "Harbor Cafe": { Menus: { Spring: {}, Winter: {} }, Signage: {} },
    },
    Templates: { Proposals: {}, Contracts: {} },
    Archive: { "2025": {}, "2024": {} },
  },
};

const start = ["Studio", "Clients", "Fern & Co", "Branding", "Logos"];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState(start);
  const folders = Object.keys(path.reduce((folder, name) => folder[name], drive));

  // Goes one deeper, then jumps back up through the hidden levels.
  useAutoplay(async (alive) => {
    const find = (selector: string) => root.current?.querySelector(selector);
    setPath(start);
    await wait(1500);
    if (!alive()) return;
    await tap(find("[data-folder]"));
    await wait(1300);
    if (!alive()) return;
    await tap(find("[aria-expanded]"));
    await wait(1300);
    if (!alive()) return;
    await tap(find("nav ul li:nth-child(2) button"));
    await wait(1500);
  });

  return (
    <div ref={root} className="flex h-[190px] min-w-[320px] flex-col items-center gap-3 pt-14 text-[#13181b] dark:text-white">
      <div className="max-w-full rounded-full bg-white px-5 py-2 dark:bg-[#1b2125]" style={{ width: v.room as number }}>
        <Breadcrumbs items={path.map((label) => ({ label }))} onNavigate={(i) => setPath(path.slice(0, i + 1))} />
      </div>
      {/* Somewhere to go, so the trail can grow as well as shrink. */}
      <div className="flex h-8">
        {folders.map((name) => (
          <Button key={name} data-folder variant="quiet" size="sm" onClick={() => setPath([...path, name])}>
            {name}
          </Button>
        ))}
      </div>
    </div>
  );
}
