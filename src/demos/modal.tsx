"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { CopyButton } from "@/registry/hadley/copy-button";
import { Modal } from "@/registry/hadley/modal";
import { tap, typeInto, useAutoplay, wait } from "./_press";

export default function Demo({ values: v }: DemoProps) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const [people, setPeople] = useState(["maya@northwind.co"]);
  const [email, setEmail] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function invite(e: React.FormEvent) {
    e.preventDefault();
    if (!people.includes(email)) setPeople([...people, email]);
    setEmail("");
    input.current?.focus();
  }

  // Shares the report with one more person.
  useAutoplay(
    async (alive) => {
      if (!stage) return wait(50);
      setPeople(["maya@northwind.co"]);
      await wait(1200);
      if (!alive()) return;
      await tap(stage.querySelector("[aria-haspopup=dialog]"));
      await wait(900);
      for (const text of ["theo", "theo@north", "theo@northwind.co"]) {
        if (!alive()) return;
        typeInto(input.current, text);
        await wait(220);
      }
      await wait(400);
      if (!alive()) return;
      await tap(stage.querySelector("[type=submit]"));
      await wait(1300);
      if (!alive()) return;
      await tap(stage.querySelector("[data-done]"));
      await wait(1500);
    },
    [stage],
  );

  return (
    // The dialog opens inside this box, but its dimmed backdrop covers the whole stage.
    <div ref={setStage} className="relative grid h-[410px] w-[440px] place-items-center [&>div>[aria-hidden]:first-child]:inset-[-100vmax]">
      <Modal
        container={stage}
        className="max-w-[400px]"
        speed={v.speed as number}
        trigger={<Button>Share report</Button>}
        title="Share “Q3 report”"
        description="People you add can read it and leave comments."
        footer={(close) => (
          <>
            <CopyButton value="https://northwind.co/reports/q3" label="Copy link" variant="quiet" className="-ml-3 mr-auto" />
            <Button data-done variant="ink" onClick={close}>
              Done
            </Button>
          </>
        )}
      >
        <form onSubmit={invite} className="flex gap-2">
          <input
            ref={input}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Email"
            placeholder="name@northwind.co"
            className="h-10 min-w-0 flex-1 rounded-full bg-current/[0.05] px-4 text-[13px] outline-none transition-colors duration-150 pointer-coarse:text-[16px] placeholder:text-current/45 hover:bg-current/[0.08] focus:bg-current/[0.08]"
          />
          <Button type="submit" variant="soft">
            Add
          </Button>
        </form>
        <ul className="-mx-2 mt-3 h-[88px] overflow-y-auto text-[13px]">
          <AnimatePresence initial={false}>
            {[...people].reverse().map((p) => (
              <motion.li key={p} initial={{ height: 0, opacity: 0 }} animate={{ height: 44, opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
                <div className="flex h-11 items-center gap-3 px-2">
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-current/[0.08] text-[11.5px] font-medium uppercase">
                    {p[0]}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p}</span>
                  <Button size="sm" variant="quiet" aria-label={`Remove ${p}`} onClick={() => setPeople(people.filter((x) => x !== p))}>
                    Remove
                  </Button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Modal>
    </div>
  );
}
