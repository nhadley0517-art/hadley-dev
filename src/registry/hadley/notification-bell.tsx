"use client";

import { AnimatePresence, motion, useMotionValue, type MotionValue, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";

const out = { duration: 0.35, ease: [0.16, 1, 0.3, 1] } as const;
const signal = "var(--signal, #e4572e)";
/** Rows land like they were dropped: quick, with one small bounce. */
const drop = { type: "spring", stiffness: 520, damping: 26, mass: 0.8 } as const;

const tones = {
  light: {
    bell: "bg-white text-[#13181b] hover:bg-[#fafafa]",
    panel: "bg-white text-[#13181b] shadow-[0_16px_40px_-16px_rgb(19_24_27/0.3)]",
    peek: "bg-white text-[#13181b] shadow-[0_8px_24px_-10px_rgb(19_24_27/0.35)]",
    muted: "text-[#13181b]/45",
    row: "hover:bg-[#13181b]/[0.04]",
    face: "bg-[#13181b]/[0.06]",
    clear: "text-[#13181b]/45 hover:text-[#13181b] hover:bg-[#13181b]/[0.05]",
    slot: "bg-[#13181b]",
    stroke: "shadow-[0_0_0_1px_rgb(19_24_27/0.1)]",
  },
  dark: {
    bell: "bg-[#13181b] text-white hover:bg-[#1f2427]",
    panel: "bg-[#13181b] text-white shadow-[0_16px_40px_-16px_rgb(0_0_0/0.6)]",
    peek: "bg-[#13181b] text-white shadow-[0_8px_24px_-10px_rgb(0_0_0/0.6)]",
    muted: "text-white/45",
    row: "hover:bg-white/[0.06]",
    face: "bg-white/[0.08]",
    clear: "text-white/45 hover:text-white hover:bg-white/[0.08]",
    slot: "bg-white",
    stroke: "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]",
  },
};

export type Notice = { id: string | number; who: string; what: string; when: string; read?: boolean };

type NotificationBellProps = {
  notices: Notice[];
  /** Called when the panel opens — mark everything read here. */
  onOpen?: () => void;
  /** A row was thrown away. Without it, rows still hide locally. */
  onDismiss?: (id: Notice["id"]) => void;
  /** Shows a Clear button that sweeps every row out. */
  onClear?: () => void;
  /** Briefly show what arrived, dropping out of the bell. */
  peek?: boolean;
  /** How hard a new arrival swings the bell. */
  swing?: number;
  /**
   * classic: a count badge and a dropdown tray.
   * sediment: unread notices drop grains into the bell and fill it; opening pours them into the tray.
   * receipt: notices print out of a slot under the bell; tear the paper off to clear.
   */
  variant?: "classic" | "sediment" | "receipt";
  tone?: "light" | "dark";
  stroke?: boolean;
  className?: string;
};

/** Grains of sand each unread notice drops into the bell. */
const GRAINS = 6;
const BODY = "M4 6.5a4 4 0 0 1 8 0c0 3 1.25 4.5 1.75 5H2.25C2.75 11 4 9.5 4 6.5Z";

/**
 * A bell with a real swing: the shell and the clapper are two pendulums, so new
 * arrivals ring it and you can brush it with the cursor. Classic shows a count and
 * drops what arrived out of the bell; sediment fills the bell with sand you pour
 * into the tray; receipt prints each notice out of a slot, for you to tear off.
 */
export function NotificationBell({
  notices,
  onOpen,
  onDismiss,
  onClear,
  peek = true,
  swing = 1,
  variant = "sediment",
  tone = "light",
  stroke = false,
  className = "",
}: NotificationBellProps) {
  const t = tones[tone];
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState<Notice["id"][]>([]);
  const [peeking, setPeeking] = useState<Notice | null>(null);
  const [sweep, setSweep] = useState(false);
  const shell = useMotionValue(0);
  const clapper = useMotionValue(0);
  const sim = useRef({ a: 0, w: 0, c: 0, cw: 0, frame: 0, running: false, last: 0, flip: 1 });
  const root = useRef<HTMLDivElement>(null);
  const brush = useRef<{ x: number; t: number } | null>(null);
  const seen = useRef(new Set(notices.map((n) => n.id)));
  // What was unread when the tray opened keeps its dot for a beat, then lets it go.
  const [lit, setLit] = useState<Notice["id"][]>([]);

  const shown = notices.filter((n) => !hidden.includes(n.id));
  const unread = shown.filter((n) => !n.read).length;
  const list = [...shown].reverse().slice(0, 4);

  function step(now: number) {
    const s = sim.current;
    const dt = Math.min(1 / 30, (now - (s.last || now)) / 1000 || 1 / 60);
    s.last = now;
    // The shell: a stiff, well-damped pendulum.
    s.w += (-90 * Math.sin(s.a) - 5 * s.w) * dt;
    s.a += s.w * dt;
    // The clapper: looser, so it lags and knocks against the inside of the shell.
    s.cw += (-55 * Math.sin(s.c) - 2.4 * s.cw) * dt;
    s.c += s.cw * dt;
    const room = 0.26;
    const rel = s.c - s.a;
    if (Math.abs(rel) > room) {
      s.c = s.a + Math.sign(rel) * room;
      s.cw = s.w - (s.cw - s.w) * 0.4;
    }
    shell.set((s.a * 180) / Math.PI);
    clapper.set((s.c * 180) / Math.PI);
    if (Math.abs(s.a) + Math.abs(s.w) + Math.abs(s.c) + Math.abs(s.cw) > 0.003) s.frame = requestAnimationFrame(step);
    else {
      s.running = false;
      s.a = s.w = s.c = s.cw = 0;
      shell.set(0);
      clapper.set(0);
    }
  }

  function push(w: number) {
    const s = sim.current;
    s.w += w;
    if (s.running) return;
    s.running = true;
    s.last = 0;
    s.frame = requestAnimationFrame(step);
  }

  useEffect(() => {
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.frame);
      s.running = false;
    };
  }, []);

  // Ring only for genuinely new arrivals, never on first render.
  useEffect(() => {
    const added = notices.filter((n) => !seen.current.has(n.id));
    if (!added.length) return;
    added.forEach((n) => seen.current.add(n.id));
    const s = sim.current;
    s.flip *= -1;
    push(s.flip * 9 * swing);
    if (peek && !open && variant === "classic") setPeeking(added[added.length - 1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notices]);

  // The peek tucks itself back into the bell.
  useEffect(() => {
    if (!peeking) return;
    const id = setTimeout(() => setPeeking(null), 2400);
    return () => clearTimeout(id);
  }, [peeking]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [open]);

  function reveal() {
    setLit(shown.filter((n) => !n.read).map((n) => n.id));
    onOpen?.();
  }

  function dismiss(id: Notice["id"]) {
    setHidden((h) => [...h, id]);
    onDismiss?.(id);
  }

  function clearAll() {
    // Rows leave one after another, then the list is told.
    setSweep(true);
    setHidden((h) => [...h, ...shown.map((n) => n.id)]);
    onClear?.();
    setTimeout(() => setSweep(false), 600);
  }

  return (
    <div ref={root} className={`relative inline-block text-[13px] ${className}`}>
      <button
        type="button"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        onClick={() => {
          // The receipt is always out; tapping the bell just rings it.
          if (variant === "receipt") {
            sim.current.flip *= -1;
            push(sim.current.flip * 5 * swing);
            return;
          }
          setOpen(!open);
          setPeeking(null);
          if (!open) reveal();
        }}
        onPointerMove={(e) => {
          // Brushing past nudges it, in the direction you moved.
          const prev = brush.current;
          const now = performance.now();
          brush.current = { x: e.clientX, t: now };
          if (prev) push(((e.clientX - prev.x) / Math.max(8, now - prev.t)) * 1.6);
        }}
        onPointerLeave={() => (brush.current = null)}
        className={`relative grid size-11 place-items-center rounded-full outline-none transition-[background-color,transform] active:scale-95 focus-visible:shadow-[0_0_0_2px_#f4f4f5,0_0_0_3.5px_rgb(19_24_27/0.4)] ${t.bell} ${stroke ? t.stroke : ""}`}
      >
        <svg viewBox="0 0 16 16" className="size-[18px] overflow-visible" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {/* Clapper first, so the shell's lip covers its top. Both hang from the crown. */}
          <motion.path d="M6.5 13.5a1.5 1.5 0 0 0 3 0" style={{ rotate: clapper, originX: "8px", originY: "2.4px" }} />
          <motion.path d={BODY} style={{ rotate: shell, originX: "8px", originY: "2.4px" }} />
        </svg>
        {variant === "sediment" && <Sand grains={unread * GRAINS} drain={open} rotate={shell} />}
        <AnimatePresence>
          {unread > 0 && variant !== "sediment" && (
            <motion.span
              key="badge"
              className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 font-mono text-[10px] text-white"
              style={{ background: signal }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", visualDuration: 0.35, bounce: 0.45 }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={unread} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }}>
                  {unread > 9 ? "9+" : unread}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* What just arrived, dropped out of the bell, then pulled back in. */}
      <AnimatePresence>
        {peeking && !open && (
          <motion.button
            type="button"
            key={peeking.id}
            onClick={() => {
              setPeeking(null);
              setOpen(true);
              reveal();
            }}
            className={`absolute left-1/2 top-[52px] z-20 flex max-w-[260px] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 outline-none ${t.peek}`}
            initial={{ y: -26, scale: 0.3, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -26, scale: 0.3, opacity: 0, transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } }}
            transition={drop}
            style={{ originY: 0 }}
          >
            <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[10.5px] ${t.face}`}>{peeking.who[0]}</span>
            <span className="truncate">
              {peeking.who.split(" ")[0]} <span className={t.muted}>{peeking.what.charAt(0).toLowerCase() + peeking.what.slice(1)}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {variant === "receipt" && (
        <Receipt
          notices={[...shown].reverse().slice(0, 5)}
          stowed={false}
          slot={t.slot}
          onTear={() => {
            setHidden((h) => [...h, ...shown.map((n) => n.id)]);
            onOpen?.();
            onClear?.();
          }}
        />
      )}

      <AnimatePresence>
        {open && variant !== "receipt" && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            className={`absolute left-1/2 top-[52px] z-20 w-[300px] -translate-x-1/2 origin-top rounded-[20px] p-1.5 ${t.panel}`}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.15 } }}
            transition={out}
          >
            <div className={`flex h-8 items-center justify-between pl-3 pr-1 text-[12px] ${t.muted}`}>
              <span>
                Notifications <span className="font-mono text-[11px]">{shown.length}</span>
              </span>
              {shown.length > 0 && (
                <button type="button" onClick={clearAll} className={`rounded-full px-2.5 py-1 outline-none transition-colors focus-visible:shadow-[inset_0_0_0_1.5px_currentColor] ${t.clear}`}>
                  Clear
                </button>
              )}
            </div>
            <motion.div layout transition={out} className="relative">
              <AnimatePresence mode="popLayout">
                {list.map((n, i) => (
                  <Row key={n.id} notice={n} index={i} lit={lit.includes(n.id)} sweep={sweep} t={t} onDismiss={() => dismiss(n.id)} />
                ))}
                {list.length === 0 && (
                  <motion.p
                    key="empty"
                    className={`flex items-center justify-center gap-1.5 px-3 py-6 ${t.muted}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: 0.25 } }}
                    exit={{ opacity: 0 }}
                  >
                    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                      <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.35 }} />
                    </svg>
                    You&apos;re all caught up
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({
  notice: n,
  index,
  lit,
  sweep,
  t,
  onDismiss,
}: {
  notice: Notice;
  index: number;
  lit: boolean;
  sweep: boolean;
  t: (typeof tones)["light"];
  onDismiss: () => void;
}) {
  const [thrown, setThrown] = useState(0);

  return (
    <motion.div
      layout
      className={`relative flex cursor-grab touch-pan-y gap-3 rounded-[14px] px-3 py-2.5 transition-colors active:cursor-grabbing ${t.row}`}
      // Rows fall into the tray from the bell, top one first.
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0, x: 0, rotate: 0, transition: { ...drop, delay: 0.04 * index, opacity: { duration: 0.15, delay: 0.04 * index } } }}
      exit={
        thrown
          ? { x: thrown * 340, rotate: thrown * 10, opacity: 0, transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }
          : sweep
            ? { x: 340, opacity: 0, transition: { duration: 0.3, ease: [0.4, 0, 1, 1], delay: 0.05 * index } }
            : { opacity: 0, transition: { duration: 0.15 } }
      }
      drag="x"
      dragSnapToOrigin
      dragElastic={0.5}
      whileDrag={{ scale: 1.02 }}
      onDragEnd={(_, info: PanInfo) => {
        // A flick or a long pull throws it, keeping the direction you threw it in.
        if (Math.abs(info.velocity.x) < 400 && Math.abs(info.offset.x) < 100) return;
        setThrown(Math.sign(info.velocity.x || info.offset.x));
        onDismiss();
      }}
      transition={out}
    >
      <span className={`relative grid size-8 shrink-0 place-items-center rounded-full text-[11px] ${t.face}`}>
        {n.who[0]}
        {(lit || !n.read) && (
          <motion.span
            className="absolute -left-0.5 top-0 size-2 rounded-full"
            style={{ background: signal }}
            initial={{ scale: 1 }}
            // Opening marks things read; the dots settle one by one, after you've had a moment to see them.
            animate={{ scale: n.read ? 0 : 1 }}
            transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2, delay: n.read ? 0.8 + 0.12 * index : 0 }}
          />
        )}
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        {n.who}
        <span className={`block truncate text-[12px] ${t.muted}`}>{n.what}</span>
      </span>
      <span className={`font-mono text-[10.5px] ${t.muted}`}>{n.when}</span>
    </motion.div>
  );
}

