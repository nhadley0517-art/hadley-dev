"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

const ROW = 36;

export type SearchItem = {
  id: string;
  label: string;
  /** A few words on the right, like a group. */
  hint?: string;
};

type ExpandingSearchProps = {
  items: SearchItem[];
  /** Searches to offer before anything is typed. */
  recent?: string[];
  onSelect?: (item: SearchItem) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** How wide it opens, in px. */
  width?: number;
  /** The most results it shows. */
  limit?: number;
  /** A key that opens it from anywhere on the page. null for none. */
  shortcut?: string | null;
  /** How long it takes to open, in ms. */
  speed?: number;
  className?: string;
};

/** Where the query matches, trying the start of a word first. -1 is no match. */
function matchAt(label: string, query: string) {
  const text = label.toLowerCase();
  const word = ` ${text}`.indexOf(` ${query}`);
  return word >= 0 ? word : text.indexOf(query);
}

/** A search icon that grows leftward into a field, over whatever is beside it, and pours its matches out underneath. */
export function ExpandingSearch({
  items,
  recent = [],
  onSelect,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Search",
  width = 300,
  limit = 6,
  shortcut = "/",
  speed = 240,
  className = "",
}: ExpandingSearchProps) {
  const id = useId();
  const reduced = useReducedMotion();
  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  const [open, setOpen] = useState(!!text);
  const [listing, setListing] = useState(false);
  const [active, setActive] = useState(0);
  // Whatever the keyboard does happens at once; the pointer gets the motion.
  const [keyed, setKeyed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const plate = useRef<HTMLButtonElement>(null);

  const query = text.trim().toLowerCase();
  const rows = query
    ? items
        .map((item) => ({ id: item.id, label: item.label, hint: item.hint, at: matchAt(item.label, query), item }))
        .filter((row) => row.at >= 0)
        .sort((a, b) => a.at - b.at)
        .slice(0, limit)
    : recent.slice(0, limit).map((label) => ({ id: label, label, hint: undefined, at: 0, item: undefined }));
  const listShown = open && listing && (rows.length > 0 || !!query);
  const current = Math.min(active, Math.max(0, rows.length - 1));
  const duration = keyed || reduced ? 0 : speed;

  function show(byKey: boolean) {
    setKeyed(byKey);
    setOpen(true);
    setListing(true);
    input.current?.focus({ preventScroll: true });
  }

  /** Folds the list, and the field too when there's nothing in it. */
  function leave() {
    setListing(false);
    if (!text) setOpen(false);
  }

  function search(next: string) {
    setInner(next);
    onValueChange?.(next);
    setActive(0);
    setListing(true);
  }

  function pick(row: (typeof rows)[number]) {
    search(row.label);
    if (!row.item) return;
    setListing(false);
    onSelect?.(row.item);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setKeyed(true);
      if (!listShown) setListing(true);
      else if (rows.length) setActive((current + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length);
    } else if (e.key === "Enter" && listShown && rows.length) {
      e.preventDefault();
      pick(rows[current]);
    } else if (e.key === "Escape") {
      // One step back at a time: the results, then the text, then the field.
      e.preventDefault();
      setKeyed(true);
      if (listShown && query) setListing(false);
      else if (text) search("");
      else {
        leave();
        plate.current?.focus({ preventScroll: true });
      }
    }
  }

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      if (e.key !== shortcut || typing || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      show(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  return (
    // Only as big as the icon, so opening never moves the layout.
    <div
      className={`relative size-10 shrink-0 text-[13px] text-[#13181b] dark:text-white ${open ? "z-20" : ""} ${className}`}
      // Pressing a result or a button leaves the caret in the field.
      onMouseDown={(e) => e.target !== input.current && e.preventDefault()}
      onBlur={(e) => {
        // Switching to another window also blurs the field, but it stays the active element.
        if (document.activeElement !== e.target && !e.currentTarget.contains(e.relatedTarget)) leave();
      }}
    >
      <div
        className="absolute right-0 top-0 flex h-10 max-w-[calc(100vw-2rem)] items-center bg-white transition-[clip-path] ease-[cubic-bezier(0.23,1,0.32,1)] dark:bg-[#1b2125]"
        style={{ width, transitionDuration: `${duration}ms`, clipPath: `inset(0 0 0 ${open ? "0px" : "calc(100% - 40px)"} round 20px)` }}
      >
        <div className={`flex h-full min-w-0 flex-1 items-center gap-2 pl-4 transition-opacity duration-150 ${open ? "" : "pointer-events-none opacity-0"}`}>
          <input
            ref={input}
            role="combobox"
            aria-label={placeholder}
            aria-expanded={listShown}
            aria-controls={`${id}-list`}
            aria-activedescendant={listShown && rows.length ? `${id}-${current}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            enterKeyHint="search"
            value={text}
            placeholder={placeholder}
            tabIndex={open ? 0 : -1}
            onFocus={() => setListing(true)}
            onClick={() => setListing(true)}
            onChange={(e) => search(e.target.value)}
            onKeyDown={onKeyDown}
            className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] outline-none pointer-coarse:text-[16px] placeholder:text-[#13181b]/45 dark:placeholder:text-white/45"
          />
          {text ? (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => {
                search("");
                input.current?.focus({ preventScroll: true });
              }}
              className="grid size-6 shrink-0 place-items-center rounded-full text-[#13181b]/50 outline-none transition-colors hover:text-[#13181b] focus-visible:bg-[#13181b]/[0.08] dark:text-white/50 dark:hover:text-white dark:focus-visible:bg-white/[0.12]"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
              </svg>
            </button>
          ) : (
            shortcut && (
              <kbd aria-hidden className="grid pointer-coarse:hidden size-5 shrink-0 place-items-center rounded-full bg-[#13181b]/[0.06] font-mono text-[10.5px] text-[#13181b]/50 dark:bg-white/[0.08] dark:text-white/50">
                {shortcut}
              </kbd>
            )
          )}
        </div>
        <button
          ref={plate}
          type="button"
          aria-label={placeholder}
          aria-expanded={open}
          tabIndex={open ? -1 : 0}
          // A click made with Enter or Space has no detail.
          onClick={(e) => show(e.detail === 0)}
          className="grid size-10 shrink-0 place-items-center rounded-full text-[#13181b]/60 outline-none transition-colors hover:text-[#13181b] focus-visible:bg-[#13181b]/[0.1] dark:text-white/60 dark:hover:text-white dark:focus-visible:bg-white/[0.14]"
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5 13.5 13.5" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {listShown && (
          <motion.div
            className="absolute right-0 top-[calc(100%+6px)] max-w-[calc(100vw-2rem)] bg-white p-1.5 dark:bg-[#262d32]"
            style={{ width }}
            initial={{ clipPath: "inset(0% 0% 100% 0% round 20px)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 20px)" }}
            exit={{ opacity: 0, pointerEvents: "none", transition: { duration: keyed ? 0 : 0.1 } }}
            transition={{ duration: duration / 1000, ease: [0.23, 1, 0.32, 1] }}
          >
            {!query && <p className="px-2.5 py-1 text-[11.5px] text-[#13181b]/50 dark:text-white/50">Recent</p>}
            {!rows.length && <p className="px-2.5 py-2 text-[#13181b]/50 dark:text-white/50">Nothing matches “{text.trim()}”</p>}
            <div id={`${id}-list`} role="listbox" aria-label="Results" className="relative">
              {rows.length > 0 && (
                <span
                  aria-hidden
                  className={`absolute inset-x-0 top-0 rounded-[14px] bg-[#13181b]/[0.06] dark:bg-white/[0.08] ${keyed ? "" : "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"}`}
                  style={{ height: ROW, transform: `translateY(${current * ROW}px)` }}
                />
              )}
              {rows.map((row, i) => (
                <div
                  key={row.id}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === current}
                  onPointerMove={() => {
                    setKeyed(false);
                    setActive(i);
                  }}
                  onClick={() => pick(row)}
                  className="relative flex cursor-pointer items-center gap-2.5 px-2.5"
                  style={{ height: ROW }}
                >
                  <span className={`min-w-0 flex-1 truncate ${query ? "text-[#13181b]/55 dark:text-white/55" : ""}`}>
                    {row.label.slice(0, row.at)}
                    <b className="font-semibold text-[#13181b] dark:text-white">{row.label.slice(row.at, row.at + query.length)}</b>
                    {row.label.slice(row.at + query.length)}
                  </span>
                  {row.hint && <span className="shrink-0 text-[11.5px] text-[#13181b]/50 dark:text-white/50">{row.hint}</span>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {listShown && query && `${rows.length || "No"} result${rows.length === 1 ? "" : "s"}`}
      </span>
    </div>
  );
}
