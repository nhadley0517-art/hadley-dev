"use client";

import { useRef, useState } from "react";
import { Button } from "@/registry/hadley/button";
import { SelectableList, type ListItem } from "@/registry/hadley/selectable-list";
import { tap, useAutoplay, wait } from "./_press";

const start: ListItem[] = [
  { id: "standup", title: "Monday standup", meta: "12:04" },
  { id: "priya", title: "Interview with Priya", meta: "46:30" },
  { id: "pricing", title: "Pricing call", meta: "28:17" },
  { id: "retro", title: "Sprint retro", meta: "51:09" },
  { id: "idea", title: "Idea on the train", meta: "0:42" },
  { id: "kickoff", title: "Kickoff with Studio North", meta: "33:55" },
];

export default function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const [recordings, setRecordings] = useState(start);
  const [deleted, setDeleted] = useState<{ count: number; before: ListItem[] } | null>(null);

  // Picks one, Shift-clicks down to another, then deletes them and takes it back.
  useAutoplay(async (alive) => {
    const boxes = () => root.current?.querySelectorAll("input") ?? [];
    const button = (label: string) => [...(root.current?.querySelectorAll("button") ?? [])].find((b) => b.textContent === label);
    await wait(1200);
    if (!alive()) return;
    await tap(boxes()[2]);
    await wait(1000);
    if (!alive()) return;
    boxes()[4]?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }));
    await wait(1500);
    if (!alive()) return;
    await tap(button("Delete"));
    await wait(1800);
    if (!alive()) return;
    await tap(button("Undo"));
    await wait(1000);
  });

  return (
    <div ref={root} className="h-[400px] w-[428px] p-6">
      <SelectableList
        className="rounded-[24px] bg-white p-2 dark:bg-[#1b2125]"
        items={recordings}
        actions={[
          { label: "Share", onSelect: (ids) => setRecordings(recordings.map((r) => (ids.includes(r.id) ? { ...r, meta: "Shared" } : r))) },
          {
            label: "Delete",
            danger: true,
            onSelect: (ids) => {
              setDeleted({ count: ids.length, before: recordings });
              setRecordings(recordings.filter((r) => !ids.includes(r.id)));
            },
          },
        ]}
      />
      {deleted && (
        <div className="mt-2 flex items-center justify-between pl-5 text-[13px] text-[#13181b] dark:text-white">
          {deleted.count} deleted
          <Button
            size="sm"
            variant="soft"
            onClick={() => {
              setRecordings(deleted.before);
              setDeleted(null);
            }}
          >
            Undo
          </Button>
        </div>
      )}
    </div>
  );
}
