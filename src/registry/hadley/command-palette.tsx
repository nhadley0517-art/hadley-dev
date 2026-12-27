"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const ROW = 38;
const HEADING = 30;

export type Command = {
  id: string;
  label: string;
  group: string;
  onSelect: () => void;
  icon?: React.ReactNode;
  /** Shown on the right, like "⌘N". It doesn't bind the key. */
  shortcut?: string;
  /** This is how things already are, so it gets a check. */
  current?: boolean;
  /** Other words it should be found by. */
  keywords?: string[];
};

type CommandPaletteProps = {
  commands: Command[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What the button says. null leaves it out, for when you open it yourself. */
  trigger?: string | null;
  placeholder?: string;
  /** Opens and closes it from anywhere, together with ⌘ or Ctrl. null for none. */
  shortcut?: string | null;
  /** Where it opens. The whole page by default; an element keeps it inside a frame. */
  container?: HTMLElement | null;
  /** How long it takes to open, in ms. */
  speed?: number;
  className?: string;
};

/** Which letters of the text the query matches, and how good a match it is. Null when it isn't one. */
function match(text: string, query: string) {
  const lower = text.toLowerCase();
  const word = ` ${lower}`.indexOf(` ${query}`);
  const start = word >= 0 ? word : lower.indexOf(query);
  if (start >= 0) return { score: word >= 0 ? 3 : 2, hits: Array.from(query, (_, i) => start + i) };
  // Not in one piece: take the letters in order, wherever they are.
  const hits: number[] = [];
  for (const letter of query.replaceAll(" ", "")) {
    const at = lower.indexOf(letter, hits.length ? hits[hits.length - 1] + 1 : 0);
    if (at < 0) return null;
    hits.push(at);
  }
  return { score: 0, hits };
}

/** The rows to show, each with its place in the list: grouped before you type, best match first after. */
function find(commands: Command[], query: string) {
  const groups = [...new Set(commands.map((c) => c.group))];
  const found = query
    ? commands
        .flatMap((command) => {
          const label = match(command.label, query);
          const other = command.keywords?.some((k) => k.toLowerCase().startsWith(query));
          if (other && !label?.score) return [{ command, score: 1, hits: [] as number[] }];
          return label ? [{ command, ...label }] : [];
        })
        .sort((a, b) => b.score - a.score)
    : groups.flatMap((g) => commands.filter((c) => c.group === g)).map((command) => ({ command, score: 0, hits: [] as number[] }));

  let headings = 0;
  return found.map((row, i) => {
    const heading = query ? (i ? null : "Best matches") : row.command.group === found[i - 1]?.command.group ? null : row.command.group;
    if (heading) headings++;
    return { ...row, heading, top: headings * HEADING + i * ROW };
  });
}

const kbd = "shrink-0 pointer-coarse:hidden rounded-full bg-[#13181b]/[0.06] px-1.5 py-0.5 font-mono text-[10.5px] text-[#13181b]/60 dark:bg-white/[0.08] dark:text-white/60";
const muted = "text-[#13181b]/50 dark:text-white/50";

/** Everything you can do, one shortcut away: type a few letters of a command, and Enter runs it. */
export function CommandPalette({
  commands,
  open: openProp,
  onOpenChange,
  trigger = "Run a command",
  placeholder = "Type what you want to do",
  shortcut = "k",
  container,
  speed = 200,
  className = "",
}: CommandPaletteProps) {
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  // Opened from the keyboard, it's just there; from the pointer, it arrives.
  const [snap, setSnap] = useState(false);
  const isMac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iP/.test(navigator.platform),
    () => true,
  );

  function setOpen(next: boolean, byKey = false) {
    setSnap(byKey);
    setInner(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      // The first palette to answer keeps the key, so two on a page never open together.
      if (e.defaultPrevented || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== shortcut) return;
      e.preventDefault();
      setOpen(!open, true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      {trigger !== null && (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          // A click made with Enter or Space has no detail.
          onClick={(e) => setOpen(true, e.detail === 0)}
          className={`flex h-10 w-[260px] items-center gap-2.5 rounded-full bg-white px-4 text-[13px] text-[#13181b]/60 outline-offset-2 transition duration-150 hover:bg-[#e9eaeb] hover:text-[#13181b] focus-visible:outline-2 focus-visible:outline-current/40 active:scale-[0.98] dark:bg-[#1b2125] dark:text-white/60 dark:hover:bg-[#2a3137] dark:hover:text-white ${className}`}
        >
          {/* A bolt, not a magnifier: it does things, it doesn't look things up. */}
          <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" aria-hidden>
            <path d="M9 1.75 3.25 9H7.5L7 14.25 12.75 7H8.5Z" />
          </svg>
          <span className="flex-1 truncate text-left">{trigger}</span>
          {shortcut && (
            <kbd className={kbd}>
              {isMac ? "⌘" : "Ctrl "}
              {shortcut.toUpperCase()}
            </kbd>
          )}
        </button>
      )}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && <Panel commands={commands} placeholder={placeholder} framed={!!container} speed={snap ? 0 : speed} onClose={() => setOpen(false)} />}
          </AnimatePresence>,
          container ?? document.body,
        )}
    </>
  );
}

