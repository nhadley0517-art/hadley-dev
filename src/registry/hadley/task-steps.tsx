"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export type Step = {
  id: string;
  title: string;
  detail?: string;
  /** Shown while this is the step you're on. */
  content?: React.ReactNode;
  /** Can't be jumped to yet. */
  disabled?: boolean;
};

export type TaskStepsProps = {
  steps: Step[];
  /** The step you're on, from 0. steps.length means all done. */
  current: number;
  /** Makes the steps buttons that jump to a step. */
  onStepClick?: (index: number) => void;
  /** "horizontal" for checkouts and wizards, "vertical" for setup checklists. */
  orientation?: "horizontal" | "vertical";
  /** How long each pour takes, in ms. 0 snaps. */
  speed?: number;
  className?: string;
};

const ease = "ease-[cubic-bezier(0.23,1,0.32,1)]";

/** Finishing a step pours ink along the line into the next one. Going back drains it. */
export function TaskSteps({ steps, current, onStepClick, orientation = "horizontal", speed = 240, className = "" }: TaskStepsProps) {
  const across = orientation === "horizontal";
  const pour = useReducedMotion() ? 0 : speed;

  const [previous, setPrevious] = useState(current);
  const [forward, setForward] = useState(true);
  if (previous !== current) {
    setPrevious(current);
    setForward(current > previous);
  }

  const here = steps[current];

  return (
    <div className={`w-full text-[#13181b] dark:text-white ${className}`} style={{ "--pour": `${pour}ms` } as React.CSSProperties}>
      <ol className={across ? "flex items-center" : ""}>
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          const last = i === steps.length - 1;
          const Head = onStepClick ? "button" : "div";
          return (
            <li key={step.id} aria-current={active ? "step" : undefined} className={across ? `flex items-center ${last ? "" : "flex-1"}` : `relative ${last ? "" : "pb-7"}`}>
              <Head
                {...(onStepClick && { type: "button", disabled: step.disabled, onClick: () => onStepClick(i) })}
                className="group relative flex gap-3.5 rounded-[12px] text-left outline-offset-4 outline-current/40 before:absolute before:-inset-2 focus-visible:outline-2 disabled:cursor-not-allowed"
              >
                <Dot number={i + 1} done={done} active={active} forward={forward} />
                <span className={across ? "sr-only" : `pt-[3px] text-[13.5px] transition-opacity ${active ? "font-medium" : done ? "" : "opacity-55 group-enabled:group-hover:opacity-80"}`}>
                  {step.title}
                  {done && <span className="sr-only"> (done)</span>}
                  {!across && step.detail && <span className="mt-0.5 block text-[12.5px] font-normal opacity-60">{step.detail}</span>}
                </span>
              </Head>

              {!last && (
                <span aria-hidden className={`overflow-hidden rounded-full bg-current/12 ${across ? "mx-2 h-[2px] flex-1" : "absolute top-[29px] bottom-[5px] left-[11px] w-[2px]"}`}>
                  <span
                    className={`block size-full bg-current transition-transform duration-(--pour) ${ease} ${across ? "origin-left" : "origin-top"} ${done ? "" : across ? "scale-x-0" : "scale-y-0"}`}
                    style={{ transitionDelay: forward ? "calc(var(--pour) * 0.6)" : "0ms" }}
                  />
                </span>
              )}

              {!across && step.content && (
                <div className={`grid transition-[grid-template-rows,opacity,visibility] duration-(--pour) ${ease} ${active ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0"}`}>
                  <div className="min-h-0 overflow-hidden">
                    <div className="pt-3 pl-[38px]">{step.content}</div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Across, only the step you're on is spelled out. It comes in from the way you're heading. */}
      {across && (
        <div className="relative mt-5 overflow-x-clip">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={here?.id ?? "done"}
              initial={{ x: forward ? 24 : -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: pour / 2000 } }}
              transition={{ duration: pour / 1000, ease: [0.23, 1, 0.32, 1] }}
            >
              <p className="text-[11.5px] tabular-nums opacity-55">{here ? `Step ${current + 1} of ${steps.length}` : `All ${steps.length} done`}</p>
              <p className="mt-0.5 text-[14px] font-medium">{here ? here.title : "You're all set"}</p>
              {here?.detail && <p className="mt-0.5 text-[12.5px] opacity-60">{here.detail}</p>}
              {here?.content && <div className="mt-3">{here.content}</div>}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

/** A step's circle: a faint tint ahead, a darker one where you are, ink with a check once done. */
function Dot({ number, done, active, forward }: { number: number; done: boolean; active: boolean; forward: boolean }) {
  return (
    <span
      aria-hidden
      // The next step lights up when the ink reaches it, not before.
      style={{ transitionDelay: active && forward ? "var(--pour)" : "0ms" }}
      className={`relative grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-medium tabular-nums transition-colors duration-(--pour) ${active ? "bg-current/20" : "bg-current/8 group-enabled:group-hover:bg-current/16"}`}
    >
      <span className={active ? "" : "opacity-55"}>{number}</span>
      <span className={`absolute inset-0 grid place-items-center rounded-full bg-[#13181b] text-white transition duration-(--pour) ${ease} dark:bg-white dark:text-[#13181b] ${done ? "" : "scale-50 opacity-0"}`}>
        <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" pathLength={1} strokeDasharray={1} strokeDashoffset={done ? 0 : 1} className={`transition-[stroke-dashoffset] duration-(--pour) ${ease}`} style={{ transitionDelay: done ? "calc(var(--pour) * 0.3)" : "0ms" }} />
        </svg>
      </span>
    </span>
  );
}
