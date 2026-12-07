"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Scales its content down (and, with `max` above 1, up) so it keeps a margin inside its container,
 * like a piece sized to its plinth. Interactions still work at any scale.
 */
export function Fit({
  children,
  margin = 0.82,
  max = 1,
}: {
  children: React.ReactNode;
  margin?: number;
  /** Largest scale allowed. 1 = only ever shrink; above 1 lets a piece grow to fill (demo mode). */
  max?: number;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const s = Math.min(max, (o.clientWidth * margin) / i.offsetWidth, (o.clientHeight * margin) / i.offsetHeight);
      setScale(Number.isFinite(s) && s > 0 ? s : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [margin, max]);

  return (
    <div ref={outer} onClickCapture={stayPut} className="absolute inset-0 flex items-center justify-center">
      <div ref={inner} style={{ transform: `scale(${scale})` }} className="shrink-0">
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
