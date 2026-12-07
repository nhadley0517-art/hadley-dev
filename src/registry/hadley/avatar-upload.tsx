"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const out = { duration: 0.4, ease: [0.16, 1, 0.3, 1] } as const;

type AvatarUploadProps = {
  name: string;
  defaultSrc?: string;
  /** Upload the file and report progress (0–1). Resolve when done. */
  onUpload?: (file: File, progress: (p: number) => void) => Promise<void>;
  size?: number;
  className?: string;
};

/**
 * Click or drop an image onto the face. The new picture shows immediately, a ring
 * tracks the upload around it, and a small check lands when it's saved.
 */
export function AvatarUpload({ name, defaultSrc, onUpload, size = 104, className = "" }: AvatarUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [src, setSrc] = useState(defaultSrc);
  const [progress, setProgress] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [over, setOver] = useState(false);
  const r = size / 2 + 5;
  const c = 2 * Math.PI * r;

  // Free object URLs we created.
  useEffect(() => () => {
    if (src?.startsWith("blob:")) URL.revokeObjectURL(src);
  }, [src]);

  async function take(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    setSrc(URL.createObjectURL(file));
    setSaved(false);
    setProgress(0);
    await onUpload?.(file, setProgress);
    setProgress(1);
    setTimeout(() => {
      setProgress(null);
      setSaved(true);
    }, 350);
  }

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <div className={`flex flex-col items-center gap-4 text-[13px] ${className}`}>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
        aria-label="Change profile picture"
        className="group relative grid place-items-center rounded-full outline-none focus-visible:shadow-[0_0_0_3px_#f4f4f5,0_0_0_4.5px_rgb(19_24_27/0.4)]"
        style={{ width: size, height: size }}
      >
        <motion.span
          className="relative size-full overflow-hidden rounded-full bg-[#e4e4e6]"
          animate={{ scale: over ? 1.06 : 1 }}
          transition={{ type: "spring", visualDuration: 0.3, bounce: 0.3 }}
        >
          <AnimatePresence initial={false}>
            {src ? (
              <motion.img
                key={src}
                src={src}
                alt=""
                className="absolute inset-0 size-full object-cover"
                initial={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={out}
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-[30px] text-[#13181b]">{initials}</span>
            )}
          </AnimatePresence>

          {/* Hover/drag hint */}
          <span
            className={`absolute inset-0 grid place-items-center bg-[#13181b]/45 text-white transition-opacity duration-200 ${over ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
          >
            <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" aria-hidden>
              <path d="M2.5 5.5a1 1 0 0 1 1-1h1.8l1-1.5h3.4l1 1.5h1.8a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
              <circle cx="8" cy="8.25" r="2.25" />
            </svg>
          </span>
        </motion.span>

        {/* Upload ring */}
        <AnimatePresence>
          {progress !== null && (
            <motion.svg
              className="pointer-events-none absolute -rotate-90"
              style={{ width: r * 2 + 4, height: r * 2 + 4 }}
              viewBox={`0 0 ${r * 2 + 4} ${r * 2 + 4}`}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={out}
              aria-hidden
            >
              <circle cx={r + 2} cy={r + 2} r={r} fill="none" stroke="rgb(19 24 27 / 0.1)" strokeWidth={2.5} />
              <motion.circle
                cx={r + 2}
                cy={r + 2}
                r={r}
                fill="none"
                stroke="#13181b"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeDasharray={c}
                animate={{ strokeDashoffset: c * (1 - progress) }}
                transition={{ duration: 0.25, ease: "linear" }}
              />
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Saved check */}
        <AnimatePresence>
          {saved && (
            <motion.span
              className="absolute bottom-0 right-0 grid size-7 place-items-center rounded-full bg-[#13181b] text-white"
              style={{ boxShadow: "0 0 0 3px #f4f4f5" }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", visualDuration: 0.35, bounce: 0.45 }}
            >
              <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.15 }} />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => take(e.target.files?.[0])} />

      <p className="h-5 text-[#13181b]/50" aria-live="polite">
        {progress !== null ? `Uploading… ${Math.round(progress * 100)}%` : saved ? "Saved" : "Click or drop an image"}
      </p>
    </div>
  );
}
