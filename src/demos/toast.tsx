"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { Toaster, useToasts } from "@/registry/hadley/toast";
import { hover, tap, useAutoplay, wait } from "./_press";

const reports = ["Q3 planning", "Hiring plan", "Launch notes"];
const ease = [0.23, 1, 0.32, 1] as const;

/** Archiving takes a report off the list, and Undo puts it back where it was. */
export default function Demo({}: DemoProps) {
  const { toasts, toast, dismiss } = useToasts();
  const [archived, setArchived] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const left = reports.filter((name) => !archived.includes(name));

  function archive(name: string) {
    setArchived((all) => [...all, name]);
    toast({
      title: `Archived “${name}”`,
      action: { label: "Undo", done: `“${name}” is back`, onClick: () => setArchived((all) => all.filter((n) => n !== name)) },
    });
  }

  // Archives two so they stack, points at them to fan them out, then takes the last one back.
  useAutoplay(async (alive) => {
    setArchived([]);
    await wait(1200);
    for (let i = 0; i < 2; i++) {
      if (!alive()) return;
      await tap(root.current?.querySelector("[data-reports] button"));
      await wait(800);
    }
    const stack = root.current?.querySelector("ol");
    hover(stack, true);
    await wait(1100);
    if (!alive()) return;
    await tap(stack?.querySelector("li button"));
    await wait(2600);
    hover(stack, false);
    await wait(5200);
  });

  return (
    // The site shows demos scaled, and a drag has to be measured in the demo's own pixels.
    <MotionConfig
      reducedMotion="user"
      transformPagePoint={(p) => {
        const el = root.current;
        const scale = el ? el.getBoundingClientRect().width / el.offsetWidth : 1;
        return { x: p.x / scale, y: p.y / scale };
      }}
    >
      <div ref={root} className="relative h-[380px] w-[360px] px-2.5 pt-2 text-[13px] text-[#13181b] dark:text-white">
        <ul data-reports>
          <AnimatePresence initial={false}>
            {left.map((name) => (
              <motion.li key={name} initial={{ height: 0, opacity: 0 }} animate={{ height: 58, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.26, ease }}>
                <div className="flex h-13 items-center justify-between rounded-[20px] bg-white pl-5 pr-2.5 dark:bg-[#1b2125]">
                  <span className="truncate font-medium">{name}</span>
                  <Button size="sm" variant="quiet" aria-label={`Archive ${name}`} onClick={() => archive(name)}>
                    Archive
                  </Button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {!left.length && (
          <div className="flex justify-center pt-3 transition-opacity delay-150 duration-200 starting:opacity-0">
            <Button variant="paper" onClick={() => setArchived([])}>
              Bring them all back
            </Button>
          </div>
        )}
        <Toaster toasts={toasts} onDismiss={dismiss} className="absolute inset-x-0 bottom-0 mx-auto" />
      </div>
    </MotionConfig>
  );
}
