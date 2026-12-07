"use client";

import type { DemoProps } from "@/demos";
import { Footer } from "@/registry/hadley/footer";

const columns = [
  { title: "Collection", links: ["Judgment", "Signals", "Type", "All works"] },
  { title: "Studio", links: ["About", "Journal", "Contact"] },
  { title: "Elsewhere", links: ["X", "GitHub", "Read.cv"] },
].map((c) => ({ title: c.title, links: c.links.map((label) => ({ label, href: "#" })) }));

export default function Demo({ values: v }: DemoProps) {
  return (
    <Footer
      brand="hadley.dev"
      columns={columns}
      wordmark={v.wordmark ? "hadley" : undefined}
      onSubscribe={() => new Promise((r) => setTimeout(r, 900))}
      backToTop={false}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