function Panel({ commands, placeholder, framed, speed, onClose }: { commands: Command[]; placeholder: string; framed: boolean; speed: number; onClose: () => void }) {
  const id = useId();
  const reduced = useReducedMotion();
  const present = useIsPresent();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  // The highlight glides after the pointer and jumps for keys.
  const [keyed, setKeyed] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const rows = find(commands, text.trim().toLowerCase());
  const current = Math.min(active, Math.max(0, rows.length - 1));

  // Focus moves in when it opens and goes back where it was when it starts closing.
  useEffect(() => {
    if (!present) return;
    const before = document.activeElement as HTMLElement | null;
    input.current?.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, [present]);

  function run(command?: Command) {
    if (!command) return;
    onClose();
    command.onSelect();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (rows.length) {
        const next = (current + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
        const { top, heading } = rows[next];
        const box = list.current!;
        setKeyed(true);
        setActive(next);
        // Scrolls the list only; scrollIntoView could move the page.
        box.scrollTop = Math.max(Math.min(box.scrollTop, top - (heading ? HEADING : 0)), top + ROW + 12 - box.clientHeight);
      }
    } else if (e.key === "Enter") run(rows[current]?.command);
    else if (e.key === "Escape") onClose();
    // The field is the only stop inside, so Tab stays put.
    else if (e.key !== "Tab") return;
    e.preventDefault();
  }

  return (
    <motion.div
      className={`${framed ? "absolute" : "fixed"} inset-0 z-50 flex items-start justify-center px-4 pt-[min(12%,96px)] text-[13px] text-[#13181b] dark:text-white`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none", transition: { duration: 0.1 } }}
      transition={{ duration: Math.min(speed, 160) / 1000 }}
    >
      <div className="absolute inset-0 bg-[#13181b]/20 dark:bg-black/50" onClick={onClose} aria-hidden />
      <motion.div
        role="dialog"
        aria-modal
        aria-label="Command palette"
        className="relative w-[460px] max-w-full overflow-hidden rounded-[20px] bg-white dark:bg-[#262d32]"
        initial={{ scale: reduced ? 1 : 0.97, y: reduced ? 0 : -6 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: speed / 1000, ease: [0.23, 1, 0.32, 1] }}
        // Pressing anything in here leaves the caret in the field.
        onMouseDown={(e) => e.target !== input.current && e.preventDefault()}
      >
        <div className="flex h-12 items-center gap-3 px-4">
          <Magnifier className={muted} />
          <input
            ref={input}
            role="combobox"
            aria-label={placeholder}
            aria-expanded
            aria-controls={`${id}-list`}
            aria-activedescendant={rows.length ? `${id}-${current}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            value={text}
            placeholder={placeholder}
            onChange={(e) => {
              setText(e.target.value);
              setActive(0);
              setKeyed(true);
              list.current!.scrollTop = 0;
            }}
            onKeyDown={onKeyDown}
            className="h-full min-w-0 flex-1 bg-transparent text-[14px] outline-none pointer-coarse:text-[16px] placeholder:text-[#13181b]/45 dark:placeholder:text-white/45"
          />
        </div>
        <div ref={list} id={`${id}-list`} role="listbox" aria-label="Commands" className="relative max-h-[264px] overflow-y-auto overscroll-contain p-1.5 pt-0 [scrollbar-width:none]">
          {rows.length > 0 && (
            <span
              aria-hidden
              className={`absolute inset-x-1.5 top-0 rounded-[14px] bg-[#13181b]/[0.06] dark:bg-white/[0.08] ${keyed ? "" : "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"}`}
              style={{ height: ROW, transform: `translateY(${rows[current].top}px)` }}
            />
          )}
          {rows.map(({ command, heading, hits }, i) => (
            <div key={command.id} role="presentation">
              {heading && (
                <p role="presentation" className={`flex items-center px-2.5 pt-1 text-[11.5px] ${muted}`} style={{ height: HEADING }}>
                  {heading}
                </p>
              )}
              <div
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === current}
                onPointerMove={() => {
                  setKeyed(false);
                  setActive(i);
                }}
                onClick={() => run(command)}
                className="relative flex cursor-pointer items-center gap-3 px-2.5"
                style={{ height: ROW }}
              >
                {command.icon && <span className={`shrink-0 ${muted}`}>{command.icon}</span>}
                <span className={`min-w-0 flex-1 truncate ${hits.length ? "text-[#13181b]/55 dark:text-white/55" : ""}`}>
                  {hits.length
                    ? Array.from(command.label, (letter, j) =>
                        hits.includes(j) ? (
                          <b key={j} className="font-semibold text-[#13181b] dark:text-white">
                            {letter}
                          </b>
                        ) : (
                          letter
                        ),
                      )
                    : command.label}
                </span>
                {command.current && (
                  <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Current">
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                )}
                {command.shortcut && <kbd className={kbd}>{command.shortcut}</kbd>}
              </div>
            </div>
          ))}
          {!rows.length && <p className={`px-2.5 py-6 text-center ${muted}`}>Nothing matches “{text.trim()}”</p>}
        </div>
        {/* How it works, in three keys. */}
        <p aria-hidden className={`flex items-center gap-4 px-4 pb-3 pt-2 text-[11.5px] pointer-coarse:hidden ${muted}`}>
          {["↑↓ choose", "↵ do it", "esc close"].map((tip) => {
            const [key, ...does] = tip.split(" ");
            return (
              <span key={key} className="flex items-center gap-1.5">
                <kbd className={kbd}>{key}</kbd>
                {does.join(" ")}
              </span>
            );
          })}
        </p>
      </motion.div>
    </motion.div>
  );
}

function Magnifier({ className = "" }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5 13.5 13.5" />
    </svg>
  );
}
