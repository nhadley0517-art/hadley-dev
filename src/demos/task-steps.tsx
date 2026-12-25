"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { TaskSteps, type Step } from "@/registry/hadley/task-steps";
import { tap, useAutoplay, wait } from "./_press";

const checkout: Step[] = [
  { id: "cart", title: "Review your cart", detail: "2 items, $86" },
  { id: "ship", title: "Shipping", detail: "Where should we send it?" },
  { id: "pay", title: "Payment", detail: "Card, Apple Pay or PayPal" },
  { id: "confirm", title: "Confirm", detail: "One last look before you buy" },
];

const setup = [
  { id: "store", title: "Name your store", body: "It shows on receipts and in your web address." },
  { id: "product", title: "Add a product", body: "One is enough to open. You can add more later." },
  { id: "payouts", title: "Connect your bank", body: "Sales are paid out every Friday." },
  { id: "launch", title: "Open for business", body: "Your store goes live as soon as you finish." },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(1);
  const across = v.layout === "horizontal";
  const finished = current >= checkout.length;

  // Finishes every step, then goes back to the start.
  useAutoplay(async (alive) => {
    await wait(1700);
    if (alive()) await tap(root.current?.querySelector(`[data-next="${current}"]`));
  }, [current]);

  const buttons = (step: number) => (
    <div className="flex gap-2">
      <Button size="sm" variant="ink" data-next={step} onClick={() => setCurrent(step >= checkout.length ? 0 : step + 1)}>
        {step >= checkout.length ? "Start over" : step === checkout.length - 1 ? "Finish" : "Continue"}
      </Button>
      {step > 0 && (
        <Button size="sm" variant="quiet" onClick={() => setCurrent(step - 1)}>
          Back
        </Button>
      )}
    </div>
  );

  const steps: Step[] = across
    ? checkout
    : setup.map(({ body, ...step }, i) => ({
        ...step,
        content: (
          <>
            <p className="mb-3 text-[12.5px] leading-normal opacity-60">{body}</p>
            {buttons(i)}
          </>
        ),
      }));

  return (
    <div ref={root} className={across ? "h-[150px] w-[400px]" : "h-[300px] w-[300px]"}>
      <TaskSteps key={v.layout as string} steps={steps} current={current} onStepClick={setCurrent} orientation={v.layout as "horizontal" | "vertical"} speed={v.speed as number} />
      {(across || finished) && <div className="mt-5">{buttons(current)}</div>}
    </div>
  );
}
