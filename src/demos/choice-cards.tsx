"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { ChoiceCards } from "@/registry/hadley/choice-cards";
import { tap, useAutoplay, wait } from "./_press";

const plans = [
  { value: "starter", label: "Starter", description: "One project, two people.", aside: "Free" },
  { value: "team", label: "Team", description: "Unlimited projects and shared libraries.", aside: "$12/mo" },
  { value: "business", label: "Business", description: "Single sign-on and an audit log.", aside: "$24/mo" },
];

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState("starter");
  const [choice, setChoice] = useState("starter");

  // Looks at the plans, switches to one, then switches back.
  useAutoplay(async (alive) => {
    for (const i of [1, 2, 1, "switch", 0, "switch"] as const) {
      await wait(1300);
      if (!alive()) return;
      await tap(i === "switch" ? root.current?.querySelector("button") : root.current?.querySelectorAll("label")[i], 100);
    }
  });

  return (
    <div ref={root} className="flex w-[440px] flex-col items-center gap-3 p-6">
      <ChoiceCards label="Plan" options={plans} value={choice} onValueChange={setChoice} speed={v.speed as number} />
      <Button variant="ink" className="w-[380px]" disabled={choice === plan} onClick={() => setPlan(choice)}>
        {choice === plan ? "Your current plan" : `Switch to ${plans.find((p) => p.value === choice)?.label}`}
      </Button>
    </div>
  );
}
