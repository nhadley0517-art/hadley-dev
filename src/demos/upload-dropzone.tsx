"use client";

import { useEffect, useRef, useState } from "react";
import { UploadDropzone, type Upload } from "@/registry/hadley/upload-dropzone";
import { tap, useAutoplay, wait } from "./_press";

/** There's no server here, so uploads are pretend, and some of them are set to fail once. */
type Pretend = Upload & { fails: boolean };

const MB = 1024 ** 2;

export default function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const added = useRef(0);
  const [files, setFiles] = useState<Pretend[]>([]);
  const busy = files.some((f) => f.progress < 1 && !f.error);

  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => {
      setFiles((all) =>
        all.map((f) => {
          if (f.error || f.progress >= 1) return f;
          if (f.fails && f.progress > 0.5) return { ...f, error: "Connection lost" };
          return { ...f, progress: Math.min(1, f.progress + 0.05) };
        }),
      );
    }, 120);
    return () => clearInterval(id);
  }, [busy]);

  function add(list: { name: string; size: number }[]) {
    const next = list.map(({ name, size }) => {
      const n = ++added.current;
      return { id: `${n}`, name, size, progress: 0, fails: n % 2 === 0 };
    });
    setFiles((all) => [...next, ...all]);
  }

  // Holds two files over the zone, drops them, then retries the one that fails.
  useAutoplay(async (alive) => {
    await wait(1200);
    const zone = root.current?.querySelector("input");
    if (!alive() || !zone) return;
    const drag = (type: string) => zone.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }));
    drag("dragenter");
    await wait(900);
    if (!alive()) return;
    drag("drop");
    add([{ name: "brand-guide.pdf", size: 2.4 * MB }, { name: "team-photo.jpg", size: 6.8 * MB }]);
    await wait(3400);
    if (!alive()) return;
    await tap([...(root.current?.querySelectorAll("button") ?? [])].find((b) => b.textContent === "Retry"));
    await wait(3200);
    if (alive()) setFiles([]);
    await wait(600);
  });

  return (
    <div ref={root} className="h-[400px] w-[428px] p-6">
      <UploadDropzone
        files={files}
        onFiles={add}
        onRemove={(id) => setFiles((all) => all.filter((f) => f.id !== id))}
        onRetry={(id) => setFiles((all) => all.map((f) => (f.id === id ? { ...f, error: undefined, fails: false } : f)))}
        hint="Nothing is sent. Every second file fails once."
      />
    </div>
  );
}
