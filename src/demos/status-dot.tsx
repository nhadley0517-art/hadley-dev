"use client";

import { useState } from "react";
import type { DemoProps } from "@/demos";
import { StatusDot, type Status } from "@/registry/hadley/status-dot";

const order: Status[] = ["backlog", "todo", "progress", "review", "done", "blocked"];

export default function Demo({ values: v }: DemoProps) {
  const [i, setI] = useState(2);
  return (
    <StatusDot
      status={order[i]}
      onClick={() => setI((n) => (n + 1) % order.length)}
      size={v.size as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
    />
  );
}
