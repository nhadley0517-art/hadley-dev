"use client";

import { useRef, useState } from "react";
import { Button, type ButtonProps } from "./button";

const icons = {
  Copy: "M5.5 5.5h7.25v7.25H5.5ZM10.25 3.25h-7v7",
  Copied: "M3.5 8.5 6.5 11.5 12.5 4.5",
  "Couldn’t copy": "M4.5 4.5l7 7M11.5 4.5l-7 7",
};

type CopyButtonProps = Omit<ButtonProps, "value" | "onCopy" | "onClick" | "children"> & {
  /** What goes on the clipboard. */
  value: string;
  /** A word beside the icon. Leave it out for an icon-only button. */
  label?: string;
  onCopy?: (value: string) => void;
  /** How it's copied. Plain text by default; pass your own for rich text or images. */
  write?: (value: string) => Promise<void>;
};

/** Copies a value, and shows a check where the copy icon was. */
export function CopyButton({ value, label, onCopy, write = (text) => navigator.clipboard.writeText(text), variant = "quiet", className = "", ...props }: CopyButtonProps) {
  const [status, setStatus] = useState<keyof typeof icons>("Copy");
  const timer = useRef<number>(undefined);

  async function copy() {
    try {
      await write(value);
      setStatus("Copied");
      onCopy?.(value);
    } catch {
      setStatus("Couldn’t copy");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("Copy"), 1600);
  }

  return (
    <>
      <Button variant={variant} aria-label={label ?? "Copy"} onClick={copy} className={`${label ? "" : "aspect-square px-0!"} ${className}`} {...props}>
        {/* The icons share one cell, and trade places with a soft fade. */}
        <span className="grid" aria-hidden>
          {Object.entries(icons).map(([name, d]) => (
            <svg
              key={name}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-out motion-reduce:transition-none ${name === status ? "" : "scale-75 opacity-0 blur-[2px]"}`}
            >
              <path d={d} />
            </svg>
          ))}
        </span>
        {label && (
          <span className="grid text-left" aria-hidden>
            <span className={`col-start-1 row-start-1 transition duration-200 ease-out motion-reduce:transition-none ${status === "Copied" ? "-translate-y-2 opacity-0" : ""}`}>{label}</span>
            <span className={`col-start-1 row-start-1 transition duration-200 ease-out motion-reduce:transition-none ${status === "Copied" ? "" : "translate-y-2 opacity-0"}`}>Copied</span>
          </span>
        )}
      </Button>
      <span role="status" className="sr-only">
        {status === "Copy" ? "" : status}
      </span>
    </>
  );
}
