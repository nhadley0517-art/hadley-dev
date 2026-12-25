"use client";

import { useRef, useState } from "react";
import { Button } from "@/registry/hadley/button";
import { SwipeList, type SwipeItem } from "@/registry/hadley/swipe-row";
import { pointer, tap, useAutoplay, wait } from "./_press";

const start: SwipeItem[] = [
  { id: "maya", title: "Maya Lin", preview: "Updated the hero, take a look when you can", unread: true },
  { id: "invoice", title: "Invoice #1042", preview: "Paid, $2,400.00 from Studio North" },
  { id: "theo", title: "Theo Park", preview: "Can we move Thursday's review?", unread: true },
  { id: "digest", title: "Weekly digest", preview: "12 new comments across 3 projects" },
];

/** Drags a row sideways by a share of its width, the way a finger would. */
async function swipe(row: HTMLElement | null | undefined, share: number, alive: () => boolean) {
  if (!row) return;
  // A made-up pointer can't be captured.
  row.setPointerCapture = () => {};
  const r = row.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  pointer(row, "pointerdown", x, y);
  for (let i = 1; i <= 14; i++) {
    await wait(28);
    if (!alive()) return;
    pointer(row, "pointermove", x + r.width * share * (1 - (1 - i / 14) ** 2), y);
  }
  await wait(160);
  if (alive()) pointer(row, "pointerup", x + r.width * share, y);
}

export default function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const [inbox, setInbox] = useState(start);

  // Archives a row, takes it back, then marks another read.
  useAutoplay(async (alive) => {
    const row = (i: number) => root.current?.querySelectorAll("li")[i]?.lastElementChild as HTMLElement | null;
    await wait(1200);
    if (!alive()) return;
    await swipe(row(1), -0.55, alive);
    await wait(1700);
    if (!alive()) return;
    await tap(root.current?.querySelector("[data-archived] button"));
    await wait(1300);
    if (!alive()) return;
    await swipe(row(0), 0.5, alive);
    await wait(1800);
    if (alive()) setInbox(start);
  });

  return (
    <div ref={root} className="relative h-[322px] w-[428px] p-6">
      <SwipeList
        aria-label="Inbox"
        items={inbox}
        onArchive={(id) => setInbox((all) => all.filter((m) => m.id !== id))}
        onUnreadChange={(id, unread) => setInbox((all) => all.map((m) => (m.id === id ? { ...m, unread } : m)))}
      />
      {inbox.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[13.5px] text-[#13181b] dark:text-white">
          All caught up
          <Button size="sm" variant="soft" onClick={() => setInbox(start)}>
            Bring them back
          </Button>
        </div>
      )}
    </div>
  );
}
