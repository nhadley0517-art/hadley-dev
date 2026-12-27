"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { ExpandingSearch } from "@/registry/hadley/expanding-search";
import { focus, key, tap, typeInto, useAutoplay, useDemoMode, wait } from "./_press";

const people = [
  { name: "Amara Osei", team: "Design" },
  { name: "Ben Castillo", team: "Support" },
  { name: "Dana Whitlock", team: "Finance" },
  { name: "Elif Demir", team: "Engineering" },
  { name: "Marcus Bell", team: "Sales" },
  { name: "Mei Tanaka", team: "Engineering" },
  { name: "Milo Brandt", team: "Design" },
  { name: "Priya Nair", team: "Engineering" },
  { name: "Sam Murray", team: "Support" },
];
const items = people.map((p) => ({ id: p.name, label: p.name, hint: p.team }));

export default function Demo({ values: v }: DemoProps) {

  const root = useRef<HTMLDivElement>(null);
  const mode = useDemoMode();

  useAutoplay(async (alive) => {
    const input = root.current?.querySelector("input");
    const button = (name: string) => root.current?.querySelector(`button[aria-label="${name}"]`);
    await wait(1100);
    if (!alive()) return;
    await tap(input);
    await wait(1000);
    if (!alive()) return;
    typeInto(input, "m");
    await wait(1000);
    if (!alive()) return;
    key(input, "ArrowDown");
    await wait(600);
    if (!alive()) return;
    key(input, "Enter");
    await wait(1600);
    if (!alive()) return;
    await tap(button("Clear"));
    await wait(900);
    if (!alive()) return;
    focus(input, false);
    await wait(900);
  });

  return (
    <div ref={root} className="flex h-[290px] w-[340px] justify-center pt-3">
      <ExpandingSearch
        items={items}
        recent={["Priya Nair", "Dana Whitlock", "Milo Brandt"]}
        placeholder="Find a person"
        shortcut={mode === "hands" ? "/" : null}
        align="center"
        width={332}
        speed={v.speed as number}
      />
    </div>
  );
}
