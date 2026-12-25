"use client";

import { useRef } from "react";
import type { DemoProps } from "@/demos";
import { Tabs, type Tab } from "@/registry/hadley/tabs";
import { Toggle } from "@/registry/hadley/toggle";
import { tap, useAutoplay, wait } from "./_press";

const activity = [
  ["Maya", "moved the hero to review", "4m"],
  ["Theo", "left 2 comments on the nav", "1h"],
  ["Ines", "uploaded 4 photos", "3h"],
];
const files = [
  ["brand-guide.pdf", "2.4 MB"],
  ["hero@2x.png", "840 KB"],
  ["nav-states.fig", "12 MB"],
];
const people = [
  ["Maya Lin", "Owner"],
  ["Theo Park", "Editor"],
  ["Ines Ortega", "Viewer"],
];

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex h-9 items-center justify-between gap-3 [&>:last-child]:tabular-nums [&>:last-child]:opacity-50">{children}</div>;

const Setting = ({ label, on }: { label: string; on?: boolean }) => (
  <label className="flex h-9 items-center justify-between">
    {label}
    <Toggle aria-label={label} defaultChecked={on} />
  </label>
);

const tabs: Tab[] = [
  {
    id: "overview",
    label: "Overview",
    content: (
      <>
        <p className="text-[15px] font-medium">Website redesign</p>
        <p className="mt-1 opacity-60">Due Friday, 12 of 20 tasks done</p>
      </>
    ),
  },
  {
    id: "activity",
    label: "Activity",
    count: 3,
    content: activity.map(([who, what, when]) => (
      <Row key={who}>
        <span>
          <b className="font-medium">{who}</b> {what}
        </span>
        <span>{when}</span>
      </Row>
    )),
  },
  {
    id: "files",
    label: "Files",
    count: 3,
    content: files.map(([name, size]) => (
      <Row key={name}>
        <span>{name}</span>
        <span>{size}</span>
      </Row>
    )),
  },
  {
    id: "members",
    label: "Members",
    content: people.map(([name, role]) => (
      <Row key={name}>
        <span>{name}</span>
        <span>{role}</span>
      </Row>
    )),
  },
  {
    id: "settings",
    label: "Settings",
    content: (
      <>
        <Setting label="Visible to the whole team" on />
        <Setting label="Email me about mentions" on />
        <Setting label="Lock finished tasks" />
      </>
    ),
  },
  { id: "notes", label: "Notes", content: <p className="leading-relaxed opacity-70">Keep the old URLs working. Photos arrive Wednesday, so the gallery page goes last.</p> },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);

  // Walks across the tabs, near and far, then back to the start.
  useAutoplay(async (alive) => {
    for (const i of [1, 2, 5, 3, 0]) {
      await wait(1400);
      if (!alive()) return;
      await tap(root.current?.querySelectorAll("[role=tab]")[i]);
    }
  });

  return (
    <div ref={root} className="h-[190px] w-[360px]">
      <Tabs tabs={tabs} speed={v.speed as number} />
    </div>
  );
}
