"use client";

import type { DemoProps } from "@/demos";
import { AgentPermission } from "@/registry/hadley/agent-permission";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo({ values: v }: DemoProps) {
  return (
    <AgentPermission
      // A new expiry is a new request.
      key={String(v.expiresIn)}
      agent="Inbox agent"
      action="Send the Q3 update to 48 people"
      consequence="Can't be unsent"
      allowLabel="Send"
      workingLabel="Sending"
      allowedLabel="Sent to 48 people"
      deniedLabel="Stopped. Nothing was sent."
      onAllow={() => wait(1400)}
      expiresIn={(v.expiresIn as number) || undefined}
      tone={v.tone as "light" | "dark"}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}
