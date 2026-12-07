"use client";

import type { DemoProps } from "@/demos";
import { ProjectCard } from "@/registry/hadley/project-card";

export default function Demo({ values: v }: DemoProps) {
  return (
    <ProjectCard
      title="Cove"
      meta="Field service CRM · 2026"
      image="/art/arch.svg"
      imageAlt="A stone arch in soft light"
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
