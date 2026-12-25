"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { SearchBar } from "@/registry/hadley/search-bar";
import { focus, typeInto, useAutoplay, wait } from "./_press";

const items = [
  "Account settings",
  "Billing and invoices",
  "Connect a domain",
  "Confirm your email",
  "Invite teammates",
  "Keyboard shortcuts",
  "Notifications",
  "Status page",
  "Team members",
  "Toggle theme",
].map((label, i) => ({ label, hint: String(i + 1).padStart(3, "0") }));

/** Types a few searches and backspaces out of each, so the rows sift out and come back. */
export default function Demo({ values: v }: DemoProps) {
  const [opened, setOpened] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useAutoplay(async (alive) => {
    const input = root.current?.querySelector("input");
    await wait(900);
    focus(input);
    await wait(900);
    for (const word of ["conf", "tog", "sta"]) {
      for (let i = 1; i <= word.length && alive(); i++) {
        typeInto(input, word.slice(0, i));
        await wait(420);
      }
      await wait(1000);
      for (let i = word.length - 1; i >= 0 && alive(); i--) {
        typeInto(input, word.slice(0, i));
        await wait(170);
      }
      await wait(1100);
    }
  });

  return (
    <div ref={root} className="h-[360px] w-[360px] pt-2">
      <SearchBar items={items} placeholder="Search settings" onSelect={(item) => setOpened(item.label)} grain={v.grain as number} stroke={v.stroke as boolean} />
      <p className="mt-4 px-4 text-[13px] opacity-60" aria-live="polite">
        {opened && `Opened ${opened}`}
      </p>
    </div>
  );
}
