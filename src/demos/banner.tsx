"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Banner } from "@/registry/hadley/banner";
import { Button } from "@/registry/hadley/button";
import { tap, useAutoplay, wait } from "./_press";

export default function Demo({ values: v }: DemoProps) {
  const [open, setOpen] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  // Dismisses the notice, then brings it back.
  useAutoplay(async (alive) => {
    await wait(2000);
    if (!alive()) return;
    await tap(root.current?.querySelector("[aria-label=Dismiss]"));
    await wait(1400);
    if (!alive()) return;
    await tap(root.current?.querySelector("[data-back]"));
    await wait(1200);
  });

  return (
    <div ref={root} className="relative h-11 w-[460px]">
      <Banner open={open} onDismiss={() => setOpen(false)} urgent={v.urgent as boolean} action={{ label: "Renew card", onClick: () => setOpen(false) }}>
        Your card expires on December 31.
      </Banner>
      {!open && (
        <div className="absolute inset-0 grid place-items-center transition-opacity delay-200 duration-200 starting:opacity-0">
          <Button data-back variant="quiet" size="sm" onClick={() => setOpen(true)}>
            Show it again
          </Button>
        </div>
      )}
    </div>
  );
}
