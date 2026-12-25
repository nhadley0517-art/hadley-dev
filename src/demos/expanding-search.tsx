"use client";

import { useRef, useState } from "react";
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
  const [person, setPerson] = useState(people[0]);
  const root = useRef<HTMLDivElement>(null);
  const mode = useDemoMode();

  useAutoplay(async (alive) => {
    const input = root.current?.querySelector("input");
    const button = (name: string) => root.current?.querySelector(`button[aria-label="${name}"]`);
    await wait(1100);
    if (!alive()) return;
    await tap(button("Find a person"));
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
    // The field opens over the whole pill, so the row turns into the search.
    <div ref={root} className="h-[290px] w-[340px] pt-3 text-[13px]">
      <div className="flex h-12 items-center justify-between rounded-full bg-white pl-5 pr-1 dark:bg-[#1b2125]">
        <span className="truncate">
          {person.name} <span className="opacity-50">{person.team}</span>
        </span>
        <ExpandingSearch
          items={items}
          recent={["Priya Nair", "Dana Whitlock", "Milo Brandt"]}
          onSelect={(item) => setPerson(people.find((p) => p.name === item.id)!)}
          placeholder="Find a person"
          shortcut={mode === "hands" ? "/" : null}
          width={332}
          speed={v.speed as number}
        />
      </div>
    </div>
  );
}
