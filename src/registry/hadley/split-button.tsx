"use client";

import { useState } from "react";
import { Button, type ButtonProps } from "./button";
import { DropdownMenu } from "./dropdown-menu";

export type SplitOption = {
  value: string;
  label: string;
  /** A line in the menu on what it does. */
  detail?: string;
};

type SplitButtonProps = Pick<ButtonProps, "variant" | "size" | "disabled"> & {
  options: SplitOption[];
  value?: string;
  defaultValue?: string;
  /** Another option was picked. It becomes the main action, but doesn't run yet. */
  onValueChange?: (value: string) => void;
  /** The main half was clicked. */
  onClick?: (value: string) => void;
  className?: string;
};

/** One button for the usual action, with the other ways to do it behind a caret. */
export function SplitButton({ options, value, defaultValue, onValueChange, onClick, variant = "soft", size, disabled, className = "" }: SplitButtonProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0].value);
  const chosen = value ?? inner;
  const at = options.findIndex((o) => o.value === chosen);

  return (
    <div className={`inline-flex gap-0.5 ${className}`}>
      <Button variant={variant} size={size} disabled={disabled} onClick={() => onClick?.(chosen)} className="origin-right rounded-r-[6px] pr-4">
        {/* The labels share one cell, so the button is as wide as the longest and never jumps. */}
        <span className="grid">
          {options.map((o, i) => (
            <span
              key={o.value}
              aria-hidden={i !== at}
              className={`col-start-1 row-start-1 transition duration-200 ease-out motion-reduce:transition-none ${i === at ? "" : i < at ? "-translate-y-2 opacity-0" : "translate-y-2 opacity-0"}`}
            >
              {o.label}
            </span>
          ))}
        </span>
      </Button>
      <DropdownMenu
        aria-label="More options"
        align="end"
        variant={variant}
        size={size}
        disabled={disabled}
        className="origin-left rounded-l-[6px] pl-2.5 pr-3"
        items={options.map((o) => ({
          label: o.label,
          detail: o.detail,
          checked: o.value === chosen,
          onSelect: () => {
            setInner(o.value);
            if (o.value !== chosen) onValueChange?.(o.value);
          },
        }))}
      />
    </div>
  );
}
