"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { ActiveSessions, type Session } from "@/registry/hadley/active-sessions";
import { Button } from "@/registry/hadley/button";
import { pointer, useAutoplay, wait } from "./_press";

const devices: Session[] = [
  { id: "mac", device: "MacBook Pro", browser: "Safari", kind: "laptop", detail: "Reno, NV · Active now", current: true },
  { id: "phone", device: "iPhone 15", browser: "Safari", kind: "phone", detail: "Reno, NV · Active 2h ago" },
  { id: "pc", device: "Windows PC", browser: "Chrome", kind: "laptop", detail: "Denver, CO · Active yesterday" },
  { id: "ipad", device: "iPad", browser: "Safari", kind: "tablet", detail: "San Francisco, CA · Active Nov 30" },
];

export default function Demo({ values: v }: DemoProps) {
  const [sessions, setSessions] = useState(devices);
  const root = useRef<HTMLDivElement>(null);
  const duration = v.duration as number;

  // Signs out one device and lets the gap close, then signs out the rest.
  useAutoplay(
    async (alive) => {
      const hold = (name: string) => pointer(root.current?.querySelector(`[aria-label='Hold to sign out ${name}']`), "pointerdown");
      await wait(1200);
      if (!alive()) return;
      hold("Windows PC");
      await wait(duration + 6200);
      if (!alive()) return;
      hold("all other devices");
      await wait(duration + 6600);
      if (!alive()) return;
      setSessions(devices);
    },
    [duration],
  );

  return (
    <div ref={root} className="relative h-[312px] w-[400px]">
      <ActiveSessions sessions={sessions} duration={duration} onSignOut={(ids) => setSessions((all) => all.filter((s) => !ids.includes(s.id)))} />
      {sessions.length === 1 && (
        <div className="absolute inset-x-0 top-[72px] flex flex-col items-center gap-3 pt-8 text-[13px] text-[#13181b] transition-opacity delay-300 duration-200 starting:opacity-0 dark:text-white">
          <span className="opacity-60">Signed out everywhere else</span>
          <Button variant="soft" size="sm" onClick={() => setSessions(devices)}>
            Sign back in
          </Button>
        </div>
      )}
    </div>
  );
}
