"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { LoadingButton } from "@/registry/hadley/loading-button";
import { tap, useAutoplay, wait } from "./_press";

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);

  useAutoplay(async (alive) => {
    await wait(1100);
    if (alive()) await tap(root.current?.querySelector("button"));
    await wait(4000);
  });

  async function save() {
    await wait(1900);
    if (v.outcome === "fails") throw new Error("Offline");
  }

  return (
    <div ref={root}>
      <LoadingButton key={String(v.outcome)} variant={v.variant as "ink"} weight={v.weight as number} onClick={save}>
        Save changes
      </LoadingButton>
    </div>
  );
}
