"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Glide } from "./glide";

/** The widths of a separator and of the "…" button, in px. */
const SEPARATOR = 20;
const MORE = 28;

export type Crumb = { label: string; href?: string };

export type BreadcrumbsProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** From the top level down to the page you're on, which is last. */
  items: Crumb[];
  /** Called with the picked level's place in `items`. If it has an `href`, preventDefault() lets you route it yourself. */
  onNavigate?: (index: number, event: React.MouseEvent) => void;
};

/** A trail that folds its middle into "…" when it runs out of room, and lists what it hid when you open it. */
export function Breadcrumbs({ items, onNavigate, className = "", ...props }: BreadcrumbsProps) {
  const nav = useRef<HTMLElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [folded, setFolded] = useState(0);

  // Fold levels from the top down, skipping the first, until the rest fits.
  useLayoutEffect(() => {
    if (!nav.current || !ruler.current) return;
    const box = nav.current;
    const labels = ruler.current;
    const measure = () => {
      const widths = Array.from(labels.children, (el) => (el as HTMLElement).offsetWidth + 1 + SEPARATOR);
      let total = widths.reduce((sum, width) => sum + width, -SEPARATOR);
      let count = 0;
      while (total > box.clientWidth && count < items.length - 2) {
        if (count === 0) total += MORE + SEPARATOR;
        count++;
        total -= widths[count];
      }
      setFolded(count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(labels);
    return () => observer.disconnect();
  }, [items]);

  const crumb = (index: number, style: string) => {
    const { label, href } = items[index];
    const shared = {
      "aria-current": index === items.length - 1 ? ("page" as const) : undefined,
      className: `outline-current/40 focus-visible:outline-2 ${style}`,
      onClick: (e: React.MouseEvent) => onNavigate?.(index, e),
      children: label,
    };
    return href ? <a href={href} {...shared} /> : <button type="button" {...shared} />;
  };

  const level = (_: Crumb, index: number) =>
    (index === 0 || index > folded) && (
      <li key={index} className="flex min-w-0 items-center">
        {index > 0 && <Separator />}
        {crumb(
          index,
          "truncate rounded-[4px] text-[#13181b]/55 transition-colors hover:text-[#13181b] aria-[current]:font-medium aria-[current]:text-[#13181b] dark:text-white/55 dark:hover:text-white dark:aria-[current]:text-white",
        )}
      </li>
    );

  // The picked level leaves the menu, so focus follows it into the trail.
  const focusCurrent = () => requestAnimationFrame(() => nav.current?.querySelector<HTMLElement>("[aria-current]")?.focus({ preventScroll: true }));

  return (
    <nav ref={nav} aria-label="Breadcrumb" className={`relative min-w-0 text-[13.5px] ${className}`} {...props}>
      {/* Every label at its natural width, out of sight, to measure. */}
      <div aria-hidden className="invisible absolute inset-x-0 h-0 overflow-hidden">
        <div ref={ruler} className="flex w-max font-medium whitespace-nowrap">
          {items.map((item, i) => (
            <span key={i}>{item.label}</span>
          ))}
        </div>
      </div>
      <ol className="flex h-7 items-center whitespace-nowrap">
        {items.slice(0, 1).map(level)}
        {folded > 0 && (
          <li className="flex shrink-0 items-center">
            <Separator />
            <More onPick={focusCurrent}>
              {items.slice(1, folded + 1).map((_, i) => (
                <li key={i}>{crumb(i + 1, "relative flex h-8 w-full items-center rounded-[14px] px-3 text-left")}</li>
              ))}
            </More>
          </li>
        )}
        {items.map((item, i) => i > 0 && level(item, i))}
      </ol>
    </nav>
  );
}

function Separator() {
  return (
    <svg viewBox="0 0 16 16" className="mx-1 size-3 shrink-0 opacity-35" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 3.5 4 4.5-4 4.5" />
    </svg>
  );
}

/** The "…" button and the hidden levels it opens. */
function More({ onPick, children }: { onPick: () => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState<HTMLElement | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const levels = () => [...(list.current?.querySelectorAll<HTMLElement>("a, button") ?? [])];

  useEffect(() => {
    if (!open) return;
    levels()[0]?.focus({ preventScroll: true });
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      root.current?.querySelector("button")?.focus({ preventScroll: true });
    } else if (step) {
      e.preventDefault();
      const all = levels();
      const from = all.indexOf(document.activeElement as HTMLElement);
      all.at((from + step) % all.length)?.focus({ preventScroll: true });
    }
  }

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={onKeyDown}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        aria-label="Show hidden levels"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="grid h-7 w-7 place-items-center rounded-full text-[#13181b]/55 outline-current/40 transition-colors hover:bg-[#13181b]/[0.06] hover:text-[#13181b] focus-visible:outline-2 aria-expanded:bg-[#13181b]/[0.06] dark:text-white/55 dark:hover:bg-white/[0.08] dark:hover:text-white dark:aria-expanded:bg-white/[0.08]"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden>
          <circle cx="3.5" cy="8" r="1.2" />
          <circle cx="8" cy="8" r="1.2" />
          <circle cx="12.5" cy="8" r="1.2" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={list}
            onPointerOver={(e) => setOver((e.target as Element).closest<HTMLElement>("a, button"))}
            onPointerLeave={() => setOver(null)}
            onClick={() => {
              setOpen(false);
              onPick();
            }}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="absolute top-full left-0 z-20 mt-1.5 min-w-[180px] origin-top-left rounded-[20px] bg-white p-1.5 text-[#13181b] shadow-[0_12px_32px_-12px_rgb(19_24_27/0.22)] dark:bg-[#262d32] dark:text-white dark:shadow-none"
          >
            <li role="presentation">
              <Glide at={over} />
            </li>
            {children}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
