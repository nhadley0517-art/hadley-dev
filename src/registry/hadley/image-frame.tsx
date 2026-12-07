"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createPortal } from "react-dom";

const out = { duration: 0.5, ease: [0.16, 1, 0.3, 1] } as const;

type ImageFrameProps = {
  src: string;
  alt: string;
  caption?: string;
  /** Figure label before the caption, e.g. "Fig. 1". */
  label?: string;
  /** Width / height, e.g. 4 / 3. Reserved up front so nothing shifts. */
  ratio?: number;
  radius?: number;
  /** Allow opening full size. */
  zoom?: boolean;
  className?: string;
};

type Box = { x: number; y: number; w: number; h: number };

/**
 * Loads soft, lands sharp, opens full. The frame holds its ratio while the image
 * decodes, then the picture resolves out of a blur. Click to lift it out.
 */
export function ImageFrame({
  src,
  alt,
  caption,
  label = "Fig. 1",
  ratio = 4 / 3,
  radius = 18,
  zoom = true,
  className = "",
}: ImageFrameProps) {
  const frame = useRef<HTMLButtonElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  const [from, setFrom] = useState<Box | null>(null);
  const [lifted, setLifted] = useState(false);
  // The original stays hidden until the lifted copy has fully landed back.
  const [away, setAway] = useState(false);

  // Reveal only once the image has actually decoded — including cached ones.
  useEffect(() => {
    const el = img.current;
    if (!el) return;
    let live = true;
    const done = () => live && setReady(true);
    if (el.complete && el.naturalWidth) el.decode().then(done, done);
    else el.addEventListener("load", () => el.decode().then(done, done), { once: true });
    return () => {
      live = false;
    };
  }, [src]);

  const measure = (): Box | null => {
    const r = frame.current?.getBoundingClientRect();
    return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
  };

  function open() {
    setFrom(measure());
    setLifted(true);
    setAway(true);
  }

  function close() {
    // Return to wherever the frame is now, in case the page scrolled.
    setFrom(measure());
    setLifted(false);
  }

  const onEscape = useEffectEvent(close);

  useEffect(() => {
    if (!lifted) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lifted]);

  // Full-size target: as large as fits with a margin, same ratio.
  const target = (): Box => {
    const w = Math.min(900, window.innerWidth - 48, (window.innerHeight - 48) * ratio);
    const h = w / ratio;
    return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2, w, h };
  };
  const flip = (b: Box | null, to: Box) =>
    b ? { x: b.x - to.x, y: b.y - to.y, scale: b.w / to.w, borderRadius: radius * (to.w / b.w) } : { opacity: 0 };

  return (
    <figure className={`w-[320px] max-w-full ${className}`}>
      <button
        ref={frame}
        type="button"
        disabled={!zoom}
        onClick={open}
        aria-label={zoom ? `Open ${alt} full size` : undefined}
        style={{ aspectRatio: ratio, borderRadius: radius }}
        className="relative block w-full cursor-zoom-in overflow-hidden bg-[#13181b]/[0.06] outline-none focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] disabled:cursor-default"
      >
        {/* A slow shimmer while waiting — the frame is never just empty. */}
        <AnimatePresence>
          {!ready && (
            <motion.span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_255/0.5)_50%,transparent_70%)] bg-[length:250%_100%]"
              initial={{ backgroundPosition: "120% 0" }}
              animate={{ backgroundPosition: "-120% 0" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
            />
          )}
        </AnimatePresence>
        <motion.img
          ref={img}
          src={src}
          alt={alt}
          draggable={false}
          className="size-full object-cover"
          style={{ visibility: away ? "hidden" : "visible" }}
          initial={{ opacity: 0, scale: 1.06, filter: "blur(14px)" }}
          animate={ready ? { opacity: 1, scale: 1, filter: "blur(0px)" } : undefined}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </button>

      {caption && (
        <figcaption className="mt-3 flex gap-3 px-1 text-[12.5px]">
          <span className="font-mono text-[11px] leading-[18px] text-[#13181b]/35">{label}</span>
          <span className="text-[#13181b]/55">{caption}</span>
        </figcaption>
      )}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence onExitComplete={() => setAway(false)}>
            {lifted && (
              <motion.div
                key="lightbox"
                className="fixed inset-0 z-[100] cursor-zoom-out"
                onClick={close}
                role="dialog"
                aria-modal
                aria-label={alt}
              >
                <motion.div
                  className="absolute inset-0 bg-white/85 backdrop-blur-xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
                {(() => {
                  const to = target();
                  return (
                    <motion.div
                      className="absolute overflow-hidden"
                      style={{ left: to.x, top: to.y, width: to.w, height: to.h, transformOrigin: "0 0" }}
                      initial={flip(from, to)}
                      animate={{ x: 0, y: 0, scale: 1, borderRadius: radius, opacity: 1 }}
                      exit={flip(from, to)}
                      transition={out}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="size-full object-cover" draggable={false} />
                    </motion.div>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </figure>
  );
}