/* ---------- Sediment: sand inside the bell ---------- */

// Kept outside the component: only ever called from the animation frame.
const rand = () => Math.random();

/** The bell is 16 units square; below it, room for sand to pour out of the mouth. */
const GW = 16;
const GH = 40;
/** CSS pixels per unit (the icon is 18px across). */
const U = 18 / 16;

function Sand({ grains, drain, rotate }: { grains: number; drain: boolean; rotate: MotionValue<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<{ cells: Uint8Array; inside: Uint8Array; frame: number; running: boolean; last: number } | null>(null);
  const want = useRef({ grains, drain });

  function tick(now: number) {
    const s = sim.current;
    const cv = canvas.current;
    if (!s || !cv) return;
    // The sand moves on its own clock: a grain-sized step every 28ms reads as falling sand, not tweening.
    if (now - s.last < 28) {
      s.frame = requestAnimationFrame(tick);
      return;
    }
    s.last = now;
    const { cells, inside } = s;
    const { grains: target, drain: open } = want.current;
    // Under the lip, sand can only fall while the bell is pouring.
    const free = (x: number, y: number) =>
      x >= 0 && x < GW && y >= 0 && y < GH && !cells[y * GW + x] && (inside[y * GW + x] === 1 || (open && inside[y * GW + x] === 2));
    let count = 0;
    for (let i = 0; i < cells.length; i++) count += cells[i];
    let moved = false;

    // A new grain drops in at the crown, one per step, until the bell holds what's unread.
    const crown = inside.indexOf(1, 0) >= 0 ? Math.floor(inside.findIndex((v, i) => v === 1 && i % GW === 8) / GW) : 4;
    if (count < target && free(8, crown)) {
      cells[crown * GW + 8] = 1;
      moved = true;
    } else if (!open && count > target) {
      // Read elsewhere: the top grain goes.
      for (let i = 0; i < cells.length; i++)
        if (cells[i]) {
          cells[i] = 0;
          moved = true;
          break;
        }
    }

    for (let y = GH - 1; y >= 0; y--) {
      const dir = y % 2 ? 1 : -1;
      for (let k = 0; k < GW; k++) {
        const x = dir > 0 ? k : GW - 1 - k;
        if (!cells[y * GW + x]) continue;
        if (y === GH - 1) {
          // Poured all the way out.
          cells[y * GW + x] = 0;
          moved = true;
          continue;
        }
        const side = rand() < 0.5 ? -1 : 1;
        const to = free(x, y + 1) ? x : free(x + side, y + 1) ? x + side : free(x - side, y + 1) ? x - side : -1;
        if (to < 0) continue;
        cells[y * GW + x] = 0;
        cells[(y + 1) * GW + to] = 1;
        moved = true;
      }
    }

    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const px = cv.width / GW;
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        if (!cells[y * GW + x]) continue;
        // Sand that's left the bell thins out as it falls toward the tray.
        const a = y < 12 ? 1 : Math.max(0, 1 - (y - 12) / (GH - 12));
        ctx.fillStyle = `rgba(228, 87, 46, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(x * px), Math.round(y * px), Math.ceil(px), Math.ceil(px));
      }
    }

    if (moved || count !== target) s.frame = requestAnimationFrame(tick);
    else s.running = false;
  }

  function kick() {
    const s = sim.current;
    if (!s || s.running) return;
    s.running = true;
    s.frame = requestAnimationFrame(tick);
  }

  // Which cells are inside the shell: from the bell's own path, kept a stroke's width off the walls.
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(GW * U * dpr);
    cv.height = Math.round(GH * U * dpr);
    const probe = document.createElement("canvas").getContext("2d")!;
    const body = new Path2D(BODY);
    probe.lineWidth = 2.1;
    const inside = new Uint8Array(GW * GH);
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const cx = x + 0.5;
        const cy = y + 0.5;
        if (y < 12 && probe.isPointInPath(body, cx, cy) && !probe.isPointInStroke(body, cx, cy)) inside[y * GW + x] = 1;
        // The mouth, and the column of air under it.
        else if (y >= 10 && x >= 3 && x <= 12) inside[y * GW + x] = 2;
      }
    }
    sim.current = { cells: new Uint8Array(GW * GH), inside, frame: 0, running: false, last: 0 };
    kick();
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.frame);
      s.running = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    want.current = { grains, drain };
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grains, drain]);

  return (
    <motion.canvas
      ref={canvas}
      className="pointer-events-none absolute left-1/2 top-1/2 -ml-[9px] -mt-[9px]"
      // Hangs from the crown with the shell, so the sand swings with the bell.
      style={{ width: GW * U, height: GH * U, rotate, originX: `${8 * U}px`, originY: `${2.4 * U}px` }}
      aria-hidden
    />
  );
}

/* ---------- Receipt: printed out of a slot ---------- */

/** Bar widths for the barcode: fixed, so it never shifts between renders. */
const BARS = [2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 1, 2, 1];

/** One line of paper feed at a time: the motion of a receipt printer. */
const feed = (t: number) => Math.round(t * 9) / 9;

const teeth = (() => {
  const pts = ["0 0", "100% 0"];
  const n = 22;
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% calc(100% - ${i % 2 ? 0 : 5}px)`);
  return `polygon(${pts.join(", ")})`;
})();

