"use client";

import { useId, useState } from "react";

export type AccordionItem = { id: string; title: string; content: React.ReactNode };

export type AccordionProps = {
  items: AccordionItem[];
  /** "single" closes the open one when you open another; "multiple" lets several stay open. */
  type?: "single" | "multiple";
  /** The ids of the open items, if you want to control them. */
  open?: string[];
  defaultOpen?: string[];
  onOpenChange?: (open: string[]) => void;
  /** How long a panel takes to open, in ms. 0 snaps. */
  speed?: number;
  className?: string;
};

/** Questions that open in place. The plus turns into a minus by one stroke rotating flat. */
export function Accordion({ items, type = "single", open: controlled, defaultOpen = [], onOpenChange, speed = 260, className = "" }: AccordionProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  // Opened from the keyboard, a panel snaps.
  const [keyed, setKeyed] = useState(false);

  function toggle(key: string, viaKeys: boolean) {
    const others = type === "multiple" ? open.filter((k) => k !== key) : [];
    const next = open.includes(key) ? others : [...others, key];
    setKeyed(viaKeys);
    setInner(next);
    onOpenChange?.(next);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1;
    const to = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    document.getElementById(`${id}-${items[to].id}`)?.focus();
  }

  return (
    <div
      className={`w-full text-[#13181b] dark:text-white [&_*]:ease-[cubic-bezier(0.23,1,0.32,1)] ${className}`}
      style={{ "--speed": `${keyed ? 0 : speed}ms` } as React.CSSProperties}
    >
      {items.map((item, i) => {
        const on = open.includes(item.id);
        return (
          <div key={item.id} className="mb-1.5 rounded-[20px] bg-white last:mb-0 dark:bg-[#1b2125]">
            <h3>
              <button
                id={`${id}-${item.id}`}
                type="button"
                aria-expanded={on}
                aria-controls={`${id}-${item.id}-panel`}
                onClick={(e) => toggle(item.id, e.detail === 0)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="group flex min-h-12 w-full items-center justify-between gap-4 rounded-[20px] px-5 py-3 text-left text-[14px] outline-current/40 focus-visible:outline-2"
              >
                {item.title}
                <span className="-mr-1.5 grid size-7 shrink-0 place-items-center rounded-full bg-current/0 transition-colors duration-150 group-hover:bg-current/8">
                  <svg viewBox="0 0 16 16" className="size-4 opacity-55 transition-opacity duration-150 group-hover:opacity-100" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden>
                    <path d="M3.5 8h9" />
                    <path d="M8 3.5v9" className="origin-center transition-transform duration-(--speed) group-aria-expanded:rotate-90 motion-reduce:transition-none" />
                  </svg>
                </span>
              </button>
            </h3>
            {/* A grid row going from 0fr to 1fr is how CSS animates to a height it doesn't know. */}
            <div
              id={`${id}-${item.id}-panel`}
              role="region"
              aria-labelledby={`${id}-${item.id}`}
              className={`grid transition-[grid-template-rows,opacity,visibility] duration-(--speed) motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0"}`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="pb-5 pl-5 pr-12 text-[13px] leading-[1.55] opacity-65">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
