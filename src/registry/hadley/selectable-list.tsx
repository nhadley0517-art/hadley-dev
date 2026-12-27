"use client";

import { useRef, useState } from "react";

export type ListItem = { id: string; title: string; meta?: string };
export type BulkAction = { label: string; onSelect: (ids: string[]) => void; danger?: boolean };

type SelectableListProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: ListItem[];
  /** What can be done with the picked rows. Running one clears the selection. */
  actions: BulkAction[];
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
};

const checkbox =
  "peer absolute inset-0 appearance-none rounded-[14px] outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-current/40";

/** Pick rows and the header fills with ink, holding what you can do with them. */
export function SelectableList({ items, actions, selected, onSelectedChange, className = "", ...props }: SelectableListProps) {
  const [inner, setInner] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  // The row a Shift-click measures from.
  const anchor = useRef(0);

  const ids = items.map((item) => item.id);
  const picked = ids.filter((id) => (selected ?? inner).includes(id));
  const boxes = () => [...root.current!.querySelectorAll<HTMLInputElement>("input")];

  function pick(next: string[]) {
    const ordered = ids.filter((id) => next.includes(id));
    setInner(ordered);
    onSelectedChange?.(ordered);
  }

  /** Flips a row. With Shift, every row since the last one you touched follows it. */
  function toggle(index: number, shift: boolean) {
    const from = shift ? anchor.current : index;
    const range = ids.slice(Math.min(from, index), Math.max(from, index) + 1);
    const on = !picked.includes(ids[index]);
    pick(on ? [...picked, ...range] : picked.filter((id) => !range.includes(id)));
    anchor.current = index;
  }

  // The action bar hides once nothing is picked, so focus goes back to the header checkbox.
  function clear() {
    pick([]);
    boxes()[0].focus({ preventScroll: true });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && picked.length) {
      e.preventDefault();
      pick([]);
    } else if (e.key === "a" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      pick(ids);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const at = boxes().indexOf(e.target as HTMLInputElement);
      if (at < 0) return;
      e.preventDefault();
      const next = boxes()[at + (e.key === "ArrowDown" ? 1 : -1)];
      next?.focus();
      // The header checkbox comes first, so row n is box n + 1. Shift carries the pick along.
      const row = boxes().indexOf(next) - 1;
      if (e.shiftKey && row >= 0) {
        pick([...picked, ...ids.slice(Math.max(0, Math.min(at - 1, row)), Math.max(at - 1, row) + 1)]);
        anchor.current = row;
      }
    }
  }

  const all = picked.length === ids.length && ids.length > 0;
  const some = picked.length > 0;
  const barButton =
    "h-8 rounded-full px-3 font-medium transition duration-150 hover:bg-current/12 focus-visible:outline-2 focus-visible:outline-current/40 active:scale-[0.97]";

  return (
    <div ref={root} onKeyDown={onKeyDown} className={`w-[380px] max-w-full select-none text-[13.5px] text-[#13181b] dark:text-white ${className}`} {...props}>
      <div data-some={some || undefined} className="group relative mb-1 flex h-11 items-center gap-3 px-3 transition-colors duration-150 data-some:text-white dark:data-some:text-[#13181b]">
        <span className="absolute inset-0 rounded-[14px] bg-[#13181b] transition-[clip-path] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(100%_0_0_0)] group-data-some:[clip-path:inset(0)] motion-reduce:transition-none dark:bg-white" />
        <input
          type="checkbox"
          aria-label="Select all"
          checked={all}
          disabled={!ids.length}
          ref={(el) => {
            if (el) el.indeterminate = some && !all;
          }}
          onChange={() => pick(all ? [] : ids)}
          className={checkbox}
        />
        <Box d={some && !all ? "M4 8h8" : undefined} />
        <span className="pointer-events-none relative flex-1 whitespace-nowrap tabular-nums" aria-live="polite">
          {some ? `${picked.length} selected` : "Select all"}
        </span>
        <div inert={!some} className="relative -mr-1.5 flex text-[13px] opacity-0 transition-opacity duration-150 group-data-some:opacity-100">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                action.onSelect(picked);
                clear();
              }}
              className={`${barButton} ${action.danger ? "text-[var(--signal,#e4572e)]" : ""}`}
            >
              {action.label}
            </button>
          ))}
          <button type="button" onClick={clear} className={barButton}>
            Clear
          </button>
        </div>
      </div>

      <ul className="flex flex-col gap-0.5">
        {items.map((item, i) => (
          <li key={item.id} className="relative flex h-11 items-center gap-3 px-3">
            <input
              type="checkbox"
              aria-label={item.title}
              checked={picked.includes(item.id)}
              onChange={(e) => toggle(i, (e.nativeEvent as MouseEvent).shiftKey)}
              className={`${checkbox} transition-colors duration-150 checked:bg-current/7 hover:not-checked:bg-current/4 hover:checked:bg-current/10`}
            />
            <Box />
            <span className="pointer-events-none relative min-w-0 flex-1 truncate">{item.title}</span>
            {item.meta && <span className="pointer-events-none relative shrink-0 text-[12px] tabular-nums opacity-50">{item.meta}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What the checkbox before it looks like. The real one is invisible and covers the whole row. */
function Box({ d = "M3.5 8.5 6.5 11.5 12.5 4.5" }: { d?: string }) {
  return (
    <span className="pointer-events-none relative grid size-[18px] shrink-0 place-items-center rounded-full bg-current/12 transition duration-150 ease-out peer-[:hover:not(:checked,:indeterminate)]:bg-current/20 peer-checked:bg-current peer-indeterminate:bg-current peer-active:scale-90 motion-reduce:transition-none [&_path]:transition-[stroke-dashoffset] [&_path]:duration-200 [&_path]:ease-out [&_path]:[stroke-dasharray:1] [&_path]:[stroke-dashoffset:1] peer-checked:[&_path]:[stroke-dashoffset:0] peer-indeterminate:[&_path]:[stroke-dashoffset:0] motion-reduce:[&_path]:transition-none [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100 peer-indeterminate:[&>svg]:opacity-100">
      <svg viewBox="0 0 16 16" className="size-3 stroke-white in-data-some:stroke-[#13181b] dark:stroke-[#13181b] dark:in-data-some:stroke-white" fill="none" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} pathLength={1} />
      </svg>
    </span>
  );
}
