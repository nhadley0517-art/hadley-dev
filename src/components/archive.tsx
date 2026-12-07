"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultsOf, demos, type Values } from "@/demos";
import { catalogueNo, components, rooms, type Entry, type Room } from "@/lib/components";
import { searchFor, valuesFromSearch } from "@/lib/params";
import { Detail } from "./detail";
import { Fit } from "./fit";

const out = { duration: 0.42, ease: [0.16, 1, 0.3, 1] } as const;
const ui = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;

type Open = { slug: string; values: Values };
type View = "gallery" | "index";

/** Clicks on the piece itself shouldn't open it. */
const isInteractive = (el: EventTarget) =>
  !!(el as HTMLElement).closest?.("button, input, textarea, a, [role=switch], [role=slider], [role=tab]");

const roomId = (r: Room) => `room-${r.toLowerCase()}`;

export function Archive({ sources }: { sources: Record<string, string> }) {
  const [view, setView] = useState<View>("gallery");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Open | null>(null);
  const [current, setCurrent] = useState<Room>(rooms[0].name);

  /* ---------- URL: ?c= opens a piece, with its tuned values ---------- */

  const readUrl = useCallback(() => {
    const slug = new URLSearchParams(window.location.search).get("c");
    if (!slug || !demos[slug]) return setOpen(null);
    setOpen({ slug, values: valuesFromSearch(demos[slug].controls, window.location.search) });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    readUrl();
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [readUrl]);

  const show = useCallback((next: Open | null, push = true) => {
    setOpen(next);
    const url = next ? searchFor(next.slug, demos[next.slug].controls, next.values) : window.location.pathname;
    if (push) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  const openPiece = useCallback((slug: string) => show({ slug, values: defaultsOf(demos[slug].controls) }), [show]);
  const close = useCallback(() => show(null), [show]);
  const step = useCallback(
    (dir: 1 | -1) => {
      if (!open) return;
      const i = components.findIndex((c) => c.slug === open.slug);
      const next = components[(i + dir + components.length) % components.length].slug;
      show({ slug: next, values: defaultsOf(demos[next].controls) }, false);
    },
    [open, show],
  );

  /* ---------- Search and grouping ---------- */

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return components;
    return components.filter((c) => `${c.name} ${c.room} ${c.description}`.toLowerCase().includes(q));
  }, [query]);

  const groups = useMemo(
    () =>
      rooms
        .map((r, i) => ({ ...r, index: i + 1, items: matches.filter((c) => c.room === r.name) }))
        .filter((g) => g.items.length > 0),
    [matches],
  );

  /* ---------- Scroll spy: the rail follows the room you're in ---------- */

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let active = groups[0]?.name;
      for (const g of groups) {
        const el = document.getElementById(roomId(g.name));
        if (el && el.getBoundingClientRect().top <= line) active = g.name;
      }
      if (atBottom && groups.length) active = groups[groups.length - 1].name;
      if (active) setCurrent(active);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [groups, view]);

  const jump = (r: Room) => {
    setCurrent(r);
    document.getElementById(roomId(r))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <header className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-6 pt-7 sm:px-10">
        <Link href="/" className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-ink" aria-hidden />
          hadley.dev
        </Link>
        <span className="font-mono text-[11px] text-ink-3">
          {components.length} works · {rooms.length} rooms
        </span>
      </header>

      <div className="mx-auto w-full max-w-[1320px] px-6 sm:px-10">
        <section className="pb-16 pt-24 sm:pt-28">
          {/* Two lines, each a whole sentence — no widows at any width that fits them. */}
          <p className="text-[26px] leading-[34px] tracking-[-0.022em] [text-wrap:balance]">
            <span className="text-ink">A small collection of interactions, decided carefully.</span>
            <br className="hidden sm:block" />{" "}
            <span className="text-ink-4">Each piece is one file. Open it, tune it, take it home.</span>
          </p>
        </section>

        <div className="grid grid-cols-1 gap-10 pb-40 lg:grid-cols-[184px_minmax(0,1fr)] lg:gap-14">
          <Rail
            view={view}
            onView={setView}
            query={query}
            onQuery={setQuery}
            groups={groups}
            current={current}
            onJump={jump}
          />

          <main className="min-w-0">
            {groups.length === 0 && <p className="py-24 text-ink-3">Nothing in the collection matches “{query}”.</p>}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={ui}>
                {view === "gallery" ? (
                  groups.map((g) => (
                    <RoomSection key={g.name} name={g.name} note={g.note} index={g.index} count={g.items.length}>
                      <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                        {g.items.map((c) => (
                          <article key={c.slug}>
                            <Plinth entry={c} onOpen={() => openPiece(c.slug)} />
                            <Placard entry={c} onOpen={() => openPiece(c.slug)} />
                          </article>
                        ))}
                      </div>
                    </RoomSection>
                  ))
                ) : (
                  <Catalogue groups={groups} onOpen={openPiece} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-[1320px] justify-between px-6 pb-10 font-mono text-[11px] text-ink-3 sm:px-10">
        <span>hadley.dev</span>
        <span>Light only. One color, and it means: this needs you.</span>
      </footer>

      <AnimatePresence>
        {open && (
          <Detail
            key="detail"
            slug={open.slug}
            values={open.values}
            source={sources[open.slug] ?? ""}
            onValues={(values) => show({ slug: open.slug, values }, false)}
            onClose={close}
            onStep={step}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- Rail ---------- */

type Group = { name: Room; note: string; index: number; items: Entry[] };

function Rail({
  view,
  onView,
  query,
  onQuery,
  groups,
  current,
  onJump,
}: {
  view: View;
  onView: (v: View) => void;
  query: string;
  onQuery: (q: string) => void;
  groups: Group[];
  current: Room;
  onJump: (r: Room) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  // "/" jumps to search, like most catalogues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <aside className="min-w-0 lg:sticky lg:top-8 lg:self-start">
      <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
        <ViewSwitch view={view} onChange={onView} />
        <label className="flex h-9 items-center gap-2 rounded-full bg-fill pl-3.5 pr-2 text-ink-3 transition-colors focus-within:bg-fill-2 sm:w-60 lg:w-full">
          <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5 13.5 13.5" />
          </svg>
          <input
            ref={input}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                onQuery("");
                e.currentTarget.blur();
              }
            }}
            placeholder="Search"
            aria-label="Search the collection"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-3"
          />
          <kbd className="grid h-5 min-w-5 place-items-center rounded-full bg-surface px-1.5 font-mono text-[10.5px] text-ink-3">
            /
          </kbd>
        </label>
      </div>

      <nav aria-label="Rooms" className="mt-8 hidden lg:block">
        <p className="mb-3 font-mono text-[11px] text-ink-4">Rooms</p>
        <ul className="flex flex-col">
          {groups.map((g) => {
            const on = g.name === current;
            return (
              <li key={g.name}>
                <button
                  type="button"
                  onClick={() => onJump(g.name)}
                  aria-current={on ? "location" : undefined}
                  className={`relative flex h-8 w-full items-center gap-2.5 pl-3.5 text-left transition-colors duration-200 ease-ui ${
                    on ? "text-ink" : "text-ink-3 hover:text-ink-2"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="rail-dot"
                      className="absolute left-0 top-1/2 size-1 -translate-y-1/2 rounded-full bg-ink"
                      transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}
                    />
                  )}
                  <span className="flex-1">{g.name}</span>
                  <span className="font-mono text-[10.5px] tabular-nums text-ink-4">{g.items.length}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Below lg, rooms become a scrollable row of jumps. */}
      <nav aria-label="Rooms" className="-mx-6 mt-5 flex gap-1 overflow-x-auto px-6 [scrollbar-width:none] lg:hidden">
        {groups.map((g) => (
          <button
            key={g.name}
            type="button"
            onClick={() => onJump(g.name)}
            className={`h-8 shrink-0 rounded-full px-3 transition-colors ${
              g.name === current ? "bg-ink text-canvas" : "bg-fill text-ink-2"
            }`}
          >
            {g.name}
          </button>
        ))}
      </nav>
    </aside>
  );
}

function ViewSwitch({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <div className="grid h-9 grid-cols-2 rounded-full bg-fill p-[3px] sm:w-44 lg:w-full" role="radiogroup" aria-label="View">
      {(["gallery", "index"] as const).map((v) => {
        const on = view === v;
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={`relative rounded-full text-[12.5px] capitalize transition-colors duration-200 ease-ui focus-visible:shadow-focus ${
              on ? "text-canvas" : "text-ink-3 hover:text-ink"
            }`}
          >
            {on && (
              <motion.span
                layoutId="view-thumb"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", visualDuration: 0.32, bounce: 0.15 }}
              />
            )}
            <span className="relative">{v}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Rooms ---------- */

function RoomSection({
  name,
  note,
  index,
  count,
  children,
}: {
  name: Room;
  note: string;
  index: number;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section id={roomId(name)} data-room={name} className="scroll-mt-8 pb-20">
      <header className="mb-7 flex items-baseline gap-4">
        <span className="font-mono text-[11px] tabular-nums text-ink-4">{String(index).padStart(2, "0")}</span>
        <h2 className="text-[15px] tracking-[-0.01em] text-ink">{name}</h2>
        <p className="hidden text-ink-3 sm:block">{note}</p>
        <span className="ml-auto whitespace-nowrap font-mono text-[11px] tabular-nums text-ink-4">
          {count} {count === 1 ? "work" : "works"}
        </span>
      </header>
      {children}
    </section>
  );
}

/* ---------- Gallery ---------- */

function Replay({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  const [spins, setSpins] = useState(0);
  return (
    <button
      type="button"
      aria-label="Replay"
      onClick={() => {
        setSpins((s) => s + 1);
        onClick();
      }}
      className={`grid size-8 place-items-center rounded-full bg-white text-ink-2 transition-[color,opacity,transform] duration-200 ease-ui hover:text-ink active:scale-90 focus-visible:opacity-100 focus-visible:shadow-focus ${className}`}
    >
      <motion.svg
        viewBox="0 0 16 16"
        className="size-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={{ rotate: spins * -360 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <path d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71" />
        <path d="M2.5 2.5v2.25h2.25" />
      </motion.svg>
    </button>
  );
}

function Plinth({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const def = demos[entry.slug];
  const [values] = useState(() => defaultsOf(def.controls));
  const [run, setRun] = useState(0);
  const Demo = def.Component;

  return (
    <div
      onClick={(e) => !isInteractive(e.target) && onOpen()}
      className="group relative aspect-[5/4] cursor-zoom-in overflow-hidden rounded-[24px] bg-tile transition-colors duration-300 ease-ui hover:bg-[#efeff0]"
    >
      <Fit>
        <Demo key={run} values={values} />
      </Fit>
      <span className="pointer-events-none absolute right-3.5 top-3.5 grid size-8 place-items-center rounded-full bg-white text-ink-2 opacity-0 transition-opacity duration-200 ease-ui group-hover:opacity-100">
        <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
          <path d="M5.5 10.5l5-5M6 5.5h4.5V10" />
        </svg>
      </span>
      <Replay
        onClick={() => setRun((r) => r + 1)}
        className="absolute bottom-3.5 right-3.5 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
      />
    </div>
  );
}

/** The museum label: name and number, one line of intent. */
function Placard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  return (
    <div className="mt-4 grid grid-cols-[1fr_auto] gap-x-4 px-1">
      <button
        type="button"
        onClick={onOpen}
        className="justify-self-start text-left text-ink decoration-ink-4 underline-offset-4 hover:underline"
      >
        {entry.name}
      </button>
      <span className="font-mono text-[11px] leading-5 tabular-nums text-ink-4">{catalogueNo(entry.no)}</span>
      <p className="col-span-2 mt-0.5 max-w-[34ch] text-ink-3">{entry.description}</p>
    </div>
  );
}

/* ---------- Index ---------- */

/**
 * A catalogue list. Hover only highlights; clicking selects, and the preview
 * stays on your selection so you can play with it. Double-click or Open to enter.
 */
function Catalogue({ groups, onOpen }: { groups: Group[]; onOpen: (slug: string) => void }) {
  const first = groups[0]?.items[0]?.slug;
  const [picked, setPicked] = useState<string | undefined>(first);
  const [hover, setHover] = useState<string | null>(null);
  const visible = groups.some((g) => g.items.some((c) => c.slug === picked));
  const selected = visible ? picked : first;
  const entry = components.find((c) => c.slug === selected);

  return (
    <div className="grid gap-10 xl:grid-cols-[1fr_400px]">
      <div onPointerLeave={() => setHover(null)}>
        {groups.map((g) => (
          <RoomSection key={g.name} name={g.name} note={g.note} index={g.index} count={g.items.length}>
            <ul className="-mt-3">
              {g.items.map((c) => {
                const on = c.slug === selected;
                const dim = hover !== null && hover !== c.slug && !on;
                return (
                  <li key={c.slug}>
                    <button
                      type="button"
                      onClick={() => setPicked(c.slug)}
                      onDoubleClick={() => onOpen(c.slug)}
                      onPointerEnter={() => setHover(c.slug)}
                      aria-pressed={on}
                      className="relative grid w-full grid-cols-[48px_minmax(0,1fr)] items-baseline gap-4 rounded-[12px] px-3 py-3 text-left sm:grid-cols-[48px_minmax(0,0.8fr)_minmax(0,1.2fr)] transition-opacity duration-300 ease-ui focus-visible:shadow-focus"
                      style={{ opacity: dim ? 0.4 : 1 }}
                    >
                      {on && (
                        <motion.span
                          layoutId="catalogue-selected"
                          className="absolute inset-0 rounded-[12px] bg-fill"
                          transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}
                        />
                      )}
                      <span className="relative font-mono text-[11px] tabular-nums text-ink-4">{catalogueNo(c.no)}</span>
                      <span className="relative text-ink">{c.name}</span>
                      <span className="relative hidden truncate text-ink-3 sm:block">{c.description}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </RoomSection>
        ))}
      </div>

      <div className="hidden xl:block">
        <div className="sticky top-8">
          {entry && <IndexPreview key={entry.slug} entry={entry} onOpen={() => onOpen(entry.slug)} />}
        </div>
      </div>
    </div>
  );
}

function IndexPreview({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const def = demos[entry.slug];
  const Demo = def.Component;
  const [run, setRun] = useState(0);
  const [values] = useState(() => defaultsOf(def.controls));

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={out}>
      <div className="relative aspect-[5/4] overflow-hidden rounded-[24px] bg-tile">
        <Fit>
          <Demo key={run} values={values} />
        </Fit>
        <Replay onClick={() => setRun((r) => r + 1)} className="absolute bottom-3.5 right-3.5" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4 px-1">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="text-ink">{entry.name}</span>
            <span className="font-mono text-[11px] text-ink-4">{catalogueNo(entry.no)}</span>
          </div>
          <p className="mt-0.5 text-ink-3">{entry.description}</p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-ink px-3.5 text-canvas transition-[background-color,transform] duration-150 hover:bg-ink/85 active:scale-[0.97] focus-visible:shadow-focus"
        >
          Open
          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
            <path d="M5.5 10.5l5-5M6 5.5h4.5V10" />
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
