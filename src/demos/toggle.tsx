"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { Toggle } from "@/registry/hadley/toggle";
import { tap, useAutoplay, wait } from "./_press";

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);

  useAutoplay(async (alive) => {
    await wait(1300);
    if (alive()) await tap(root.current?.querySelector("button"));
  });

  return (
    <div ref={root} className="grid p-6">
      <Toggle aria-label="Email digests" defaultChecked speed={v.speed as number} />
    </div>
  );
}
