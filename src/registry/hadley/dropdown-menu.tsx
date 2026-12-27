"use client";

import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button, type ButtonProps } from "./button";
import { Glide } from "./glide";

export type MenuItem = {
  label: string;
  /** A second line that says what it does. */
  detail?: string;
  icon?: React.ReactNode;
  /** Shown on the right, like "⌘D". Display only. */
  shortcut?: string;
  /** Set it on every item to make the menu a choice between them. */
  checked?: boolean;
  /** Drawn in the signal color. */
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
};

type DropdownMenuProps = Omit<ButtonProps, "children" | "onClick"> & {
  /** What the button says. Leave it out for just the caret, and pass an aria-label. */
  label?: React.ReactNode;
  items: (MenuItem | "separator")[];
  /** Which edge of the button the menu lines up with. */
  align?: "start" | "end";
};

/** A button with a menu that grows out of its corner. */
export function DropdownMenu({ label, items, align = "start", variant = "soft", className = "", ...props }: DropdownMenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  // The item that's lit, and whether a key lit it.
  const [lit, setLit] = useState<HTMLElement | null>(null);
  const [keyed, setKeyed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const rows = () => [...menu.current!.querySelectorAll<HTMLButtonElement>("button:enabled")];

  function show(focus?: "first" | "last") {
    // Rendered right away, because a hidden menu can't take focus.
    flushSync(() => {
      setOpen(true);
      setLit(null);
      setKeyed(!!focus);
    });
    const target = focus ? rows().at(focus === "first" ? 0 : -1) : menu.current;
    target?.focus({ preventScroll: true });
  }

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!open) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      return show(e.key === "ArrowDown" ? "first" : "last");
    }
    // Focus goes back to the button first, so Tab carries on from there.
    if (e.key === "Tab") return close();
    if (e.key === "Escape") {
      e.preventDefault();
      return close();
    }

    const all = rows();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    let next: HTMLButtonElement | undefined;
    if (e.key === "ArrowDown") next = all[(at + 1) % all.length];
    else if (e.key === "ArrowUp") next = all.at(at < 0 ? -1 : at - 1);
    else if (e.key === "Home") next = all[0];
    else if (e.key === "End") next = all.at(-1);
    else {
      // A letter jumps to the next item that starts with it.
      const letter = e.key.toLowerCase();
      next = [...all.slice(at + 1), ...all.slice(0, at + 1)].find((row) => row.textContent?.toLowerCase().startsWith(letter));
    }
    if (!next) return;
    e.preventDefault();
    setKeyed(true);
    next.focus();
  }

  return (
    <div ref={root} onKeyDown={onKeyDown} className="group relative inline-flex">
      <Button
        ref={trigger}
        variant={variant}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        // A click without a pointer (detail 0) came from Enter or Space.
        onClick={(e) => (open ? close() : show(e.detail === 0 ? "first" : undefined))}
        className={className}
        {...props}
      >
        {label}
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={`opacity-60 transition-transform duration-150 ${label ? "-mr-1" : ""} ${open ? "rotate-180" : ""}`} aria-hidden>
          <path d="M4.5 6.5 8 10l3.5-3.5" />
        </svg>
      </Button>

      {/* It fades and scales for the pointer, and snaps while focus is on the keyboard. */}
      <div
        ref={menu}
        id={id}
        role="menu"
        tabIndex={-1}
        aria-label={props["aria-label"] ?? (typeof label === "string" ? label : undefined)}
        onPointerLeave={() => {
          setLit(null);
          if (open) menu.current?.focus({ preventScroll: true });
        }}
        className={`absolute top-full z-20 mt-1.5 w-max min-w-48 max-w-80 rounded-[20px] bg-white p-1.5 text-[13px] text-[#13181b] shadow-[0_12px_32px_-12px_rgb(19_24_27/0.22)] outline-none ease-[cubic-bezier(0.23,1,0.32,1)] group-has-focus-visible:transition-none motion-reduce:transition-none dark:bg-[#262d32] dark:text-white dark:shadow-none ${align === "start" ? "left-0 origin-top-left" : "right-0 origin-top-right"} ${open ? "transition-[opacity,scale] duration-200" : "invisible scale-96 opacity-0 transition-[opacity,scale,visibility] duration-150"}`}
      >
        <Glide at={lit} jump={keyed} />
        {items.map((item, i) =>
          item === "separator" ? (
            <div key={i} role="separator" className="h-2" />
          ) : (
            <button
              key={i}
              type="button"
              role={item.checked === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={item.checked}
              tabIndex={-1}
              disabled={item.disabled}
              // The pointer moves focus too, so only one item is ever lit.
              onPointerMove={(e) => e.currentTarget.focus({ preventScroll: true })}
              onPointerEnter={(e) => {
                setKeyed(false);
                setLit(e.currentTarget);
              }}
              onFocus={(e) => setLit(e.currentTarget)}
              onClick={() => {
                close();
                item.onSelect?.();
              }}
              className={`relative flex w-full select-none items-center gap-2.5 rounded-[14px] px-3 py-1.5 text-left leading-5 outline-none disabled:opacity-35 [&_svg]:size-4 [&_svg]:shrink-0 ${item.danger ? "text-[var(--signal,#e4572e)]" : ""}`}
            >
              {item.icon}
              <span className="flex-1">
                {item.label}
                {item.detail && <span className="block text-[12px] leading-4 opacity-55">{item.detail}</span>}
              </span>
              {item.shortcut && <span className="pl-4 font-mono text-[11px] opacity-45 pointer-coarse:hidden">{item.shortcut}</span>}
              {item.checked !== undefined && (
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={`ml-3 ${item.checked ? "" : "invisible"}`} aria-hidden>
                  <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                </svg>
              )}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
