"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { HoldToDelete } from "./hold-to-delete";

export type Session = {
  id: string;
  device: string;
  browser: string;
  kind: "laptop" | "phone" | "tablet";
  /** Where and when: "Reno, NV · Active 2h ago". */
  detail: string;
  /** The device you're on. It can't be signed out from here. */
  current?: boolean;
};

export type ActiveSessionsProps = {
  sessions: Session[];
  /** Called with one id, or every other device's at once, after Undo has passed. Take them out of `sessions`. */
  onSignOut?: (ids: string[]) => void;
  /** How long each hold takes, in ms. */
  duration?: number;
  className?: string;
};

const glyphs = {
  laptop: "M3.25 3.75h9.5a.5.5 0 0 1 .5.5v6.25H2.75V4.25a.5.5 0 0 1 .5-.5ZM1.5 12.25h13",
  phone: "M5.25 1.75h5.5a1 1 0 0 1 1 1v10.5a1 1 0 0 1-1 1h-5.5a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1ZM7.25 12h1.5",
  tablet: "M3.75 2.25h8.5a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-8.5a1 1 0 0 1-1-1v-9.5a1 1 0 0 1 1-1ZM7.25 11.5h1.5",
};

const signOutIcon = (
  <svg viewBox="0 0 16 16" className="size-4 overflow-visible" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6.5 2.75H4a1.25 1.25 0 0 0-1.25 1.25v8A1.25 1.25 0 0 0 4 13.25h2.5" />
    <path d="M6.75 8h6.5M10.75 5.5 13.25 8l-2.5 2.5" className="transition-transform duration-200 ease-out group-data-[state=holding]:translate-x-[1.75px] motion-reduce:translate-x-0!" />
  </svg>
);

function Device({ device, browser, kind, detail }: Session) {
  return (
    <>
      <span className="shrink-0">
        <svg viewBox="0 0 16 16" className="size-5 opacity-60" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={glyphs[kind]} />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block truncate">
          {device} <span className="opacity-60">· {browser}</span>
        </span>
        <span className="block truncate text-[11.5px] opacity-60">{detail}</span>
      </span>
    </>
  );
}

/** The devices you're signed in on. Hold one to sign it out, or hold the last row to sign out all the others. */
export function ActiveSessions({ sessions, onSignOut, duration, className = "" }: ActiveSessionsProps) {
  // Every other device is on its way out, but can still be undone.
  const [allPending, setAllPending] = useState(false);
  const reduced = useReducedMotion();
  const others = sessions.filter((s) => !s.current);

  const item = {
    exit: { gridTemplateRows: "0fr", opacity: 0 },
    initial: { gridTemplateRows: "1fr", opacity: 1 },
    transition: { duration: reduced ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] as const, opacity: { duration: 0.1 } },
    className: "grid",
  };

  return (
    <ul className={className} aria-label="Signed-in devices">
      <AnimatePresence initial={false}>
        {sessions.map((s) => (
          <motion.li key={s.id} {...item}>
            <div inert={allPending && !s.current} className={`min-h-0 transition-opacity duration-200 ${allPending && !s.current ? "opacity-35" : ""}`}>
              {s.current ? (
                <div className="mb-2 flex h-14 items-center gap-3 rounded-[20px] bg-white pl-5 pr-5 text-[13px] text-[#13181b] dark:bg-[#1b2125] dark:text-white">
                  <Device {...s} />
                  <span className="ml-auto shrink-0 text-xs opacity-60">This device</span>
                </div>
              ) : (
                <HoldToDelete label={s.device} verb="sign out" done={`Signed out of ${s.device}`} icon={signOutIcon} duration={duration} onDelete={() => onSignOut?.([s.id])} className="mb-2">
                  <Device {...s} />
                </HoldToDelete>
              )}
            </div>
          </motion.li>
        ))}
        {(others.length > 1 || (allPending && others.length > 0)) && (
          <motion.li key="all-others" {...item}>
            <div className="min-h-0">
              <HoldToDelete
                label="all other devices"
                verb="sign out"
                done="Signed out of all other devices"
                icon={signOutIcon}
                duration={duration}
                onPendingChange={setAllPending}
                onDelete={() => {
                  setAllPending(false);
                  onSignOut?.(others.map((s) => s.id));
                }}
              >
                <span className="font-medium">All other devices</span>
              </HoldToDelete>
            </div>
          </motion.li>
        )}
      </AnimatePresence>
    </ul>
  );
}
