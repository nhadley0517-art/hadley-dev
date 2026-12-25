"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { HoldToDelete } from "@/registry/hadley/hold-to-delete";
import { pointer, tap, useAutoplay, wait } from "./_press";

const files = [
  { name: "Q3 report.pdf", meta: "2.4 MB · Edited 2h ago" },
  { name: "Launch notes.md", meta: "18 KB · Edited yesterday" },
  { name: "Hero render.png", meta: "6.1 MB · Edited Mar 4" },
];

export default function Demo({ values: v }: DemoProps) {
  const [list, setList] = useState(files);
  const root = useRef<HTMLDivElement>(null);
  const duration = v.duration as number;

  // Holds the middle row partway and lets go, then all the way, then undoes it.
  useAutoplay(
    async (alive) => {
      const row = () => root.current?.querySelector("[aria-label='Hold to delete Launch notes.md']");
      await wait(1200);
      if (!alive()) return;
      pointer(row(), "pointerdown");
      await wait(duration * 0.55);
      pointer(row(), "pointerup");
      await wait(1500);
      if (!alive()) return;
      pointer(row(), "pointerdown");
      await wait(duration + 1700);
      if (!alive()) return;
      await tap(root.current?.querySelector("[aria-label^='Undo']"));
      await wait(1800);
    },
    [duration],
  );

  return (
    <div ref={root} className="relative h-[184px] w-[400px]">
      <AnimatePresence initial={false}>
        {list.map((f) => (
          <motion.div key={f.name} className="grid" initial={{ gridTemplateRows: "1fr" }} exit={{ gridTemplateRows: "0fr", opacity: 0 }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1], opacity: { duration: 0.1 } }}>
            <div className="min-h-0">
              <HoldToDelete label={f.name} duration={duration} onDelete={() => setList((all) => all.filter((x) => x.name !== f.name))} className="mb-2">
                <span className="min-w-0">
                  <span className="block truncate">{f.name}</span>
                  <span className="block truncate text-[11.5px] opacity-60">{f.meta}</span>
                </span>
              </HoldToDelete>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      {list.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[13px] text-[#13181b] transition-opacity delay-200 duration-200 starting:opacity-0 dark:text-white">
          <span className="opacity-60">No files left</span>
          <Button variant="soft" size="sm" onClick={() => setList(files)}>
            Restore files
          </Button>
        </div>
      )}
    </div>
  );
}
