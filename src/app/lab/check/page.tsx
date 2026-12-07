import type { Metadata } from "next";
import Link from "next/link";
import { components } from "@/lib/components";
import { Checklist } from "./checklist";
import { Surfaces } from "./surfaces";

export const metadata: Metadata = { title: "Standard check" };

/** Every piece on both surfaces, next to the standard it has to pass. */
export default function Check() {
  return (
    <main className="mx-auto w-full max-w-[1280px] px-6 pb-40 pt-16">
      <header className="flex items-center justify-between pb-16">
        <Link href="/" className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-ink" />
          hadley.dev
        </Link>
        <span className="font-mono text-[11px] text-ink-3">standard check</span>
      </header>
      {components.map((c) => (
        <section key={c.slug} className="py-10">
          <div className="mb-5 flex items-baseline gap-3">
            <span className="font-mono text-[11px] text-ink-4">{String(c.no).padStart(3, "0")}</span>
            <h2>{c.name}</h2>
            <span className="text-ink-3">{c.room}</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            <Surfaces slug={c.slug} />
            <Checklist slug={c.slug} />
          </div>
        </section>
      ))}
    </main>
  );
}
