"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { demos, type Values } from "@/demos";
import { catalogueNo, getEntry, type SourceFile } from "@/lib/components";
import { searchFor } from "@/lib/params";
import { ControlRow } from "./controls";
import { Fit } from "./fit";
import { Present } from "./present";

const out = { duration: 0.42, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;

const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hadley-dev.vercel.app";

/**
 * Changes the theme by pouring it over the stage from the switch you pressed. The browser holds a
 * picture of the old stage underneath while the new one, live, opens over it in a growing circle,
 * so the background and the piece change together, exactly at the edge.
 */
function pour(stage: HTMLElement | null, change: () => void) {
  if (!stage || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  const s = stage.getBoundingClientRect();
  // The option not picked yet is the one being pressed. (iPhones don't focus a tapped button.)
  const f = (document.querySelector("[data-control=tone] [aria-checked=false]") ?? stage).getBoundingClientRect();
  // The nearest point on the stage to the switch.
  const x = Math.min(s.width, Math.max(0, f.left + f.width / 2 - s.left));
  const y = Math.min(s.height, Math.max(0, f.top + f.height / 2 - s.top));
  // A little past the far corner, so the slow end of the ease happens out of sight.
  const reach = 1.2 * Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y));

  const root = document.documentElement;
  root.dataset.pouring = "";
  const transition = document.startViewTransition(() => flushSync(change));
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 620, easing: "cubic-bezier(0.3, 0.6, 0.2, 1)", fill: "both", pseudoElement: "::view-transition-new(stage)" },
      ),
    )
    // Pressed again before it finished: the next one takes over.
    .catch(() => {});
  const last = (pouring = transition);
  transition.finished.finally(() => {
    if (pouring === last) delete root.dataset.pouring;
  });
}
let pouring: ViewTransition | null = null;

type DetailProps = {
  slug: string;
  values: Values;
  onValues: (v: Values) => void;
  files: SourceFile[];
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
};

