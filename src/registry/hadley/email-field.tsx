"use client";

import { useId, useRef, useState } from "react";

/** Where most email lives. A domain a letter or two off one of these is probably a typo... */
const COMMON = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "proton.me"];
/** ...unless it's one of these, which are close but real. */
const REAL = ["mail.com", "email.com", "ymail.com", "yahoo.ca"];

/** How many single-letter edits turn one word into the other. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

export type EmailCheck = {
  valid: boolean;
  /** What's wrong, in words. */
  message?: string;
  /** The address they probably meant. */
  fix?: string;
};

/** Checks an address and says the first thing wrong with it. */
export function checkEmail(raw: string): EmailCheck {
  const wrong = (message: string) => ({ valid: false, message });
  const email = raw.trim();
  if (!email) return wrong("Enter your email");
  if (/\s/.test(email)) return wrong("Emails can't have spaces");
  const [name, domain, extra] = email.split("@");
  if (domain === undefined) return wrong("Missing an @");
  if (extra !== undefined) return wrong("Only one @, please");
  if (!name) return wrong("Missing the part before the @");
  if (!domain) return wrong("Missing the part after the @");
  if (!domain.includes(".")) return wrong("Missing the ending, like .com");
  if (!/^[^.]+(\.[^.]+)*\.[^.]{2,}$/.test(domain)) return wrong("The part after the @ looks off");
  const host = domain.toLowerCase();
  const near = !COMMON.includes(host) && !REAL.includes(host) && COMMON.find((d) => distance(host, d) <= 2);
  return near ? { valid: false, message: "Did you mean", fix: `${name}@${near}` } : { valid: true };
}

type EmailFieldProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
};

/** An email field that waits until you're done to judge, then says what's wrong in one line, or offers the fix. */
export function EmailField({ value, defaultValue = "", onValueChange, label = "Email", required, className = "", onChange, onBlur, onKeyDown, ...props }: EmailFieldProps) {
  const uid = useId();
  const id = props.id ?? uid;
  const input = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  // What was wrong when you last left the field. Typing can clear that, but never brings up something new.
  const [judged, setJudged] = useState<EmailCheck | null>(null);
  const now = checkEmail(text);
  const shown = judged && (now.valid || now.message === judged.message) ? now : null;
  const wrong = !!shown?.message && !shown.fix;

  function set(next: string) {
    setInner(next);
    onValueChange?.(next);
    if (!next) setJudged(null);
  }
  const judge = () => setJudged(text || required ? now : null);

  return (
    <div className={`w-[320px] max-w-full text-[#13181b] dark:text-white ${className}`}>
      <label htmlFor={id} className="mb-2 block pl-[18px] text-[12.5px] text-[#13181b]/65 dark:text-white/65">
        {label}
      </label>
      <div className="relative flex h-11 items-center overflow-hidden rounded-full bg-white pr-4 shadow-[0_0_0_1px_rgb(19_24_27/0.1)] transition-shadow duration-150 focus-within:shadow-[0_0_0_1px_rgb(19_24_27/0.45),0_0_0_4px_rgb(19_24_27/0.08)] dark:bg-[#1b2125] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)] dark:focus-within:shadow-[0_0_0_1px_rgb(255_255_255/0.45),0_0_0_4px_rgb(255_255_255/0.1)]">
        <input
          ref={input}
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="you@example.com"
          required={required}
          value={text}
          aria-invalid={wrong || undefined}
          aria-describedby={`${id}-note`}
          onChange={(e) => {
            onChange?.(e);
            set(e.target.value);
          }}
          onBlur={(e) => {
            onBlur?.(e);
            judge();
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            // Judging on the way out puts the suggestion in place before Tab moves on, so Tab lands on it.
            if (e.key === "Enter" || (e.key === "Tab" && !e.shiftKey)) judge();
          }}
          className="h-full min-w-0 flex-1 bg-transparent pl-[18px] pr-3 text-[14px] outline-none pointer-coarse:text-[16px] placeholder:text-[#13181b]/45 dark:placeholder:text-white/45"
          {...props}
          id={id}
        />
        <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path
            d="M3.5 8.5 6.5 11.5 12.5 4.5"
            pathLength={1}
            strokeDasharray={1}
            className={shown?.valid ? "transition-[stroke-dashoffset] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:1]"}
          />
        </svg>
        <span
          aria-hidden
          className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-(--signal,#e4572e) transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${wrong ? "" : "scale-x-0"}`}
        />
      </div>

      {/* Always takes its line, so the form below never jumps. */}
      <p id={`${id}-note`} aria-live="polite" className="mt-2 h-[18px] pl-[18px] truncate text-[12.5px] leading-[18px]">
        {shown?.message && (
          <span key={shown.message} className={`transition-opacity duration-200 starting:opacity-0 ${wrong ? "text-[color-mix(in_oklab,var(--signal,#e4572e)_82%,black)] dark:text-(--signal,#e4572e)" : "text-[#13181b]/65 dark:text-white/65"}`}>
            {shown.message}
            {shown.fix && (
              <>
                {" "}
                <button
                  type="button"
                  onClick={() => {
                    set(shown.fix!);
                    input.current?.focus();
                  }}
                  className="cursor-pointer rounded-[4px] text-[#13181b] underline decoration-current/35 underline-offset-2 outline-none hover:decoration-current focus-visible:bg-[#13181b]/[0.1] focus-visible:decoration-current dark:text-white dark:focus-visible:bg-white/[0.16]"
                >
                  {shown.fix}
                </button>
                ?
              </>
            )}
          </span>
        )}
      </p>
    </div>
  );
}
