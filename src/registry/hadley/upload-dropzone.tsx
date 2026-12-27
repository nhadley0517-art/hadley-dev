"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

const ROW = 56;
const PITCH = ROW + 6;

export type Upload = {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  /** 0 to 1. */
  progress: number;
  /** Why it failed, in a few words. */
  error?: string;
};

type UploadDropzoneProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** You do the uploading; this shows how far along each file is. */
  files: Upload[];
  /** Called with the files picked or dropped. */
  onFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  /** Limits the file picker. People can still drop anything, so check in `onFiles` too. */
  accept?: string;
  /** What it takes, in a few words: "PNG or PDF, up to 10 MB". */
  hint?: string;
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** Drop files on it or click to choose. Each one gets a row that fills as it uploads. */
export function UploadDropzone({ files, onFiles, onRemove, onRetry, accept, hint, className = "", ...props }: UploadDropzoneProps) {
  const reduced = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div className={`w-[380px] max-w-full text-[#13181b] dark:text-white ${className}`} {...props}>
      <div
        data-over={over || undefined}
        className="group relative flex flex-col items-center gap-1 rounded-[20px] bg-white px-6 py-7 text-center transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-current/40 hover:bg-[#fafafa] data-over:bg-[#e6e7e8]! dark:bg-[#1b2125] dark:hover:bg-[#20272b] dark:data-over:bg-[#2a3137]!"
      >
        <span className="mb-1.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 group-data-over:-translate-y-1 group-data-over:scale-110 motion-reduce:transform-none" aria-hidden>
          <Icon d="M8 11V3.5M4.75 6.5 8 3.25l3.25 3.25M3 12.75h10" />
        </span>
        <span className="text-[13.5px] font-medium">{over ? "Drop to upload" : "Drop files or click to choose"}</span>
        {hint && <span className="text-[12.5px] opacity-55">{hint}</span>}
        {/* Invisible and on top of everything, so the click, the keyboard and the drop are the browser's own. */}
        <input
          ref={input}
          type="file"
          multiple
          accept={accept}
          aria-label={hint ? `Choose files. ${hint}` : "Choose files"}
          title=""
          className="absolute inset-0 cursor-pointer opacity-0 file:cursor-pointer"
          onChange={(e) => {
            if (e.target.files?.length) onFiles([...e.target.files]);
            // So picking the same file again still counts as a change.
            e.target.value = "";
          }}
          onDragEnter={() => setOver(true)}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            if (e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]);
          }}
        />
      </div>

      <div className="mt-1.5 max-h-[220px] overflow-y-auto">
        <ul className="relative" style={{ height: files.length * PITCH }} aria-label="Uploads">
          <AnimatePresence initial={false}>
            {files.map((file, i) => {
              const done = file.progress >= 1 && !file.error;
              const status = file.error ?? (done ? "Uploaded" : `${Math.round(file.progress * 100)}%`);
              return (
                <motion.li
                  key={file.id}
                  className="absolute inset-x-0 top-0 flex items-center gap-3 overflow-hidden rounded-[20px] bg-white pl-5 pr-3 dark:bg-[#1b2125] dark:shadow-none"
                  style={{ height: ROW }}
                  initial={{ opacity: 0, y: i * PITCH - 8 }}
                  animate={{ opacity: 1, y: i * PITCH }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: reduced ? 0 : 0.24, ease: [0.23, 1, 0.32, 1] }}
                >
                  <span
                    className={`absolute inset-0 origin-left transition duration-200 ${file.error ? "bg-[var(--signal,#e4572e)]/10" : "bg-current/8"} ${done ? "opacity-0" : ""}`}
                    style={{ transform: `scaleX(${file.progress})` }}
                    aria-hidden
                  />
                  <span className={`relative shrink-0 ${file.error ? "text-[var(--signal,#e4572e)]" : ""}`}>
                    <Icon key={String(done)} d={done ? "M3.5 8.5 6.5 11.5 12.5 4.5" : "M4 1.75h5l3 3v9.5H4ZM9 1.75v3h3"} />
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{file.name}</span>
                    <span className="block truncate text-[12px] tabular-nums">
                      <span className={file.error ? "text-[var(--signal,#e4572e)]" : "opacity-55"}>{status}</span>
                      <span className="opacity-55"> · {formatSize(file.size)}</span>
                    </span>
                  </span>
                  <span className="sr-only" role="status">
                    {(done || file.error) && `${file.name}: ${status}`}
                  </span>
                  {file.error && (
                    <RowButton
                      onClick={(e) => {
                        // This button is about to go, so its neighbour takes the focus.
                        (e.currentTarget.nextElementSibling as HTMLElement).focus();
                        onRetry(file.id);
                      }}
                      className="px-2.5"
                    >
                      Retry
                    </RowButton>
                  )}
                  <RowButton
                    aria-label={`Remove ${file.name}`}
                    onClick={() => {
                      input.current?.focus();
                      onRemove(file.id);
                    }}
                    className="w-8"
                  >
                    <Icon d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                  </RowButton>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

function RowButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`relative grid h-8 shrink-0 place-items-center rounded-full text-[12.5px] font-medium opacity-60 transition duration-150 hover:bg-current/8 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-current/40 active:scale-95 ${className}`}
      {...props}
    />
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4 transition duration-200 starting:scale-75 starting:opacity-0" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
