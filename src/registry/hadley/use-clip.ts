import { useLayoutEffect, useState, type RefObject } from "react";

/**
 * A `clip-path` that shows only the child of `box` matching `selector`. Animate it, and one
 * surface travels between the children. Pass whatever moves the selection as `selected`.
 */
export function useClip(box: RefObject<HTMLElement | null>, selector: string, selected: unknown, radius: number) {
  const [clip, setClip] = useState<string>();

  useLayoutEffect(() => {
    const el = box.current;
    const child = el?.querySelector<HTMLElement>(selector);
    const measure = () => {
      if (!el || !child) return setClip(undefined);
      const { offsetTop: top, offsetLeft: left, offsetWidth: w, offsetHeight: h } = child;
      setClip(`inset(${top}px ${el.clientWidth - left - w}px ${el.clientHeight - top - h}px ${left}px round ${radius}px)`);
    };
    measure();
    if (!el || !child) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(child);
    return () => observer.disconnect();
  }, [box, selector, selected, radius]);

  return clip;
}
