"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { Button } from "@/registry/hadley/button";
import { ProgressBar } from "@/registry/hadley/progress-bar";
import { tap, useAutoplay, wait } from "./_press";

type Status = "ready" | "uploading" | "paused" | "failed" | "done";

const labels: Record<Status, string> = {
  ready: "Brand film.mp4",
  uploading: "Uploading Brand film.mp4",
  paused: "Paused",
  failed: "Upload failed. Connection lost",
  done: "Uploaded Brand film.mp4",
};
const actions: Record<Status, string> = { ready: "Upload", uploading: "Pause", paused: "Resume", failed: "Try again", done: "Upload again" };

export default function Demo({ values: v }: DemoProps) {
  return <Upload key={v.scenario as string} scenario={v.scenario as string} glide={v.glide as number} />;
}

/** A pretend upload you start, pause and retry. It moves in uneven steps, like a real network. */
function Upload({ scenario, glide }: { scenario: string; glide: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("ready");
  const [sent, setSent] = useState(0);
  const [willFail, setWillFail] = useState(scenario === "fail");
  const unknown = scenario === "unknown";

  useEffect(() => {
    if (status !== "uploading") return;
    const id = setTimeout(
      () => {
        const next = unknown ? 100 : Math.min(willFail ? 70 : 100, sent + 4 + Math.round(Math.random() * 14));
        setSent(next);
        if (next === 100) setStatus("done");
        else if (willFail && next === 70) {
          setStatus("failed");
          setWillFail(false); // The retry gets through.
        }
      },
      unknown ? 4000 : 260 + Math.random() * 380,
    );
    return () => clearTimeout(id);
  }, [status, sent, unknown, willFail]);

  function act() {
    if (status === "done") {
      setSent(0);
      setWillFail(scenario === "fail");
    }
    setStatus(status === "uploading" ? "paused" : "uploading");
  }

  // Presses the button whenever it's waiting to be pressed.
  useAutoplay(
    async (alive) => {
      await wait(status === "ready" ? 900 : 2200);
      if (alive() && status !== "uploading") await tap(root.current?.querySelector("button"));
    },
    [status],
  );

  return (
    <div ref={root} className="flex w-[380px] flex-col items-center gap-4">
      <ProgressBar value={unknown && status === "uploading" ? undefined : sent} label={labels[status]} error={status === "failed"} glide={glide} />
      <Button variant="quiet" size="sm" onClick={act} className="w-[108px]">
        {actions[status]}
      </Button>
    </div>
  );
}
