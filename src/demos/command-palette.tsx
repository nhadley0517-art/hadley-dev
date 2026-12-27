"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { CommandPalette, type Command } from "@/registry/hadley/command-palette";
import { key, tap, typeInto, useAutoplay, useDemoMode, wait } from "./_press";

const start = { status: "In progress", assignee: "Theo Lind", priority: "Medium" };

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const icons = {
  status: icon("M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM5.75 8.25 7.25 9.75 10.25 6.5"),
  person: icon("M8 7.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5ZM3 13.75c.5-2.5 2.5-4 5-4s4.5 1.5 5 4"),
  priority: icon("M4 13V9.5M8 13V6.5M12 13V3"),

};

/** An issue, and a palette that can change anything about it without hunting for the right menu. */
export default function Demo({ values: v }: DemoProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [issue, setIssue] = useState(start);
  const root = useRef<HTMLDivElement>(null);
  const mode = useDemoMode();

  const set = (change: Partial<typeof start>) => () => setIssue((old) => ({ ...old, ...change }));
  const commands: Command[] = [
    { id: "done", group: "Status", label: "Mark as done", icon: icons.status, current: issue.status === "Done", keywords: ["close", "finish"], onSelect: set({ status: "Done" }) },
    { id: "progress", group: "Status", label: "Move to in progress", icon: icons.status, current: issue.status === "In progress", onSelect: set({ status: "In progress" }) },
    { id: "backlog", group: "Status", label: "Move to backlog", icon: icons.status, current: issue.status === "Backlog", keywords: ["later"], onSelect: set({ status: "Backlog" }) },
    { id: "me", group: "Assignee", label: "Assign to me", icon: icons.person, current: issue.assignee === "You", onSelect: set({ assignee: "You" }) },
    { id: "theo", group: "Assignee", label: "Assign to Theo Lind", icon: icons.person, current: issue.assignee === "Theo Lind", onSelect: set({ assignee: "Theo Lind" }) },
    { id: "nobody", group: "Assignee", label: "Unassign", icon: icons.person, current: issue.assignee === "Nobody", onSelect: set({ assignee: "Nobody" }) },
    { id: "high", group: "Priority", label: "Set priority to high", icon: icons.priority, current: issue.priority === "High", keywords: ["urgent"], onSelect: set({ priority: "High" }) },
    { id: "medium", group: "Priority", label: "Set priority to medium", icon: icons.priority, current: issue.priority === "Medium", onSelect: set({ priority: "Medium" }) },
    { id: "low", group: "Priority", label: "Set priority to low", icon: icons.priority, current: issue.priority === "Low", onSelect: set({ priority: "Low" }) },
  ];

  useAutoplay(async (alive) => {
    const input = () => root.current?.querySelector("input");
    // Opens it, types, optionally steps down, and runs what's highlighted.
    const run = async (words: string[], down = 0) => {
      await wait(1200);
      if (!alive()) return;
      await tap(root.current?.querySelector("[aria-haspopup=dialog]"));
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
      <div ref={setFrame} className="relative flex h-[430px] w-[500px] max-w-full flex-col items-center pt-[90px] text-[13px] text-[#13181b] dark:text-white [&>div>[aria-hidden]:first-child]:inset-[-100vmax]">
        <div className="mb-3 w-[320px] max-w-full rounded-[20px] bg-white px-5 py-4 dark:bg-[#1b2125]">
          <p className="mb-2.5 text-[14px] font-medium">Login page won’t load on Safari</p>
          <dl aria-live="polite">
            <Fact icon={icons.status} name="Status" value={issue.status} />
            <Fact icon={icons.person} name="Assignee" value={issue.assignee} />
            <Fact icon={icons.priority} name="Priority" value={issue.priority} />
          </dl>
        </div>
        <CommandPalette
          commands={commands}
          container={frame}
          trigger="Change this issue"
          placeholder="Try “done” or “high”"
          shortcut={mode === "hands" ? "k" : null}
          speed={v.speed as number}
          className="w-[320px]! max-w-full"
        />
      </div>
    </div>
  );
}

/** One line of the issue. A new value rolls in over a tint that fades, so you see what the command did. */
function Fact({ icon, name, value }: { icon: React.ReactNode; name: string; value: string }) {
  return (
    <div className="flex h-8 items-center gap-2.5">
      <span className="opacity-50">{icon}</span>
      <dt className="flex-1 opacity-60">{name}</dt>
      <dd className="relative -mr-2.5 px-2.5 py-1">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={`${value} tint`} aria-hidden className="absolute inset-0 rounded-full bg-current" initial={{ opacity: 0.16 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, delay: 0.3 }} />
          <motion.span key={value} className="block" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
            {value}
          </motion.span>
        </AnimatePresence>
      </dd>
    </div>
  );
}
