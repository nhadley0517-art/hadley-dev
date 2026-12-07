"use client";

import type { DemoProps } from "@/demos";
import { Hero } from "@/registry/hadley/hero";

export default function Demo({ values: v }: DemoProps) {
  return (
    <Hero
      announcement={{ tag: "New", text: "Collection 02 is open" }}
      lead="Interfaces that feel"
      words={["considered.", "quiet.", "inevitable.", "yours."]}
      description="Small interactions, decided carefully. One file each — open it, tune it, take it home."
      primary={{ label: "Browse the collection", href: "#" }}
      secondary={{ label: "Read the notes", href: "#" }}
      interval={v.interval as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
