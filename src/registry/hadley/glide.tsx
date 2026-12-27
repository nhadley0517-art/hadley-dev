import { useState } from "react";

type GlideProps = {
  /** The one you're pointing at, or null. */
  at: HTMLElement | null;
  /** Skip the motion, for when the keyboard moved it. */
  jump?: boolean;
  radius?: number;
  className?: string;
};

/**
 * One hover fill shared by a group. It fades in under the first thing you point at, then glides to
 * the next. Put it first in the `relative` box the group sits in.
 */
export function Glide({ at, jump = false, radius = 14, className = "bg-current/7" }: GlideProps) {
  const [last, setLast] = useState(at);
  // Where it is now, or where it was while it fades out.
  const [spot, setSpot] = useState({ clip: "inset(0 100% 100% 0)", glides: false });
  if (at !== last) {
    setLast(at);
    if (at) {
      const { offsetTop: top, offsetLeft: left, offsetWidth: w, offsetHeight: h } = at;
      setSpot({ clip: `inset(${top}px calc(100% - ${left + w}px) calc(100% - ${top + h}px) ${left}px round ${radius}px)`, glides: !!last });
    }
  }

  const motion = jump ? "transition-none" : spot.glides ? "transition-[clip-path,opacity]" : "transition-opacity";
  return <span aria-hidden className={`pointer-events-none absolute inset-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${motion} ${at ? "" : "opacity-0"} ${className}`} style={{ clipPath: spot.clip }} />;
}
