"use client";

import type { DemoProps } from "@/demos";
import { Navbar } from "@/registry/hadley/navbar";

const links = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Journal", href: "#journal" },
  { label: "Contact", href: "#contact" },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <Navbar
      brand="Studio"
      links={links}
      cta={{ label: "Hire us", href: "#hire" }}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      bounce={v.bounce as number}
    />
  );
}