export function Detail({ slug, values, onValues, files, onClose, onStep }: DetailProps) {
  const entry = getEntry(slug)!;
  const def = demos[slug];
  const [view, setView] = useState<"preview" | "code">("preview");
  const [run, setRun] = useState(0);
  const page = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [presenting, setPresenting] = useState(false);
  const presentingRef = useRef(false);
  useEffect(() => {
    presentingRef.current = presenting;
  }, [presenting]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Demo mode owns the keyboard while it's open.
      if (presentingRef.current || e.defaultPrevented) return;
      // The piece on stage keeps its own arrow keys.
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [role=slider], [data-demo]");
      if (e.key === "Escape") onClose();
      else if (!typing && e.key === "ArrowRight") onStep(1);
      else if (!typing && e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, onStep]);

  const install = `npx shadcn@latest add ${origin}/r/${slug}.json`;
  const Demo = def.Component;
  const dark = values.tone === "dark";
  const stopPresenting = useCallback(() => setPresenting(false), []);
  const look = (v: "preview" | "code") => {
    setView(v);
    page.current?.scrollTo(0, 0);
  };

  return (
    // On a phone the whole view scrolls as one page. From md up it's a fixed stage with a panel beside it.
    <div
      ref={page}
      className={`fixed inset-0 z-50 flex overscroll-contain p-2 md:items-center md:justify-center md:overflow-hidden md:p-6 ${presenting ? "overflow-hidden" : "overflow-y-auto"}`}
      role="dialog"
      aria-modal
      aria-label={entry.name}
    >
      <AnimatePresence>
        {presenting && <Present key="present" slug={slug} values={values} onClose={stopPresenting} />}
      </AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-canvas md:bg-canvas/75 md:backdrop-blur-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={ui}
        onClick={onClose}
      />

      <div className="relative flex h-max w-full flex-col gap-2 md:h-full md:max-h-[720px] md:max-w-[1160px] md:flex-row md:gap-3">
        {/* Stage. The corners belong to this frame, not to what's inside, so a theme pour can't leave its edge behind. */}
        <motion.section
          className="flex min-h-[340px] shrink-0 overflow-clip rounded-[28px] md:min-h-0 md:flex-1"
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.99, transition: ui }}
          transition={out}
        >
          <div ref={stage} data-stage className={`relative min-w-0 flex-1 overflow-clip bg-tile pt-4 ${dark ? "theme-dark" : ""}`}>
          {/* No height of its own, so it floats over the piece. On a phone it stays put while the code scrolls under it. */}
          <div
            className={`pointer-events-none z-10 mx-4 flex h-0 items-start justify-between *:pointer-events-auto ${
              view === "code" ? "sticky top-4 before:absolute before:-inset-x-4 before:-top-6 before:-z-10 before:h-[74px] before:bg-tile md:before:hidden" : "relative"
            }`}
          >
            <ViewSwitch view={view} onChange={look} />
            <div className="flex items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={() => setPresenting(true)}
              aria-label="Demo"
              className="flex h-[38px] min-w-[38px] max-[359px]:hidden items-center justify-center gap-1.5 rounded-full bg-surface text-[12.5px] md:pl-3 md:pr-3.5 text-ink-2 transition-colors hover:text-ink focus-visible:shadow-focus"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
              </svg>
              <span className="hidden md:inline">Demo</span>
            </button>
            <div className="flex items-center rounded-full bg-surface p-[3px]">
              <IconButton label="Previous piece" onClick={() => onStep(-1)}>
                <path d="M9.5 4 5.5 8l4 4" />
              </IconButton>
              <span className="hidden w-11 text-center font-mono text-[11px] tabular-nums text-ink-3 md:block">
                {catalogueNo(entry.no)}
              </span>
              <IconButton label="Next piece" onClick={() => onStep(1)}>
                <path d="M6.5 4l4 4-4 4" />
              </IconButton>
            </div>
            {view === "preview" && (
              <div className="rounded-full bg-surface p-[3px] md:hidden">
                <IconButton label="Reset" onClick={() => setRun((r) => r + 1)}>
                  <ResetIcon turns={run} />
                </IconButton>
              </div>
            )}
            <div className="rounded-full bg-surface p-[3px] md:hidden">
              <IconButton label="Close" onClick={onClose}>
                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
              </IconButton>
            </div>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {view === "preview" ? (
              <motion.div
                key="preview"
                className={`relative mb-6 mt-14 md:absolute md:inset-x-0 md:bottom-4 md:top-[62px] md:m-0 ${dark ? "dark text-white" : ""}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={ui}
              >
                {/* Demo mode shows its own copy, so this one steps out while that's up. */}
                {!presenting && (
                  <Fit key={slug} margin={0.92} phone="grow">
                    <Demo key={`${slug}-${run}`} values={values} />
                  </Fit>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="code"
                className="px-4 pb-1 pt-16 font-mono text-[12px] leading-[1.75] md:absolute md:inset-0 md:overflow-auto md:px-6 md:pb-8 md:pt-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={ui}
              >
                <CodeBlock
                  label="1. Set up shadcn, once per project"
                  note="Needs React and Tailwind v4, like a new Next.js app. Already have a components.json? Skip this."
                  code="npx shadcn@latest init"
                />
                <CodeBlock
                  label="2. Add the component"
                  note={`Copies the code into components/hadley and installs ${files.some((f) => f.code.includes('"motion/react"')) ? "motion" : "whatever it needs"}. It's yours to edit.`}
                  code={install}
                />
                <CodeBlock label="3. Use it" code={`import { ${entry.exportName} } from "@/components/hadley/${slug}";\n\n${def.usage(values)}`} />
                {files.map((f) => (
                  <CodeBlock key={f.name} label={f.name} note={`${f.code.trimEnd().split("\n").length} lines`} code={f.code} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {view === "preview" && (
              <button
                type="button"
                onClick={() => setRun((r) => r + 1)}
                aria-label="Reset"
                className="absolute bottom-4 right-4 hidden size-9 md:grid place-items-center rounded-full bg-surface text-ink-2 transition-[color,transform] duration-150 hover:text-ink active:scale-90 focus-visible:shadow-focus"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <ResetIcon turns={run} />
                </svg>
              </button>
          )}
          </div>
        </motion.section>

        {/* Panel */}
        <motion.aside
          className="flex w-full shrink-0 flex-col rounded-[28px] bg-tile p-5 md:w-[300px] md:overflow-y-auto"
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.99, transition: ui }}
          transition={{ ...out, delay: 0.05 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-medium leading-6 tracking-[-0.01em]">{entry.name}</h2>
              <p className="text-[12.5px] text-ink-3">{entry.room}</p>
            </div>
            <div className="-mr-1.5 -mt-1 hidden md:block">
              <IconButton label="Close" onClick={onClose}>
                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
              </IconButton>
            </div>
          </div>

          <p className="mt-4 text-[13px] leading-5 text-ink-2">{entry.description}</p>

          <Notes notes={entry.notes} />

          <div className="mt-6 flex flex-col gap-2">
            {def.controls.map((c) => (
              <ControlRow
                key={c.key}
                id={slug}
                control={c}
                value={values[c.key]}
                onChange={(v) => {
                  const change = () => onValues({ ...values, [c.key]: v });
                  if (c.key === "tone") pour(stage.current, change);
                  else change();
                }}
              />
            ))}
          </div>

          <div className="mt-auto flex flex-col gap-2 pt-8">
            <ActionButton
              variant="secondary"
              idle="Share"
              done="Link copied"
              onClick={() => navigator.clipboard.writeText(`${origin}/${searchFor(slug, def.controls, values)}`)}
              icon={
                <path d="M6.5 9.5a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.5.5M9.5 6.5a2.5 2.5 0 0 0-3.5 0l-2 2a2.5 2.5 0 0 0 3.5 3.5l.5-.5" />
              }
            />
            <ActionButton
              variant="primary"
              idle="Copy install"
              done="Copied"
              onClick={() => navigator.clipboard.writeText(install)}
            />
          </div>
        </motion.aside>
      </div>
    </div>
  );
}

function ViewSwitch({ view, onChange }: { view: "preview" | "code"; onChange: (v: "preview" | "code") => void }) {
  const items = [
    { value: "preview" as const, label: "Preview", d: "M8 2.5 13.5 5.5v5L8 13.5 2.5 10.5v-5zM2.5 5.5 8 8.5l5.5-3M8 8.5v5" },
    { value: "code" as const, label: "Code", d: "M5.5 5 2.5 8l3 3M10.5 5l3 3-3 3" },
  ];
  return (
    <div className="inline-flex rounded-full bg-surface p-[3px]" role="tablist">
      {items.map((i) => {
        const on = view === i.value;
        return (
          <button
            key={i.value}
            type="button"
            role="tab"
            aria-selected={on}
            aria-label={i.label}
            onClick={() => onChange(i.value)}
            className={`relative grid h-8 w-10 place-items-center rounded-full transition-colors duration-200 focus-visible:shadow-focus ${
              on ? "text-canvas" : "text-ink-3 hover:text-ink"
            }`}
          >
            {on && (
              <motion.span
                layoutId="view-switch"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }}
              />
            )}
            <svg viewBox="0 0 16 16" className="relative size-3.5" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
              <path d={i.d} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Turns once each time you reset. */
function ResetIcon({ turns }: { turns: number }) {
  return (
    <motion.g style={{ transformBox: "view-box", transformOrigin: "center" }} initial={false} animate={{ rotate: turns * -360 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
      <path d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71" />
      <path d="M2.5 2.5v2.25h2.25" />
    </motion.g>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full text-ink-3 transition-colors duration-150 hover:bg-fill hover:text-ink focus-visible:shadow-focus"
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

function ActionButton({
  variant,
  idle,
  done,
  onClick,
  icon,
}: {
  variant: "primary" | "secondary";
  idle: string;
  done: string;
  onClick: () => Promise<void> | void;
  icon?: React.ReactNode;
}) {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => setOk(false), 1500);
    return () => clearTimeout(t);
  }, [ok]);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await onClick();
          setOk(true);
        } catch {}
      }}
      className={`flex h-10 items-center justify-center gap-2 rounded-full text-[13px] transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:shadow-focus ${
        variant === "primary" ? "bg-ink text-canvas hover:bg-ink/85" : "bg-surface text-ink hover:bg-surface/70"
      }`}
    >
      <span className="relative grid overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={ok ? "done" : "idle"}
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={ui}
          >
            {icon && !ok && (
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round">
                {icon}
              </svg>
            )}
            {ok ? done : idle}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

function CodeBlock({ label, note, code }: { label: string; note?: string; code: string }) {
  return (
    <section className="mb-8">
      <div className="mb-2 flex items-start justify-between gap-6 font-sans text-[12px] leading-[1.5] text-ink-3">
        <span>
          <span className="text-ink">{label}</span>
          {note && <span className="block">{note}</span>}
        </span>
        <CopySmall text={code} />
      </div>
      <pre className="overflow-x-auto rounded-[16px] bg-surface p-4 text-ink/80">
        <code>{code}</code>
      </pre>
    </section>
  );
}

function CopySmall({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => setOk(false), 1200);
    return () => clearTimeout(t);
  }, [ok]);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => setOk(true), () => {})}
      className="rounded-full px-2 py-0.5 text-ink-3 transition-colors hover:text-ink"
    >
      {ok ? "Copied" : "Copy"}
    </button>
  );
}

/** The technical details, folded by default so the controls stay close. */
function Notes({ notes }: { notes: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-1.5 text-[12px] text-ink-3 transition-colors hover:text-ink focus-visible:shadow-focus"
      >
        Details
        <span className="font-mono text-[10.5px] text-ink-4">{notes.length}</span>
        <motion.svg
          viewBox="0 0 16 16"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ rotate: open ? 180 : 0 }}
          transition={ui}
        >
          <path d="M4.5 6.5 8 10l3.5-3.5" />
        </motion.svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={out}
            className="overflow-hidden"
          >
            {notes.map((n, i) => (
              <li key={n} className="flex gap-2.5 pt-2.5 text-[12px] leading-[18px] text-ink-2">
                <span className="font-mono text-[10.5px] leading-[18px] text-ink-4">{String(i + 1).padStart(2, "0")}</span>
                {n}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
