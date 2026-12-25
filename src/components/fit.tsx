"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Space kept on each side of a piece on a phone. */
const EDGE = 16;

/**
 * Scales its content down (and, with `max` above 1, up) so it keeps a margin inside its container,
 * like a piece sized to its plinth. Interactions still work at any scale.
 *
 * On a phone, a piece gets narrower instead of smaller, so it's easy to read and tap. "grow" lets
 * the stage get as tall as the piece needs, "hold" keeps the piece inside the stage.
 */
export function Fit({
  children,
  margin = 0.82,
  max = 1,
  phone,
}: {
  children: React.ReactNode;
  margin?: number;
  /** Largest scale allowed. 1 = only ever shrink; above 1 lets a piece grow to fill (demo mode). */
  max?: number;
  phone?: "grow" | "hold";
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  // The biggest the piece has been. It only ever makes room for more, so a list losing a row
  // or a menu closing never zooms the whole piece while you're using it.
  const most = useRef({ room: 0, w: 0, h: 0 });

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const room = o.clientWidth;
      const small = !!phone && window.innerWidth < 768;
      i.toggleAttribute("data-phone", small);
      i.style.maxWidth = small ? `${room - EDGE * 2}px` : "";
      // Turning the phone starts over.
      if (most.current.room !== room) most.current = { room, w: 0, h: 0 };
      const m = most.current;
      m.w = Math.max(m.w, i.offsetWidth);
      m.h = Math.max(m.h, i.offsetHeight);
      const grow = small && phone === "grow";
      o.style.minHeight = grow ? `${Math.max(260, m.h)}px` : "";
      const across = (small ? room - EDGE * 2 : room * margin) / m.w;
      const s = Math.min(small ? 1 : max, across, grow ? 1 : (o.clientHeight * margin) / m.h);
      setScale(Number.isFinite(s) && s > 0 ? s : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [margin, max, phone]);

  return (
    <div
      ref={outer}
      onClickCapture={stayPut}
      className={`flex items-center justify-center ${phone === "grow" ? "relative md:absolute md:inset-0" : "absolute inset-0"}`}
    >
      <div ref={inner} data-demo style={{ transform: `scale(${scale})` }} className="shrink-0">
        {children}
      </div>
    </div>
  );
}

/**
 * Demos are exhibits, not pages: links inside them must never navigate
 * (a "#" href would jump the archive back to the top).
 */
export function stayPut(e: React.MouseEvent) {
  if ((e.target as HTMLElement).closest("a")) e.preventDefault();
}
