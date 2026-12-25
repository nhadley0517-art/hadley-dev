"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { Button, type ButtonProps } from "@/registry/hadley/button";
import { tap, useAutoplay, wait } from "./_press";

const labels = { soft: "New project", ink: "New project", quiet: "Cancel" };

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const variant = v.variant as keyof typeof labels;

  useAutoplay(async (alive) => {
    await wait(1400);
    if (alive()) await tap(root.current?.querySelector("button"), 220);
  });

  return (
    <div ref={root} className="p-6">
      <Button variant={variant} size={v.size as ButtonProps["size"]} weight={v.weight as number}>
        {variant !== "quiet" && (
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
            <path d="M8 3.5v9M3.5 8h9" />
          </svg>
        )}
        {labels[variant]}
      </Button>
    </div>
  );
}
