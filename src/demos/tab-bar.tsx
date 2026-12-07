"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { DemoProps } from "@/demos";
import { TabBar } from "@/registry/hadley/tab-bar";
import { filledIcons, icons } from "./icons";
import { Phone } from "./phone";

// A tiny issue tracker, so the bar has a real app to navigate.
const issues = [
  { id: "HAD-142", title: "Tab bar pill stretch", state: "progress" },
  { id: "HAD-139", title: "Footer clock drift", state: "done" },
  { id: "HAD-137", title: "Undo toast swipe", state: "review" },
  { id: "HAD-131", title: "Bento hover reflow", state: "todo" },
  { id: "HAD-128", title: "Agent expiry copy", state: "todo" },
];

function State({ s }: { s: string }) {
  const fill = { todo: 0, progress: 0.5, review: 0.75, done: 1 }[s] ?? 0;
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="6" stroke="#13181b" strokeOpacity={fill ? 1 : 0.35} strokeWidth={1.5} />
      {fill > 0 && (
        <circle
          cx="8"
          cy="8"
          r="2.75"
          stroke="#13181b"
          strokeWidth={5.5}
          pathLength={1}
          strokeDasharray={`${fill} 1`}
          transform="rotate(-90 8 8)"
        />
      )}
    </svg>
  );
}

function Screen({ tab }: { tab: string }) {
  const title = { inbox: "Inbox", issues: "My issues", projects: "Projects", search: "Search" }[tab];
  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="text-[26px] font-semibold tracking-[-0.03em]">{title}</h3>
        <span className="grid size-8 place-items-center rounded-full bg-tile text-[11px]">NH</span>
      </div>

      {tab === "inbox" && (
        <div className="mt-4 space-y-1">
          {[
            ["Maya Chen", "Moved HAD-142 to In progress", "2m"],
            ["Jonah Park", "Commented on HAD-137", "18m"],
            ["Ari Stone", "Assigned you HAD-128", "1h"],
          ].map(([who, what, when]) => (
            <div key={what} className="flex gap-3 rounded-[14px] py-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tile text-[11px]">{who[0]}</span>
              <span className="min-w-0 flex-1 text-[13px] leading-tight">
                {who}
                <span className="block truncate text-[12px] text-ink-3">{what}</span>
              </span>
              <span className="font-mono text-[10.5px] text-ink-4">{when}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "issues" && (
        <div className="mt-3">
          {issues.map((i) => (
            <div key={i.id} className="flex h-11 items-center gap-3 text-[13px]">
              <State s={i.state} />
              <span className="w-14 font-mono text-[10.5px] text-ink-3">{i.id}</span>
              <span className="truncate">{i.title}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "projects" && (
        <div className="mt-4 space-y-4">
          {[
            ["Collection 02", 0.72],
            ["Archive site", 0.45],
            ["Registry", 0.9],
          ].map(([name, p]) => (
            <div key={name as string} className="text-[13px]">
              <div className="flex justify-between">
                {name}
                <span className="font-mono text-[11px] text-ink-3">{Math.round((p as number) * 100)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-tile">
                <motion.div
                  className="h-full rounded-full bg-ink"
                  initial={{ width: 0 }}
                  animate={{ width: `${(p as number) * 100}%` }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "search" && (
        <>
          <div className="mt-3 flex h-10 items-center gap-2 rounded-[12px] bg-tile px-3 text-[13px] text-ink-3">
            {icons.search}
            Issues, projects, people
          </div>
          <p className="mt-5 text-[11px] text-ink-3">Recent</p>
          {issues.slice(0, 3).map((i) => (
            <div key={i.id} className="flex h-10 items-center gap-3 text-[13px]">
              <span className="font-mono text-[10.5px] text-ink-3">{i.id}</span>
              {i.title}
            </div>
          ))}
        </>
      )}
    </>
  );
}

export default function Demo({ values: v }: DemoProps) {
  const [tab, setTab] = useState("issues");
  const [unread, setUnread] = useState(3);
  const [sheet, setSheet] = useState(false);

  const tabs = [
    { value: "inbox", label: "Inbox", icon: icons.inbox, badge: unread },
    { value: "issues", label: "My issues", icon: icons.issues },
    { value: "projects", label: "Projects", icon: icons.projects },
    { value: "search", label: "Search", icon: icons.search },
  ];

  return (
    <Phone>
      <div className="h-full px-5 pt-[58px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          >
            <Screen tab={tab} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The screen softens behind the create sheet. */}
      <AnimatePresence>
        {sheet && (
          <motion.div
            className="absolute inset-0 z-10 bg-white/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>

      <div className="absolute inset-x-2.5 bottom-[22px] z-20">
        <TabBar
          tabs={tabs}
          value={tab}
          onValueChange={(t) => {
            setTab(t);
            if (t === "inbox") setUnread(0);
          }}
          actions={[
            { label: "New issue", icon: filledIcons.pen, hint: "C" },
            { label: "New project", icon: icons.projects, hint: "P" },
            { label: "New doc", icon: icons.doc, hint: "D" },
          ]}
          onActionsOpenChange={setSheet}
          tone={v.tone as "light" | "dark"}
          stretch={v.stretch as number}
        />
      </div>
    </Phone>
  );
}
