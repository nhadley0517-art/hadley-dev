"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const ui = { duration: 0.22, ease: [0.2, 0, 0, 1] } as const;
const out = { duration: 0.45, ease: [0.16, 1, 0.3, 1] } as const;

const tones = {
  light: {
    footer: "bg-white text-[#13181b]",
    muted: "text-[#13181b]/45",
    link: "text-[#13181b]/70 hover:text-[#13181b]",
    field: "bg-[#13181b]/[0.05] focus-within:bg-[#13181b]/[0.08]",
    send: "bg-[#13181b] text-white",
    mark: "text-[#13181b]/[0.05]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    footer: "bg-[#13181b] text-white",
    muted: "text-white/45",
    link: "text-white/70 hover:text-white",
    field: "bg-white/[0.08] focus-within:bg-white/[0.12]",
    send: "bg-white text-[#13181b]",
    mark: "text-white/[0.06]",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

type FooterProps = {
  brand: string;
  columns: { title: string; links: { label: string; href: string }[] }[];
  /** Shown with a live local time, e.g. "Reno, NV". */
  location?: string;
  timeZone?: string;
  /** Large faded word set into the bottom edge. */
  wordmark?: string;
  onSubscribe?: (email: string) => void | Promise<void>;
  /** Show a "Back to top" link in the bottom row. */
  backToTop?: boolean;
  tone?: "light" | "dark";
  stroke?: boolean;
  radius?: number;
  className?: string;
};

/**
 * The end of the page, treated like it matters: a newsletter field that confirms
 * in place, a live local clock, links that slide, and a way back up.
 */
export function Footer({
  brand,
  columns,
  location = "Reno, NV",
  timeZone = "America/Los_Angeles",
  wordmark,
  onSubscribe,
  backToTop = true,
  tone = "light",
  stroke = false,
  radius = 32,
  className = "",
}: FooterProps) {
  const t = tones[tone];
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const time = useClock(timeZone);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email) || state !== "idle") return;
    setState("sending");
    await onSubscribe?.(email);
    setState("done");
  }

  return (
    <footer
      style={{ borderRadius: radius }}
      className={`relative w-[880px] max-w-full overflow-hidden px-12 pb-0 pt-12 text-[13px] ${t.footer} ${stroke ? t.stroke : ""} ${className}`}
    >
      <div className="grid grid-cols-[1.6fr_repeat(3,1fr)] gap-12">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-[9px] rounded-full bg-current" aria-hidden />
            {brand}
          </div>
          <p className={`mt-3 max-w-[200px] leading-5 ${t.muted}`}>One letter a month. New pieces, nothing else.</p>

          <form onSubmit={submit} className={`mt-4 flex h-10 w-full max-w-[260px] items-center rounded-full pl-4 pr-1 transition-colors ${t.field}`}>
            <AnimatePresence mode="popLayout" initial={false}>
              {state === "done" ? (
                <motion.span key="done" className="flex-1 truncate" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={ui}>
                  You&apos;re on the list
                </motion.span>
              ) : (
                <motion.input
                  key="input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Email address"
                  exit={{ opacity: 0, y: -6 }}
                  transition={ui}
                  className={`min-w-0 flex-1 bg-transparent outline-none placeholder:opacity-50`}
                />
              )}
            </AnimatePresence>
            <button
              type="submit"
              aria-label="Subscribe"
              disabled={state !== "idle"}
              className={`grid size-8 shrink-0 place-items-center rounded-full transition-transform active:scale-90 ${t.send}`}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.svg
                  key={state}
                  viewBox="0 0 16 16"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1, rotate: state === "sending" ? 360 : 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={state === "sending" ? { rotate: { duration: 0.8, repeat: Infinity, ease: "linear" } } : out}
                  aria-hidden
                >
                  {state === "done" ? (
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  ) : state === "sending" ? (
                    <path d="M14 8a6 6 0 0 0-6-6" />
                  ) : (
                    <path d="M3.5 8h9M9 4.5 12.5 8 9 11.5" />
                  )}
                </motion.svg>
              </AnimatePresence>
            </button>
          </form>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className={`mb-3 text-[12px] ${t.muted}`}>{col.title}</p>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={`group inline-flex items-center gap-1 transition-colors duration-200 ${t.link}`}>
                    <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
                      {l.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className={`mt-16 flex items-center justify-between font-mono text-[11px] ${t.muted}`}>
        <span>
          © {new Date().getFullYear()} {brand}
        </span>
        <span className="tabular-nums" suppressHydrationWarning>
          {location} · {time}
        </span>
        {backToTop ? (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group flex items-center gap-1.5 transition-colors hover:text-current"
        >
          Back to top
          <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-300 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" />
          </svg>
        </button>
        ) : (
          <span>Made with care</span>
        )}
      </div>

      {wordmark ? (
        <div aria-hidden className={`pointer-events-none -mb-[0.22em] mt-4 select-none text-center text-[168px] font-semibold leading-none tracking-[-0.06em] ${t.mark}`}>
          {wordmark}
        </div>
      ) : (
        <div className="h-9" />
      )}
    </footer>
  );
}

/** Ticks once a second, aligned to the clock so the seconds don't drift. */
function useClock(timeZone: string) {
  const fmt = () =>
    new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", timeZone }).format(new Date());
  const [time, setTime] = useState("");
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(fmt());
      id = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return time;
}
