"use client";

import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionStyle, type PanInfo } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { bear, paintLandscape, shiftLandscape } from "./pixel-art";
import { useClip } from "./use-clip";

const PHONE = 320;
const DESKTOP = 720;
const ease = [0.16, 1, 0.3, 1] as const;
const swap = { duration: 0.2, ease: [0.2, 0, 0, 1] } as const;
/** Every layout step glides on this. */
const glide = "duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]";

const quiet = "bg-[#13181b]/[0.06] hover:bg-[#13181b]/[0.1] dark:bg-white/[0.1] dark:hover:bg-white/[0.15]";
const focus = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-current/50";
const ring = "ring-white dark:ring-[#1b2125]";

export type ProfileView = "phone" | "desktop";

export type ProfileCardProps = Omit<React.ComponentProps<typeof motion.div>, "children"> & {
  name: string;
  handle: string;
  bio?: string;
  /** Their photo. Without one, a pixel bear. */
  avatar?: string;
  /** Their banner. Without one, a pixel landscape. */
  cover?: string;
  followers: number;
  following: number;
  /** Shows a "Follows you" chip, which becomes "Mutuals" when you follow back. */
  followsYou?: boolean;
  online?: boolean;
  /** Your own profile: Edit instead of Follow, and the banner and photo can be changed. */
  own?: boolean;
  onChangeCover?: () => void;
  onChangeAvatar?: () => void;
  view?: ProfileView;
  defaultView?: ProfileView;
  onViewChange?: (view: ProfileView) => void;
  tabs?: string[];
  onTabChange?: (tab: string) => void;
  defaultFollowing?: boolean;
  onFollowChange?: (following: boolean) => void;
  onMessage?: () => void;
  radius?: number;
};

