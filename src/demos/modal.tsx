"use client";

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
    <div ref={setStage} className="relative grid h-[330px] w-[440px] max-sm:h-[380px] place-items-center [&>div>[aria-hidden]:first-child]:inset-[-100vmax]">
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
            className="h-10 min-w-0 flex-1 rounded-full bg-current/[0.05] px-4 text-[13px] outline-none pointer-coarse:text-[16px] placeholder:text-current/40 focus:bg-current/[0.08]"
          />
          <Button type="submit" variant="soft">
            Add
          </Button>
        </form>
        <ul className="mt-4 h-[64px] overflow-y-auto text-[13px] leading-8">
          {[...people].reverse().map((p) => (
            <li key={p} className="flex justify-between gap-3">
              <span className="truncate">{p}</span>
              <span className="text-current/50">Can comment</span>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}
