"use client";

import { useState } from "react";
import type { DemoProps } from "@/demos";
import { BottomSheet } from "@/registry/hadley/bottom-sheet";
import { Button } from "@/registry/hadley/button";
import { pointer, tap, useAutoplay, wait } from "./_press";

const hours = [
  ["Monday to Friday", "7 am to 6 pm"],
  ["Saturday", "8 am to 6 pm"],
  ["Sunday", "8 am to 3 pm"],
];
const reviews = [
  ["Ines", "Quiet upstairs, and there are plugs by the window."],
  ["Jonah", "The cardamom bun sells out by ten."],
  ["Ruth", "Fast even when the line reaches the door."],
];

export default function Demo({ values: v }: DemoProps) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  // Opens a place, pulls it up to read, then flicks it away.
  useAutoplay(
    async (alive) => {
      if (!stage) return wait(50);
      setOpen(false);
      await wait(1000);
      if (!alive()) return;
      await tap(stage.querySelector("[data-open]"));
      await wait(1400);
      const drag = async (by: number) => {
        const sheet = stage.querySelector<HTMLElement>("[role=dialog]");
        const grip = sheet?.firstElementChild?.getBoundingClientRect();
        if (!sheet || !grip) return;
        // A scripted pointer isn't a real one, so it can't be captured.
        sheet.setPointerCapture = () => {};
        const [x, y] = [grip.left + grip.width / 2, grip.top + 8];
        const travel = (by * stage.getBoundingClientRect().height) / stage.offsetHeight;
        pointer(sheet.firstElementChild, "pointerdown", x, y);
        for (let i = 0; i <= 24 && alive(); i++) {
          pointer(sheet, "pointermove", x, y + travel * (1 - (1 - i / 24) ** 2));
          await wait(16);
        }
        pointer(sheet, "pointerup", x, y + travel);
      };
      if (!alive()) return;
      await drag(-190);
      await wait(1700);
      if (!alive()) return;
      await drag(520);
      await wait(1000);
    },
    [stage],
  );

  return (
    // The sheet and its dimmed backdrop reach past this box to the edges of the stage.
    <div ref={setStage} className="relative grid h-[430px] w-[460px] place-items-center text-[#13181b] dark:text-white [&>div]:overflow-visible [&>div>[aria-hidden]:first-child]:inset-[-100vmax]">
      <Button data-open variant="paper" onClick={() => setOpen(true)}>
        Little Owl Coffee
      </Button>

      <BottomSheet open={open} onOpenChange={setOpen} title="Little Owl Coffee" peek={v.peek as number} container={stage}>
        <p className="text-[13px] text-current/60">4 min walk, open until 6 pm</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="ink" onClick={() => setOpen(false)}>Directions</Button>
          <Button variant="soft" aria-pressed={saved} onClick={() => setSaved(!saved)}>
            {saved ? "Saved" : "Save"}
          </Button>
        </div>
        <dl className="mt-7 space-y-1.5 text-[13px]">
          {hours.map(([day, time]) => (
            <div key={day} className="flex justify-between">
              <dt className="text-current/60">{day}</dt>
              <dd className="tabular-nums">{time}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-7 space-y-4 text-[13px] leading-normal">
          {reviews.map(([who, said]) => (
            <li key={who}>
              {said} <span className="text-current/50">{who}</span>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}
