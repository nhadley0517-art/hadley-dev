"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { CopyButton } from "@/registry/hadley/copy-button";
import { tap, useAutoplay, useDemoMode, wait } from "./_press";

const COMMAND = "npm install motion";
/** The gallery plays by itself, and must never touch a visitor's clipboard. */
const pretend = async () => {};

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const mine = useDemoMode() === "hands";

  useAutoplay(async (alive) => {
    await wait(1300);
    if (alive()) await tap(root.current?.querySelector("button"));
    await wait(2200);
  });

  return (
    <div ref={root} className="flex h-12 items-center gap-3 rounded-full bg-white pl-5 pr-1 text-[#13181b] dark:bg-[#1b2125] dark:text-white">
      <code className="font-mono text-[12px]">{COMMAND}</code>
      <CopyButton value={COMMAND} aria-label="Copy install command" variant={v.variant as "quiet"} write={mine ? undefined : pretend} />
    </div>
  );
}
