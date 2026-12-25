"use client";

import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { demos, type Values } from "@/demos";
import { DemoMode } from "@/demos/_press";
import { Fit } from "./fit";

/** Everything a demo's script can fire. */
const EVENTS = ["pointerdown", "pointermove", "pointerup", "pointercancel", "pointerover", "pointerout", "mousedown", "mouseup", "click", "keydown", "keyup", "input", "change", "focusin", "focusout", "wheel", "dragenter", "dragover", "dragleave", "drop"];

/**
 * A piece on display in the gallery: it plays itself, and you can't touch it.
 *
 * It's inert, so clicks fall through to whatever holds it and it can never take focus. It renders
 * in a React root of its own so its scripted events can be stopped at the edge: otherwise one
 * preview's fake press looks like a click outside to every open menu on the page, and shuts them.
 */
export function Preview({ slug, values, run = 0, paused = false }: { slug: string; values: Values; run?: number; paused?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<Root | null>(null);
  const [seen, setSeen] = useState(false);
  const playing = seen && !paused;
  // Coming back from a pause starts the piece over, so its script never resumes halfway through.
  const [take, setTake] = useState(0);
  const [was, setWas] = useState(playing);
  if (was !== playing) {
    setWas(playing);
    if (playing) setTake(take + 1);
  }

  useEffect(() => {
    const el = host.current!;
    const box = document.createElement("div");
    box.className = "absolute inset-0";
    el.append(box);
    const r = createRoot(box);
    root.current = r;
    const stop = (e: Event) => e.stopPropagation();
    for (const type of EVENTS) el.addEventListener(type, stop);
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => {
      io.disconnect();
      for (const type of EVENTS) el.removeEventListener(type, stop);
      root.current = null;
      // React won't unmount one root while it's rendering another.
      setTimeout(() => {
        r.unmount();
        box.remove();
      });
    };
  }, []);

  useEffect(() => {
    const Demo = demos[slug].Component;
    root.current?.render(
      <DemoMode value={playing ? "auto" : "paused"}>
        <Fit phone="hold">
          <Demo key={`${slug}-${run}-${take}`} values={values} />
        </Fit>
      </DemoMode>,
    );
  }, [slug, values, run, take, playing]);

  return <div ref={host} inert className="absolute inset-0" />;
}
