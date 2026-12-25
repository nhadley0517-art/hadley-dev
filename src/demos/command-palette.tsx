"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { CommandPalette, type Command } from "@/registry/hadley/command-palette";
import { key, tap, typeInto, useAutoplay, useDemoMode, wait } from "./_press";

const start = { status: "In progress", assignee: "Theo Lind", priority: "Medium", starred: false };

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const icons = {
  status: icon("M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM5.75 8.25 7.25 9.75 10.25 6.5"),
  person: icon("M8 7.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5ZM3 13.75c.5-2.5 2.5-4 5-4s4.5 1.5 5 4"),
  priority: icon("M4 13V9.5M8 13V6.5M12 13V3"),
  star: icon("M8 2.5 9.7 6l3.8.55-2.75 2.7.65 3.8L8 11.25l-3.4 1.8.65-3.8L2.5 6.55 6.3 6z"),
};

/** An issue where every command really changes something. */
export default function Demo({ values: v }: DemoProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [issue, setIssue] = useState(start);
  const root = useRef<HTMLDivElement>(null);
  const mode = useDemoMode();

  const set = (change: Partial<typeof start>) => () => setIssue((old) => ({ ...old, ...change }));
  const commands: Command[] = [
    { id: "done", group: "Status", label: "Mark as done", icon: icons.status, shortcut: "D", keywords: ["close", "finish"], onSelect: set({ status: "Done" }) },
    { id: "progress", group: "Status", label: "Move to in progress", icon: icons.status, onSelect: set({ status: "In progress" }) },
    { id: "backlog", group: "Status", label: "Move to backlog", icon: icons.status, keywords: ["later"], onSelect: set({ status: "Backlog" }) },
    { id: "me", group: "Assign", label: "Assign to me", icon: icons.person, shortcut: "I", onSelect: set({ assignee: "You" }) },
    { id: "theo", group: "Assign", label: "Assign to Theo Lind", icon: icons.person, onSelect: set({ assignee: "Theo Lind" }) },
    { id: "nobody", group: "Assign", label: "Unassign", icon: icons.person, onSelect: set({ assignee: "Nobody" }) },
    { id: "high", group: "Priority", label: "Set priority to high", icon: icons.priority, keywords: ["urgent"], onSelect: set({ priority: "High" }) },
    { id: "medium", group: "Priority", label: "Set priority to medium", icon: icons.priority, onSelect: set({ priority: "Medium" }) },
    { id: "low", group: "Priority", label: "Set priority to low", icon: icons.priority, onSelect: set({ priority: "Low" }) },
    {
      id: "star",
      group: "Issue",
      label: issue.starred ? "Remove star" : "Star this issue",
      icon: icons.star,
      shortcut: "S",
      keywords: ["favorite", "save"],
      onSelect: set({ starred: !issue.starred }),
    },
  ];

  useAutoplay(async (alive) => {
    const input = () => root.current?.querySelector("input");
    // Opens it, types, optionally steps down, and runs what's highlighted.
    const run = async (words: string[], down = 0) => {
      await wait(1200);
      if (!alive()) return;
      await tap(root.current?.querySelector("button"));
      await wait(900);
      for (const word of words) {
        if (!alive()) return;
        typeInto(input(), word);
        await wait(240);
      }
      await wait(600);
      for (let i = 0; i < down && alive(); i++) {
        key(input(), "ArrowDown");
        await wait(500);
      }
      if (alive()) key(input(), "Enter");
      await wait(900);
    };
    await run(["d", "do", "don"]);
    await run(["h", "hi", "hig"]);
    await run(["a", "as", "ass"], 1);
    if (alive()) setIssue(start);
  });

  return (
    <div ref={root}>
      {/* The palette opens inside this box, but its dimmed backdrop covers the whole stage. */}
      <div ref={setFrame} className="relative flex h-[380px] w-[500px] flex-col items-center pt-[120px] text-[13px] [&>div>[aria-hidden]:first-child]:inset-[-100vmax]">
        <CommandPalette commands={commands} container={frame} trigger="Run a command" shortcut={mode === "hands" ? "k" : null} speed={v.speed as number} />
        <p className="mt-4 opacity-50" aria-live="polite">
          {issue.status}, {issue.assignee}, {issue.priority.toLowerCase()} priority{issue.starred && ", starred"}
        </p>
      </div>
    </div>
  );
}