function Receipt({ notices, stowed, slot, onTear }: { notices: Notice[]; stowed: boolean; slot: string; onTear: () => void }) {
  const [sheet, setSheet] = useState(0);
  const [lean, setLean] = useState(0);
  const shown = !stowed && notices.length > 0;
  const time = useClock();

  return (
    <>
      {/* The slot the paper feeds out of. */}
      <span className={`absolute left-1/2 top-[50px] z-20 h-[5px] w-[236px] -translate-x-1/2 rounded-full ${slot}`} aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-[53px] z-10 h-[420px] w-[260px] -translate-x-1/2 overflow-hidden">
        <AnimatePresence>
          <motion.div
            key={sheet}
            role="log"
            aria-label="Notifications"
            className="pointer-events-auto mx-auto w-[220px] cursor-grab touch-none overflow-hidden bg-[linear-gradient(180deg,#fdfcf9,#f6f4ee)] font-mono text-[10.5px] uppercase leading-[15px] text-[#13181b] shadow-[0_1px_0_rgb(19_24_27/0.06),0_10px_24px_-12px_rgb(19_24_27/0.35)] active:cursor-grabbing"
            style={{ clipPath: teeth }}
            initial={{ height: 0 }}
            animate={{ height: shown ? "auto" : 0, transition: { duration: shown ? 0.5 : 0.35, ease: feed } }}
            exit={{ y: 440, rotate: lean, transition: { duration: 0.6, ease: [0.4, 0, 1, 1] } }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info: PanInfo) => {
              // Pull it down hard enough and it tears off and drops.
              if (info.offset.y < 46 && info.velocity.y < 420) return;
              setLean(info.velocity.x > 0 ? 7 : -7);
              setSheet((s) => s + 1);
              onTear();
            }}
          >
            <div className="px-4 pb-6 pt-2.5">
              <div className="flex justify-between text-[#13181b]/55">
                <span>Hadley</span>
                <span>{time}</span>
              </div>
              <div className="mt-2 border-t border-dashed border-[#13181b]/25" />
              <AnimatePresence initial={false}>
                {notices.map((n) => (
                  <motion.div
                    key={n.id}
                    className="overflow-hidden"
                    // Each notice prints line by line as the paper feeds.
                    initial={{ height: 0 }}
                    animate={{ height: "auto", transition: { duration: 0.55, ease: feed } }}
                    exit={{ height: 0, transition: { duration: 0.2, ease: feed } }}
                  >
                    <div className="border-b border-dashed border-[#13181b]/20 py-2">
                      <div className="flex items-baseline">
                        <span className="shrink-0">{n.who}</span>
                        <span className="mx-1.5 flex-1 -translate-y-[3px] border-b border-dotted border-[#13181b]/35" />
                        <span className="shrink-0 text-[#13181b]/55">{n.when}</span>
                      </div>
                      <div className="normal-case text-[#13181b]/60">{n.what}</div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="mt-2.5 text-center text-[9.5px] tracking-[0.12em] text-[#13181b]/35">
                {notices.filter((n) => !n.read).length} new · pull to tear
              </div>
              {/* A barcode, because every receipt has one. */}
              <div className="mt-2.5 flex h-7 justify-center gap-px" aria-hidden>
                {BARS.map((w, i) => (
                  <span key={i} className={i % 2 ? "" : "bg-[#13181b]/85"} style={{ width: w }} />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

/** A printer's clock, set after mount so server and client agree. */
function useClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const set = () => setTime(new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }));
    set();
    const id = setInterval(set, 30000);
    return () => clearInterval(id);
  }, []);
  return time;
}
