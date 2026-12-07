"use client";

import type { DemoProps } from "@/demos";
import { Testimonials } from "@/registry/hadley/testimonials";

const items = [
  {
    quote: "The first component library where I read the source for fun. Every file teaches you something.",
    name: "Maya Chen",
    role: "Design engineer",
  },
  { quote: "Hold to Confirm replaced three modals in our app. Nobody has deleted the wrong thing since.", name: "Jonah Park", role: "Product lead" },
  { quote: "Quiet in the best way. It never asks for attention it hasn't earned.", name: "Ari Stone", role: "Designer" },
];

export default function Demo({ values: v }: DemoProps) {
  return (
    <Testimonials
      items={items}
      interval={v.interval as number}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
