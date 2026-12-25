"use client";

import { MotionConfig } from "motion/react";
import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { Toaster, useToasts } from "@/registry/hadley/toast";
import { hover, tap, useAutoplay, wait } from "./_press";

const reports = ["Q3 planning", "Hiring plan", "Launch notes", "Budget draft"];

export default function Demo({}: DemoProps) {
  const { toasts, toast, dismiss } = useToasts();
  const sent = useRef(0);
  const root = useRef<HTMLDivElement>(null);

  function archive() {
    const name = reports[sent.current++ % reports.length];
    toast({
      title: `Archived “${name}”`,
      action: { label: "Undo", onClick: () => toast({ title: `“${name}” is back` }) },
    });
  }

  // Sends three so they stack, points at them to fan them out, then takes one back.
  useAutoplay(async (alive) => {
    await wait(1000);
    for (let i = 0; i < 3; i++) {
      if (!alive()) return;
      await tap(root.current?.querySelector("[data-send]"));
      await wait(650);
    }
    await wait(500);
    const stack = root.current?.querySelector("ol");
    hover(stack, true);
    await wait(1500);
    if (!alive()) return;
    await tap(stack?.querySelector("li button"));
    await wait(1300);
    hover(stack, false);
    await wait(5600);
  });

  return (
    // The site shows demos scaled, and a drag has to be measured in the demo's own pixels.
    <MotionConfig
      transformPagePoint={(p) => {
        const el = root.current;
        const scale = el ? el.getBoundingClientRect().width / el.offsetWidth : 1;
        return { x: p.x / scale, y: p.y / scale };
      }}
    >
      <div ref={root} className="relative flex h-[340px] w-[360px] justify-center pt-4">
        <Button data-send variant="paper" onClick={archive}>
          Archive a report
        </Button>
        <Toaster toasts={toasts} onDismiss={dismiss} className="absolute inset-x-0 bottom-0 mx-auto" />
      </div>
    </MotionConfig>
  );
}
