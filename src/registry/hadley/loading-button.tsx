"use client";

import { useEffect, useState } from "react";
import { Button, type ButtonProps } from "./button";

type State = "idle" | "loading" | "done" | "error";

type LoadingButtonProps = Omit<ButtonProps, "onClick"> & {
  /** Return a promise. It shows as loading while pending, then as done or, if it rejects, as an error. */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => Promise<unknown> | void;
  /** Set the state yourself, for work that doesn't start from onClick. */
  state?: State;
  loadingLabel?: string;
  doneLabel?: string;
  errorLabel?: string;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A button that shows how its work is going, without ever changing size. */
export function LoadingButton({ children, onClick, state: controlled, loadingLabel = "Saving", doneLabel = "Saved", errorLabel = "Try again", variant = "soft", className = "", ...props }: LoadingButtonProps) {
  const [inner, setInner] = useState<State>("idle");
  const state = controlled ?? inner;
  const busy = state === "loading" || state === "done";

  useEffect(() => {
    if (inner !== "done") return;
    const timer = setTimeout(() => setInner("idle"), 1600);
    return () => clearTimeout(timer);
  }, [inner]);

  async function run(e: React.MouseEvent<HTMLButtonElement>) {
    // Not `disabled`, which would drop keyboard focus, so a second submit is stopped here.
    if (busy) return e.preventDefault();
    setInner("loading");
    // At least half a second, so quick work doesn't flash.
    const [work] = await Promise.allSettled([(async () => onClick?.(e))(), wait(500)]);
    setInner(work.status === "fulfilled" ? "done" : "error");
  }

  // Every face sits in the same cell. The one showing is in place, the rest wait above or below it.
  const at = state === "idle" ? 0 : state === "error" ? 2 : 1;
  const face = (i: number) => ({
    "aria-hidden": i !== at,
    className: `col-start-1 row-start-1 flex items-center gap-2 transition duration-200 ease-out motion-reduce:transition-none ${i === at ? "" : i < at ? "-translate-y-3 opacity-0" : "translate-y-3 opacity-0"}`,
  });
  // The word only rolls from loading to done. Otherwise it stays as it was while its face leaves.
  const finished = state === "done" || state === "idle";
  const word = (shown: boolean, from: string) =>
    `col-start-1 row-start-1 text-left ${state === "done" ? "transition duration-200 ease-out motion-reduce:transition-none" : ""} ${shown ? "" : `${from} opacity-0`}`;

  return (
    <>
      <Button
        variant={variant}
        aria-busy={state === "loading"}
        aria-disabled={busy}
        onClick={run}
        className={`${busy ? "cursor-default" : ""} ${state !== "error" ? "" : variant === "ink" ? "bg-[var(--signal,#e4572e)]! text-white!" : "text-[var(--signal,#e4572e)]!"} ${className}`}
        {...props}
      >
        <span className="grid place-items-center">
          <span {...face(0)}>{children}</span>
          <span {...face(1)}>
            <Progress spinning={busy} finished={finished} />
            <span className="grid">
              <span aria-hidden={finished} className={word(!finished, "-translate-y-2")}>
                {loadingLabel}
              </span>
              <span aria-hidden={!finished} className={word(finished, "translate-y-2")}>
                {doneLabel}
              </span>
            </span>
          </span>
          <span {...face(2)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden>
              <circle cx={8} cy={8} r={6} />
              <path d="M8 5.2v3.2M8 10.8v.01" />
            </svg>
            {errorLabel}
          </span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {{ idle: "", loading: loadingLabel, done: doneLabel, error: `Failed. ${errorLabel}` }[state]}
      </span>
    </>
  );
}

/** An arc that spins, then clears out for a plain check that draws itself. */
function Progress({ spinning, finished }: { spinning: boolean; finished: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <g className={`origin-center ${finished ? "scale-50 opacity-0 transition duration-150 ease-out motion-reduce:transition-none" : ""}`}>
        <circle cx={8} cy={8} r={6} opacity={0.25} />
        <circle cx={8} cy={8} r={6} pathLength={1} strokeDasharray={1} strokeDashoffset={0.72} className={`origin-center animate-spin [animation-duration:750ms] motion-reduce:animate-none ${spinning ? "" : "[animation-play-state:paused]"}`} />
      </g>
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={finished ? 0 : 1}
        className={finished ? "transition-[stroke-dashoffset] delay-75 duration-250 ease-out motion-reduce:transition-none" : "opacity-0"}
      />
    </svg>
  );
}
