"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Glide } from "@/registry/hadley/glide";
import { Tooltip } from "@/registry/hadley/tooltip";
import { hover, useAutoplay, wait } from "./_press";

const tools = [
  { label: "Bold", shortcut: "⌘B", d: "M4.5 3h4.25a2.5 2.5 0 0 1 0 5H4.5ZM4.5 8h5a2.5 2.5 0 0 1 0 5h-5Z" },
  { label: "Italic", shortcut: "⌘I", d: "M9.5 3h-3M9.5 13h-3M8 3 6.5 13" },
  { label: "Underline", shortcut: "⌘U", d: "M4.5 2.5V7a3.5 3.5 0 0 0 7 0V2.5M4 13.5h8" },
  { label: "Highlight", d: "m9.5 2.75 3.75 3.75-5.5 5.5H4v-3.75ZM2.75 14h10.5" },
  { label: "Clear formatting", detail: "Back to plain text", d: "M3.5 3h9M8 3v4M8 10v3M2.5 13.5l11-11" },
];

export default function Demo({ values: v }: DemoProps) {
  const [on, setOn] = useState<string[]>(["Bold"]);
  const [at, setAt] = useState<HTMLElement | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Rests on the first tool until its tip shows, then slides along: the rest open at once.
  useAutoplay(async (alive) => {
    const buttons = [...root.current!.querySelectorAll("button")];
    await wait(900);
    for (const [i, b] of buttons.entries()) {
      if (!alive()) return;
      hover(b, true, buttons[i - 1]);
      await wait(i ? 750 : (v.delay as number) + 900);
    }
    hover(buttons[buttons.length - 1], false);
    await wait(1200);
  }, [v.delay]);

  const press = (label: string) => setOn(label === "Clear formatting" ? [] : on.includes(label) ? on.filter((x) => x !== label) : [...on, label]);

  return (
    <div ref={root} className="grid h-[140px] w-[320px] place-items-center text-[#13181b] dark:text-white">
      <div role="toolbar" aria-label="Formatting" onPointerLeave={() => setAt(null)} className="relative flex gap-1 rounded-full bg-white p-1 dark:bg-[#1b2125]">
        <Glide at={at} radius={999} />
        {tools.map(({ label, shortcut, detail, d }) => (
          <Tooltip key={label} label={label} shortcut={shortcut} detail={detail} delay={v.delay as number}>
            <button
              type="button"
              aria-label={label}
              aria-pressed={label === "Clear formatting" ? undefined : on.includes(label)}
              onClick={() => press(label)}
              // The tooltip's wrapper is what sits in the toolbar.
              onPointerEnter={(e) => setAt(e.currentTarget.parentElement)}
              className="grid size-9 place-items-center rounded-full text-[#13181b]/65 transition duration-150 hover:text-[#13181b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13181b]/40 active:scale-[0.94] aria-pressed:bg-[#13181b] aria-pressed:text-white dark:text-white/65 dark:hover:text-white dark:focus-visible:outline-white/40 dark:aria-pressed:bg-white dark:aria-pressed:text-[#13181b]"
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={d} />
              </svg>
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