/** A profile that stretches: drag its edge from a phone card out to a desktop header, and it steps through real layouts on the way. */
export function ProfileCard({
  name,
  handle,
  bio,
  avatar,
  cover,
  followers,
  following,
  followsYou = false,
  online = false,
  own = false,
  onChangeCover,
  onChangeAvatar,
  view,
  defaultView = "phone",
  onViewChange,
  tabs = ["Posts", "Replies", "Media", "Likes"],
  onTabChange,
  defaultFollowing = false,
  onFollowChange,
  onMessage,
  radius = 24,
  className = "",
  style,
  ...props
}: ProfileCardProps) {
  const reduced = useReducedMotion() ?? false;
  const [innerView, setInnerView] = useState(defaultView);
  const current = view ?? innerView;
  const [isFollowing, setFollowing] = useState(defaultFollowing);
  const [editing, setEditing] = useState(false);
  const count = followers + Number(isFollowing) - Number(defaultFollowing);

  const width = useMotionValue(current === "desktop" ? DESKTOP : PHONE);
  // 0 on a phone, 1 on a desktop. The styles below read it as --p, so they follow the edge exactly.
  const p = useTransform(width, [PHONE, DESKTOP], [0, 1]);
  // The layout: 0 stacks everything, 1 puts the name beside the photo, 2 puts the stats beside the bio.
  // Each step gives way 15px later than it arrived, so it never flickers.
  const [step, setStep] = useState(current === "desktop" ? 2 : 0);
  useMotionValueEvent(width, "change", (w) => setStep((s) => (w >= (s === 2 ? 645 : 660) ? 2 : w >= (s ? 505 : 520) ? 1 : 0)));

  const going = useRef(current);
  function goTo(next: ProfileView, transition: object) {
    going.current = next;
    animate(width, next === "desktop" ? DESKTOP : PHONE, reduced ? { duration: 0 } : transition);
    setInnerView(next);
    if (next !== current) onViewChange?.(next);
  }
  // A view set from outside.
  useEffect(() => {
    if (going.current === current) return;
    going.current = current;
    animate(width, current === "desktop" ? DESKTOP : PHONE, { duration: reduced ? 0 : 0.6, ease });
  }, [current, reduced, width]);

  const { content, height } = useGlidingRows(reduced);

  const areas = [
    `"photo . actions" "who who who" "bio bio bio" "stats stats stats" "tabs tabs tabs"`,
    `"photo who actions" "bio bio bio" "stats stats stats" "tabs tabs tabs"`,
    `"photo who actions" "bio bio bio" "tabs tabs tabs"`,
  ][step];

  return (
    <motion.div
      {...props}
      style={{ ...style, "--p": p, width, borderRadius: radius } as MotionStyle}
      className={`relative max-w-full bg-white p-2 text-[13px] text-[#13181b] dark:bg-[#1b2125] dark:text-white ${className}`}
    >
      <div className="group/cover relative h-[calc(132px+76px*var(--p))] overflow-hidden" style={{ borderRadius: Math.max(radius - 6, 4) }}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="size-full object-cover" draggable={false} />
        ) : (
          <Landscape />
        )}
        {own && (
          <button
            type="button"
            onClick={onChangeCover}
            className={`absolute bottom-2.5 right-2.5 flex h-7 items-center gap-1.5 rounded-full bg-[#13181b]/70 px-2.5 text-[12px] text-white backdrop-blur-sm transition-opacity duration-150 focus-visible:opacity-100 group-hover/cover:opacity-100 ${focus} ${editing ? "" : "opacity-0"}`}
          >
            <Camera /> Change cover
          </button>
        )}
      </div>

      {/* Clipped along the bottom only, so the photo can rise over the banner. */}
      <motion.div style={{ height, clipPath: "inset(-200px -80px 0)" }}>
        <div
          ref={content}
          className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-5 px-[calc(20px+12px*var(--p))] pb-[calc(24px-14px*var(--p))]"
          style={{ gridTemplateAreas: areas }}
        >
          <div className="group/photo relative -mt-9 size-[calc(72px+32px*var(--p))] [grid-area:photo]">
            <div className={`size-full overflow-hidden rounded-full ring-5 ${ring}`}>
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" className="size-full object-cover" draggable={false} />
              ) : (
                <Bear />
              )}
            </div>
            {own && (
              <button
                type="button"
                onClick={onChangeAvatar}
                aria-label="Change photo"
                className={`absolute inset-0 grid place-items-center rounded-full bg-[#13181b]/50 text-white transition-opacity duration-150 focus-visible:opacity-100 group-hover/photo:opacity-100 ${focus} ${editing ? "" : "opacity-0"}`}
              >
                <Camera />
              </button>
            )}
            {online && !own && <span role="img" aria-label="Online" className={`absolute bottom-[6%] right-[6%] size-4 rounded-full bg-[#13181b] ring-[3.5px] dark:bg-white ${ring}`} />}
          </div>

          <div data-row className={`min-w-0 self-start whitespace-nowrap [grid-area:who] ${step ? "mt-[18px]" : "mt-4"}`}>
            <div className={`origin-left truncate text-[20px] leading-7 tracking-[-0.01em] transition-transform ${glide} ${step ? "" : "w-[125%] scale-80"}`}>{name}</div>
            <div className="flex items-center gap-2">
              <span className="truncate opacity-55">@{handle}</span>
              {followsYou && !own && (
                <span className="h-5 shrink-0 overflow-hidden rounded-full bg-current/[0.1] px-2 text-[11px] leading-5 text-[#13181b]/60 dark:text-white/60">
                  <Rolling>{isFollowing ? "Mutuals" : "Follows you"}</Rolling>
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex self-start justify-self-end [grid-area:actions]">
            {own ? (
              <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)} className={`h-9 rounded-full px-4 transition duration-150 active:scale-[0.97] ${quiet} ${focus}`}>
                {editing ? "Done" : "Edit profile"}
              </button>
            ) : (
              <>
                {/* Opens up beside Follow between 580 and 660px. */}
                <div className="w-[calc(108px*var(--m))] overflow-hidden opacity-[calc(2*var(--m)-1)] [--m:clamp(0,var(--p)*5-3.25,1)]" inert={step < 2}>
                  <button type="button" onClick={onMessage} className={`h-9 w-[100px] rounded-full transition duration-150 active:scale-[0.97] ${quiet} ${focus} -outline-offset-2!`}>
                    Message
                  </button>
                </div>
                <FollowButton
                  name={name}
                  on={isFollowing}
                  onToggle={() => {
                    setFollowing(!isFollowing);
                    onFollowChange?.(!isFollowing);
                  }}
                />
              </>
            )}
          </div>

          {bio && (
            <p data-row className={`max-w-[380px] leading-5 [grid-area:bio] ${step ? "mt-5" : "mt-3"}`} style={step === 2 ? { maxWidth: "min(380px, 100% - 228px)" } : undefined}>
              {bio}
            </p>
          )}

          {/* Slides between the left and right edges: the row moves by its own width, and the stats back by theirs. */}
          <div data-row className={`pointer-events-none ${step === 2 ? "mt-5 [grid-area:bio]" : "mt-4 [grid-area:stats]"}`}>
            <div className={`transition-transform ${glide} ${step === 2 ? "translate-x-full" : ""}`}>
              <div className={`pointer-events-auto flex w-fit gap-5 whitespace-nowrap leading-5 tabular-nums transition-transform ${glide} ${step === 2 ? "-translate-x-full" : ""}`}>
                <span className="flex gap-1">
                  <Rolling>{compact(count)}</Rolling> <span className="opacity-55">followers</span>
                </span>
                <span>
                  {compact(following)} <span className="opacity-55">following</span>
                </span>
              </div>
            </div>
          </div>

          <Tabs tabs={tabs} live={step === 2} reduced={reduced} onChange={onTabChange} />
        </div>
      </motion.div>

      <Handle width={width} view={current} step={step} onRelease={goTo} />
    </motion.div>
  );
}

