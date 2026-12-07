"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { demos, type Values } from "@/demos";
import { catalogueNo, getEntry } from "@/lib/components";
import { searchFor } from "@/lib/params";
import { ControlRow } from "./controls";
import { Fit } from "./fit";
import { Present } from "./present";

const out = { duration: 0.42, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;

const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hadley.dev";

type DetailProps = {
  slug: string;
  values: Values;
  onValues: (v: Values) => void;
  source: string;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
};

export function Detail({ slug, values, onValues, source, onClose, onStep }: DetailProps) {
  const entry = getEntry(slug)!;
  const def = demos[slug];
  const [view, setView] = useState<"preview" | "code">("preview");
  const [run, setRun] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const presentingRef = useRef(false);
  useEffect(() => {
    presentingRef.current = presenting;
  }, [presenting]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Demo mode owns the keyboard while it's open.
      if (presentingRef.current) return;
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [role=slider]");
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal aria-label={entry.name}>
      <AnimatePresence>
        {presenting && <Present key="present" slug={slug} values={values} onClose={() => setPresenting(false)} />}
      </AnimatePresence>
      <motion.div
        className="absolute inset-0 bg-canvas/75 backdrop-blur-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={ui}
        onClick={onClose}
      />

      <div className="relative flex h-full max-h-[720px] w-full max-w-[1160px] flex-col gap-3 md:flex-row">
        {/* Stage */}
        <motion.section
          className="relative min-h-[360px] flex-1 overflow-hidden rounded-[28px] bg-tile"
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.99, transition: ui }}
          transition={out}
        >
          <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
            <ViewSwitch view={view} onChange={setView} />
            <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPresenting(true)}
              className="flex h-[38px] items-center gap-1.5 rounded-full bg-white pl-3 pr-3.5 text-[12.5px] text-ink-2 transition-colors hover:text-ink focus-visible:shadow-focus"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
              </svg>
              Demo
            </button>
            <div className="flex items-center rounded-full bg-white p-[3px]">
              <IconButton label="Previous piece" onClick={() => onStep(-1)}>
                <path d="M9.5 4 5.5 8l4 4" />
              </IconButton>
              <span className="w-11 text-center font-mono text-[11px] tabular-nums text-ink-3">
                {catalogueNo(entry.no)}
              </span>
              <IconButton label="Next piece" onClick={() => onStep(1)}>
                <path d="M6.5 4l4 4-4 4" />
              </IconButton>
            </div>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {view === "preview" ? (
              <motion.div
                key="preview"
                className="relative h-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={ui}
              >
                <Fit margin={0.86}>
                  <Demo key={`${slug}-${run}`} values={values} />
                </Fit>
              </motion.div>
            ) : (
              <motion.div
                key="code"
                className="h-full overflow-auto px-6 pb-8 pt-20 font-mono text-[12px] leading-[1.75]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={ui}
              >
                <CodeBlock label="Install" code={install} />
                <CodeBlock label="Usage" code={def.usage(values)} />
                <CodeBlock label={`${slug}.tsx`} code={source} />
              </motion.div>
            )}
          </AnimatePresence>

          {view === "preview" && (
            <>
              <button
                type="button"
                onClick={() => setRun((r) => r + 1)}
                aria-label="Replay"
                className="absolute bottom-4 right-4 grid size-9 place-items-center rounded-full bg-white text-ink-2 transition-[color,transform] duration-150 hover:text-ink active:scale-90 focus-visible:shadow-focus"
              >
                <motion.svg
                  viewBox="0 0 16 16"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={{ rotate: run * -360 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  <path d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71" />
                  <path d="M2.5 2.5v2.25h2.25" />
                </motion.svg>
              </button>
            </>
          )}
        </motion.section>

        {/* Panel */}
        <motion.aside
          className="flex w-full shrink-0 flex-col overflow-y-auto rounded-[28px] bg-tile p-5 md:w-[300px]"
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
            <div className="-mr-1.5 -mt-1">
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
                onChange={(v) => onValues({ ...values, [c.key]: v })}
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
    <div className="inline-flex rounded-full bg-white p-[3px]" role="tablist">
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
              on ? "text-white" : "text-ink-3 hover:text-ink"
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
        variant === "primary" ? "bg-ink text-white hover:bg-ink/85" : "bg-white text-ink hover:bg-white/70"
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

function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <section className="mb-8">
      <div className="mb-2 flex items-center justify-between font-sans text-[12px] text-ink-3">
        <span>{label}</span>
        <CopySmall text={code} />
      </div>
      <pre className="overflow-x-auto rounded-[16px] bg-white p-4 text-ink/80">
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
