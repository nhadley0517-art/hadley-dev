"use client";

import { useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { CountBadge } from "@/registry/hadley/count-badge";
import { useAutoplay, wait } from "./_press";

export default function Demo({ values: v }: DemoProps) {
  const [count, setCount] = useState(3);

  // Goes through the places that roll more than one digit, past the max, and back to none.
  useAutoplay(async (alive) => {
    for (const n of [4, 9, 10, 11, 19, 20, 99, 100, 4, 0, 3]) {
      await wait(1000);
      if (!alive()) return;
      setCount(n);
    }
  });

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <CountBadge count={count} kind={v.kind as "signal" | "quiet"} speed={v.speed as number} label={(n) => `${n} unread notifications`}>
        <Button variant="paper" aria-label="Open notifications" onClick={() => setCount(0)} className="size-12 px-0! [&_svg]:size-5!">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
            <path d="M4 11.5V7a4 4 0 0 1 8 0v4.5l1 1.25H3ZM6.5 14h3" />
          </svg>
        </Button>
      </CountBadge>
      <div className="flex">
        <Button variant="quiet" size="sm" disabled={count === 0} onClick={() => setCount((c) => Math.max(0, c - 1))}>
          Read one
        </Button>
        <Button variant="quiet" size="sm" onClick={() => setCount((c) => c + 1)}>
          Add one
        </Button>
      </div>
    </div>
  );
}