const compact = (n: number) => n.toLocaleString("en-US", n < 10000 ? {} : { notation: "compact", maximumFractionDigits: 1 });

/**
 * The content's height on a spring, and its rows gliding whenever the layout moves them in one go.
 * Rows are measured in layout px, so it's right at any CSS scale, and each glide adds to the ones
 * still running, so turning back halfway never jumps.
 */
function useGlidingRows(reduced: boolean) {
  const content = useRef<HTMLDivElement>(null);
  const height = useSpring(0, { stiffness: 520, damping: 46 });

  useLayoutEffect(() => {
    const el = content.current!;
    const last = new Map<HTMLElement, { x: number; y: number }>();
    height.jump(el.offsetHeight);
    const observer = new ResizeObserver(() => {
      if (reduced) height.jump(el.offsetHeight);
      else height.set(el.offsetHeight);
      for (const row of el.querySelectorAll<HTMLElement>("[data-row]")) {
        const was = last.get(row);
        const now = { x: row.offsetLeft, y: row.offsetTop };
        last.set(row, now);
        // A few px is only the card stretching, which should stay exact.
        if (reduced || !was || Math.hypot(was.x - now.x, was.y - now.y) < 8) continue;
        row.animate([{ transform: `translate(${was.x - now.x}px, ${was.y - now.y}px)` }, { transform: "translate(0, 0)" }], {
          duration: 500,
          easing: `cubic-bezier(${ease})`,
          composite: "add",
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [height, reduced]);

  return { content, height };
}

/** The edge you drag. Arrow keys jump between the two views. */
function Handle({
  width,
  view,
  step,
  onRelease,
}: {
  width: ReturnType<typeof useMotionValue<number>>;
  view: ProfileView;
  step: number;
  onRelease: (view: ProfileView, transition: object) => void;
}) {
  const handle = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const grab = useRef({ width: 0, perPx: 1 });
  const px = useTransform(width, Math.round);

  function onPanStart(e: PointerEvent, info: PanInfo) {
    width.stop();
    // How far the card must grow to move its edge by one screen px. Measured by trying it, because
    // it depends on the CSS scale it's shown at and on whether it's centered.
    const card = handle.current!.parentElement!;
    const from = width.get();
    const at = (w: number) => {
      card.style.width = `${w}px`;
      return card.getBoundingClientRect().right;
    };
    const moved = at(DESKTOP) - at(PHONE);
    at(from);
    grab.current = { width: from, perPx: moved > 1 ? (DESKTOP - PHONE) / moved : 1 };
    setDragging(true);
    onPan(e, info);
  }
  function onPan(_: PointerEvent, info: PanInfo) {
    const w = grab.current.width + info.offset.x * grab.current.perPx;
    width.set(Math.max(PHONE - 20, Math.min(DESKTOP + 30, w)));
  }
  function onPanEnd(_: PointerEvent, info: PanInfo) {
    setDragging(false);
    const speed = info.velocity.x;
    const wide = Math.abs(speed) > 300 ? speed > 0 : width.get() > (PHONE + DESKTOP) / 2;
    onRelease(wide ? "desktop" : "phone", { type: "spring", visualDuration: 0.4, bounce: 0, velocity: speed * grab.current.perPx });
  }

  return (
    <motion.div
      ref={handle}
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label="Card width"
      aria-valuenow={view === "desktop" ? 100 : 0}
      aria-valuetext={view}
      onPanStart={onPanStart}
      onPan={onPan}
      onPanEnd={onPanEnd}
      onKeyDown={(e) => {
        const next = ({ ArrowRight: "desktop", End: "desktop", ArrowLeft: "phone", Home: "phone" } as const)[e.key as "End"];
        if (!next) return;
        e.preventDefault();
        onRelease(next, { duration: 0 });
      }}
      className="group/handle absolute -right-3 top-1/2 flex h-16 w-6 -translate-y-1/2 cursor-ew-resize touch-none select-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-current/50"
    >
      <span className={`h-9 w-1 rounded-full bg-current transition-opacity ${dragging ? "opacity-70" : "opacity-25 group-hover/handle:opacity-50"}`} />
      <AnimatePresence>
        {dragging && (
          <motion.span
            className="pointer-events-none absolute bottom-full whitespace-nowrap rounded-full bg-[#13181b] px-2 py-1 font-mono text-[10.5px] tabular-nums text-white dark:bg-white dark:text-[#13181b]"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={swap}
          >
            {step ? "DESKTOP" : "PHONE"} · <motion.span>{px}</motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FollowButton({ name, on, onToggle }: { name: string; on: boolean; onToggle: () => void }) {
  const [hover, setHover] = useState(false);
  const label = on ? (hover ? "Unfollow" : "Following") : "Follow";
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Follow ${name}`}
      onClick={() => {
        // It says "Following" first; "Unfollow" waits for the pointer to come back.
        setHover(false);
        onToggle();
      }}
      onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      className={`h-9 w-28 shrink-0 overflow-hidden rounded-full transition duration-200 active:scale-[0.97] ${focus} ${
        on ? quiet : "bg-[#13181b] text-white hover:bg-[#2a2f32] dark:bg-white dark:text-[#13181b] dark:hover:bg-[#ececeb]"
      }`}
    >
      <Rolling className="flex items-center justify-center gap-1.5" id={label}>
        {label === "Following" && (
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.05 }} />
          </svg>
        )}
        {label}
      </Rolling>
    </button>
  );
}

/** Text that rolls up to its next value. Its parent clips it. */
function Rolling({ children, id = String(children), className = "" }: { children: React.ReactNode; id?: string; className?: string }) {
  return (
    <span className="relative block overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={id} className={`block ${className}`} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={swap}>
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Arrive over the last stretch of the drag: the row opens, its rule draws across, and each tab rises in turn. */
function Tabs({ tabs, live, reduced, onChange }: { tabs: string[]; live: boolean; reduced: boolean; onChange?: (tab: string) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(tabs[0]);
  const clip = useClip(list, "[aria-pressed=true]", tab, 0);
  return (
    <div inert={!live} className="relative h-[calc(56px*var(--t))] overflow-hidden [--t:clamp(0,var(--p)*6.5-5.36,1)] [grid-area:tabs]">
      <div ref={list} className="absolute inset-x-0 bottom-0 flex">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            aria-pressed={t === tab}
            onClick={() => {
              setTab(t);
              if (t !== tab) onChange?.(t);
            }}
            style={{ "--from": (i / tabs.length) * 0.6 } as React.CSSProperties}
            className={`mr-7 h-11 translate-y-[calc(10px*(1-var(--in)))] opacity-(--in) [--in:clamp(0,(var(--t)-var(--from))*2.5,1)] -outline-offset-2 focus-visible:outline-2 focus-visible:outline-current/50`}
          >
            <span className={`transition-opacity duration-150 ${t === tab ? "" : "opacity-50 hover:opacity-100"}`}>{t}</span>
          </button>
        ))}
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-(--t) bg-current/[0.08]" />
        {/* One underline across the whole row, clipped to the tab you're on. */}
        {clip && (
          <motion.span aria-hidden className="pointer-events-none absolute inset-0 opacity-(--t)" initial={false} animate={{ clipPath: clip }} transition={reduced ? { duration: 0 } : { type: "spring", visualDuration: 0.25, bounce: 0.1 }}>
            <span className="absolute inset-x-0 bottom-0 h-[2px] bg-current" />
          </motion.span>
        )}
      </div>
    </div>
  );
}

function Landscape() {
  const box = useRef<HTMLDivElement>(null);
  const layers = () => [...box.current!.querySelectorAll("canvas")];

  useLayoutEffect(() => {
    const el = box.current!;
    const paint = () => paintLandscape([...el.querySelectorAll("canvas")], el.offsetWidth, el.offsetHeight);
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      aria-hidden
      className="absolute inset-0 *:absolute *:bottom-0 *:transition-transform *:duration-300 *:ease-out *:[image-rendering:pixelated]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        shiftLandscape(layers(), ((e.clientX - r.left) / r.width) * 2 - 1);
      }}
      onPointerLeave={() => shiftLandscape(layers(), 0)}
    >
      <canvas />
      <canvas />
      <canvas />
      <canvas />
    </div>
  );
}

function Bear() {
  return (
    <svg viewBox="-3 -2 22 22" className="size-full bg-[#cfe3ee]" shapeRendering="crispEdges" aria-hidden>
      {/* Shoulders, so it sits in the frame like a portrait. */}
      <path d="M-3 15h22v7h-22z" fill="#6e4528" />
      {bear.map(({ fill, d }) => (
        <path key={fill} d={d} fill={fill} />
      ))}
    </svg>
  );
}

function Camera() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 5.5a1 1 0 0 1 1-1h2l1-1.5h4l1 1.5h2a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" />
      <circle cx="8" cy="8.5" r="2.2" />
    </svg>
  );
}
