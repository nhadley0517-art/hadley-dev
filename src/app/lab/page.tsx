import type { Metadata } from "next";
import { btn } from "@/components/ui";
import { Buttons, DimList, MotionCurves, SegmentedDemo, Switch } from "./lab-client";

export const metadata: Metadata = { title: "Style lab" };

function Section({ n, title, note, children }: { n: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-hairline py-12 md:grid-cols-[200px_1fr] md:gap-10">
      <div>
        <div className="font-mono text-[11px] text-ink-4">{n}</div>
        <h2 className="mt-1 text-ink">{title}</h2>
        {note && <p className="mt-1.5 max-w-[200px] text-ink-3">{note}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const inks = [
  ["ink", "text-ink", "Primary text, filled buttons"],
  ["ink-2", "text-ink-2", "Secondary text, 62%"],
  ["ink-3", "text-ink-3", "Meta, placeholders, 40%"],
  ["ink-4", "text-ink-4", "Indices, disabled, 22%"],
] as const;

export default function Lab() {
  return (
    <main className="mx-auto w-full max-w-[960px] px-6 pb-40 pt-16">
      <header className="flex items-center justify-between pb-24">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-ink" />
          hadley.dev
        </div>
        <span className="font-mono text-[11px] text-ink-3">style lab · v0</span>
      </header>

      <p className="max-w-[560px] pb-24 text-[24px] leading-[32px] tracking-[-0.02em]">
        <span className="text-ink">Small interactions, decided carefully.</span>{" "}
        <span className="text-ink-4">
          One file each. Grayscale everywhere, and one color that only ever means: this needs you.
        </span>
      </p>

      <Section n="01" title="Type" note="Almost everything is 13px. Hierarchy comes from gray value, not size.">
        <div className="space-y-8">
          <div className="flex items-baseline gap-6">
            <span className="w-24 shrink-0 font-mono text-[11px] text-ink-3">24 / 32</span>
            <span className="text-[24px] leading-8 tracking-[-0.02em]">Friction proportional to consequence</span>
          </div>
          <div className="flex items-baseline gap-6">
            <span className="w-24 shrink-0 font-mono text-[11px] text-ink-3">15 / 24</span>
            <span className="text-[15px] leading-6 tracking-[-0.01em]">Send the Q3 update to 48 recipients</span>
          </div>
          <div className="flex items-baseline gap-6">
            <span className="w-24 shrink-0 font-mono text-[11px] text-ink-3">13 / 20</span>
            <span>
              Low-stakes work stays ambient. <span className="text-ink-3">High-stakes work escalates in place.</span>
            </span>
          </div>
          <div className="flex items-baseline gap-6">
            <span className="w-24 shrink-0 font-mono text-[11px] text-ink-3">12 / 16</span>
            <span className="text-[12px] leading-4 text-ink-2">Needs your approval</span>
          </div>
          <div className="flex items-baseline gap-6">
            <span className="w-24 shrink-0 font-mono text-[11px] text-ink-3">mono 11</span>
            <span className="font-mono text-[11px] tabular-nums text-ink-3">Reno, NV · 10:36 PM · 01 02 03</span>
          </div>
        </div>
      </Section>

      <Section n="02" title="Ink" note="One color at four strengths. Works on any surface without re-tuning.">
        <div className="grid gap-px overflow-hidden rounded-xl bg-hairline sm:grid-cols-2">
          {(["bg-canvas", "bg-tile"] as const).map((bg) => (
            <div key={bg} className={`${bg} space-y-3 p-5`}>
              {inks.map(([name, cls, use]) => (
                <div key={name} className="flex items-baseline justify-between gap-4">
                  <span className={cls}>{name}</span>
                  <span className="text-right text-[12px] text-ink-3">{use}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>

      <Section
        n="03"
        title="Surface"
        note="Components are white and sit on a gray tile. Edges are a 1px ring, never a soft shadow."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex h-48 items-center justify-center rounded-2xl bg-tile">
            <div className="rounded-xl bg-surface px-4 py-3 shadow-ring">Ring: 8% + 1px drop</div>
          </div>
          <div className="flex h-48 items-center justify-center rounded-2xl bg-tile">
            <div className="rounded-xl border border-neutral-200 bg-surface px-4 py-3">Border: what we had</div>
          </div>
        </div>
        <p className="mt-3 text-[12px] text-ink-3">
          Radii: 999 for anything you press · 10 for inputs · 12 for cards · 16 for tiles.
        </p>
      </Section>

      <Section n="04" title="Signal" note="Used for exactly one meaning. If it's everywhere, it means nothing.">
        <div className="flex flex-wrap items-center gap-6">
          <span className="flex items-center gap-2 text-[12px] text-ink-2">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-signal opacity-40 [animation-duration:2.4s]" />
              <span className="relative size-2 rounded-full bg-signal" />
            </span>
            Needs your approval
          </span>
          <button type="button" className={btn.signal}>Hold to delete</button>
          <span className="flex items-center gap-2 text-[12px] text-ink-2">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-ink opacity-20 [animation-duration:2.4s]" />
              <span className="relative size-2 rounded-full bg-ink" />
            </span>
            Working (not signal)
          </span>
        </div>
      </Section>

      <Section
        n="05"
        title="Motion"
        note="Three curves. Fast for feedback, expo-out for movement, overshoot only when it's physical."
      >
        <MotionCurves />
      </Section>

      <Section n="06" title="Primitives" note="Hover and press these. Press has a small overshoot on release.">
        <div className="space-y-8">
          <Buttons />
          <div className="flex flex-wrap items-center gap-6">
            <SegmentedDemo />
            <Switch />
            <span className="inline-flex h-6 items-center rounded-[6px] bg-fill px-2 text-[12px] text-ink-2">
              Judgment
            </span>
            <kbd className="inline-flex h-5 items-center rounded-[5px] bg-surface px-1.5 font-mono text-[11px] text-ink-3 shadow-ring">
              ⌘Z
            </kbd>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <input
              placeholder="Search components"
              className="h-9 w-64 rounded-[10px] bg-surface px-3 text-[13px] shadow-ring transition-shadow duration-[120ms] ease-ui placeholder:text-ink-3 hover:shadow-ring-hover focus:shadow-focus"
            />
            <a
              href="#"
              className="text-ink-2 underline decoration-ink-4 underline-offset-[3px] transition-colors duration-[220ms] ease-ui hover:text-ink hover:decoration-ink"
            >
              Inline link
            </a>
          </div>
        </div>
      </Section>

      <Section n="07" title="Patterns" note="Your site's hover: one row steps forward, the rest step back.">
        <DimList />
      </Section>

    </main>
  );
}
