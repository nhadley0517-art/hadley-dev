import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export type Value = string | number | boolean;
export type Values = Record<string, Value>;

export type Control =
  | { type: "segment"; key: string; label: string; options: { value: string; label: string }[]; default: string }
  | { type: "toggle"; key: string; label: string; default: boolean }
  | {
      type: "slider";
      key: string;
      label: string;
      min: number;
      max: number;
      step?: number;
      default: number;
      /** Display the value. */
      format?: (v: number) => string;
    };

export type DemoProps = { values: Values };

export type DemoDef = {
  Component: ComponentType<DemoProps>;
  controls: Control[];
  /** The usage snippet for the current values. */
  usage: (v: Values) => string;
};

/* ---------- Shared controls ---------- */

const fill: Control = {
  type: "segment",
  key: "tone",
  label: "Fill",
  options: [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ],
  default: "light",
};
const stroke: Control = { type: "toggle", key: "stroke", label: "Stroke", default: false };
const ms = (v: number) => `${v}ms`;
const px = (v: number) => `${v}px`;

/** Corner slider whose last stop means "fully round". */
const corner = (min: number, max: number, def: number): Control => ({
  type: "slider",
  key: "radius",
  label: "Corner",
  min,
  max,
  default: def,
  format: (v) => (v >= max ? "Full" : `${v}px`),
});

const bounce = (def: number): Control => ({
  type: "slider",
  key: "bounce",
  label: "Bounce",
  min: 0,
  max: 60,
  default: def,
});

export const defaultsOf = (controls: Control[]): Values =>
  Object.fromEntries(controls.map((c) => [c.key, c.default]));

/** Radius prop value: undefined at the "Full" stop. */
export const radiusOf = (v: Values, max: number) => (v.radius === max ? undefined : (v.radius as number));

/** Props that differ from the defaults, as JSX attributes. */
function attrs(v: Values, controls: Control[], skip: string[] = []) {
  return controls
    .filter((c) => !skip.includes(c.key) && v[c.key] !== c.default)
    .flatMap((c) => {
      const val = v[c.key];
      if (c.type === "slider" && c.key === "radius" && val === c.max) return [];
      if (typeof val === "boolean") return [val ? c.key : `${c.key}={false}`];
      if (typeof val === "number") return [`${c.key}={${val}}`];
      return [`${c.key}="${val}"`];
    });
}

/** One line when short, one prop per line when not. */
function jsx(name: string, props: string[]) {
  const line = `<${name} ${props.join(" ")} />`;
  if (line.length <= 64) return line;
  return `<${name}\n${props.map((p) => `  ${p}`).join("\n")}\n/>`;
}

/* ---------- Controls per component ---------- */

const c: Record<string, Control[]> = {
  agent: [
    fill,
    stroke,
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 28, default: 20, format: px },
    { type: "slider", key: "expiresIn", label: "Expires", min: 0, max: 30, default: 0, format: (v) => (v ? `${v}s` : "Never") },
  ],
  hold: [
    fill,
    stroke,
    { type: "slider", key: "duration", label: "Hold", min: 400, max: 3000, step: 100, default: 1200, format: ms },
    corner(4, 20, 20),
  ],
  copy: [
    fill,
    stroke,
    { type: "slider", key: "timeout", label: "Hold state", min: 600, max: 3000, step: 100, default: 1600, format: ms },
  ],
  status: [
    fill,
    stroke,
    { type: "slider", key: "size", label: "Size", min: 10, max: 20, default: 14, format: px },
  ],
  toast: [
    fill,
    stroke,
    {
      type: "slider",
      key: "duration",
      label: "Window",
      min: 2000,
      max: 9000,
      step: 500,
      default: 5000,
      format: (v) => `${v / 1000}s`,
    },
  ],
  toggle: [
    {
      type: "segment",
      key: "size",
      label: "Size",
      options: [
        { value: "sm", label: "S" },
        { value: "md", label: "M" },
        { value: "lg", label: "L" },
      ],
      default: "md",
    },
    { type: "toggle", key: "stretch", label: "Stretch", default: true },
    bounce(25),
  ],
  segmented: [fill, stroke, bounce(15), corner(4, 20, 20)],
  loading: [
    fill,
    stroke,
    { type: "slider", key: "latency", label: "Latency", min: 200, max: 3000, step: 100, default: 1400, format: ms },
    { type: "toggle", key: "fail", label: "Fail", default: false },
    corner(4, 20, 20),
  ],
  limit: [
    fill,
    { type: "slider", key: "limit", label: "Limit", min: 40, max: 280, step: 10, default: 80 },
    { type: "slider", key: "grain", label: "Grain", min: 2, max: 5, default: 3, format: px },
    { type: "toggle", key: "cloud", label: "Cloud", default: true },
  ],
  ticker: [
    { type: "slider", key: "stagger", label: "Stagger", min: 0, max: 120, step: 5, default: 40, format: ms },
    bounce(20),
  ],
  accordion: [fill, stroke, { type: "toggle", key: "multiple", label: "Multiple", default: false }, corner(6, 24, 16)],
  banner: [fill, stroke, corner(6, 24, 24)],
  stat: [fill, stroke, { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 20, format: px }],
  avatars: [
    { type: "slider", key: "size", label: "Size", min: 24, max: 48, step: 2, default: 36, format: px },
    { type: "slider", key: "overlap", label: "Overlap", min: 0, max: 60, step: 2, default: 32, format: (v) => `${v}%` },
    { type: "slider", key: "max", label: "Shown", min: 2, max: 7, default: 4 },
    bounce(20),
  ],
  search: [fill, stroke, { type: "slider", key: "grain", label: "Pixel", min: 0, max: 4, default: 2, format: (v) => (v ? `${v}px` : "Off") }],
  navbar: [fill, stroke, bounce(10)],
  sidenav: [
    fill,
    stroke,
    { type: "toggle", key: "collapsed", label: "Collapsed", default: false },
    { type: "slider", key: "grain", label: "Pixel", min: 0, max: 4, default: 2, format: (v) => (v ? `${v}px` : "Off") },
  ],
  tabbar: [fill, { type: "slider", key: "stretch", label: "Stretch", min: 0, max: 100, step: 5, default: 50, format: (v) => `${v}%` }],
  card: [fill, stroke, { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 22, format: px }],
  frame: [
    { type: "slider", key: "radius", label: "Corner", min: 0, max: 32, default: 18, format: px },
    { type: "toggle", key: "zoom", label: "Zoom", default: true },
  ],
  reveal: [
    {
      type: "segment",
      key: "by",
      label: "Split",
      options: [
        { value: "word", label: "Word" },
        { value: "letter", label: "Letter" },
      ],
      default: "word",
    },
    { type: "slider", key: "stagger", label: "Stagger", min: 10, max: 160, step: 5, default: 60, format: ms },
    { type: "toggle", key: "blur", label: "Blur", default: true },
  ],
  split: [
    fill,
    stroke,
    { type: "slider", key: "interval", label: "Interval", min: 2000, max: 8000, step: 500, default: 4000, format: (v) => `${v / 1000}s` },
    { type: "toggle", key: "reverse", label: "Reverse", default: false },
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 40, default: 28, format: px },
  ],
  hero: [
    fill,
    stroke,
    { type: "slider", key: "interval", label: "Word hold", min: 1200, max: 5000, step: 200, default: 2400, format: ms },
    { type: "slider", key: "radius", label: "Corner", min: 0, max: 48, default: 32, format: px },
  ],
  footer: [
    fill,
    stroke,
    { type: "toggle", key: "wordmark", label: "Wordmark", default: true },
    { type: "slider", key: "radius", label: "Corner", min: 0, max: 48, default: 32, format: px },
  ],
  bento: [
    fill,
    stroke,
    { type: "slider", key: "dim", label: "Step back", min: 0, max: 80, step: 5, default: 45, format: (v) => `${v}%` },
    { type: "slider", key: "gap", label: "Gap", min: 2, max: 20, default: 8, format: px },
    { type: "slider", key: "radius", label: "Corner", min: 4, max: 32, default: 22, format: px },
  ],
  testimonials: [
    fill,
    stroke,
    { type: "slider", key: "interval", label: "Interval", min: 3000, max: 12000, step: 500, default: 6000, format: (v) => `${v / 1000}s` },
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 40, default: 28, format: px },
  ],
  stack: [fill, stroke, bounce(25), { type: "slider", key: "radius", label: "Corner", min: 8, max: 36, default: 24, format: px }],
  scramble: [{ type: "slider", key: "duration", label: "Duration", min: 200, max: 2000, step: 50, default: 700, format: ms }],
  rotator: [
    {
      type: "segment",
      key: "effect",
      label: "Effect",
      options: [
        { value: "slide", label: "Slide" },
        { value: "blur", label: "Blur" },
        { value: "flip", label: "Flip" },
      ],
      default: "slide",
    },
    { type: "slider", key: "interval", label: "Interval", min: 1000, max: 4000, step: 100, default: 2200, format: ms },
  ],
  shimmer: [
    { type: "slider", key: "duration", label: "Pass", min: 0.8, max: 4, step: 0.1, default: 1.8, format: (v) => `${v.toFixed(1)}s` },
    { type: "slider", key: "spread", label: "Spread", min: 6, max: 50, default: 18, format: (v) => `${v}%` },
  ],
  typewriter: [
    { type: "slider", key: "speed", label: "Speed", min: 30, max: 160, step: 5, default: 70, format: (v) => `${v}ms/ch` },
    { type: "slider", key: "hold", label: "Hold", min: 600, max: 4000, step: 100, default: 1600, format: ms },
  ],
  roll: [
    { type: "slider", key: "stagger", label: "Stagger", min: 0, max: 60, default: 18, format: ms },
    { type: "slider", key: "duration", label: "Duration", min: 200, max: 900, step: 25, default: 450, format: ms },
  ],
  proximity: [
    { type: "slider", key: "radius", label: "Reach", min: 40, max: 260, step: 10, default: 120, format: px },
    { type: "slider", key: "min", label: "Rest", min: 100, max: 500, step: 50, default: 300 },
    { type: "slider", key: "max", label: "Peak", min: 500, max: 900, step: 50, default: 800 },
  ],
  marker: [
    {
      type: "segment",
      key: "variant",
      label: "Style",
      options: [
        { value: "marker", label: "Marker" },
        { value: "underline", label: "Underline" },
      ],
      default: "marker",
    },
    { type: "slider", key: "duration", label: "Draw", min: 200, max: 1600, step: 50, default: 700, format: ms },
  ],
  typeConfirm: [fill, stroke, { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 22, format: px }],
  swipe: [fill, stroke, { type: "slider", key: "threshold", label: "Commit at", min: 60, max: 100, step: 5, default: 90, format: (v) => `${v}%` }],
  automate: [
    fill,
    stroke,
    { type: "slider", key: "threshold", label: "Ask after", min: 2, max: 5, default: 3, format: (v) => `${v}×` },
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 22, format: px },
  ],
  button: [
    { type: "slider", key: "magnetic", label: "Magnetic", min: 0, max: 16, default: 6, format: px },
    { type: "slider", key: "depth", label: "Press depth", min: 0, max: 10, default: 4, format: (v) => `${v}%` },
    corner(4, 20, 20),
  ],
  like: [fill, stroke, { type: "slider", key: "particles", label: "Particles", min: 0, max: 14, default: 8 }],
  feedback: [fill, stroke],
  profile: [
    fill,
    stroke,
    {
      type: "segment",
      key: "view",
      label: "View",
      options: [
        { value: "phone", label: "Phone" },
        { value: "desktop", label: "Desktop" },
      ],
      default: "phone",
    },
    { type: "toggle", key: "own", label: "Own profile", default: false },
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 24, format: px },
  ],
  upload: [{ type: "slider", key: "size", label: "Size", min: 64, max: 140, step: 4, default: 104, format: px }],
  typing: [fill],
  toasts: [fill, stroke, { type: "slider", key: "duration", label: "Lifetime", min: 2000, max: 10000, step: 500, default: 6000, format: (v) => `${v / 1000}s` }],
  bell: [fill, stroke, { type: "segment", key: "variant", label: "Variant", options: [{ value: "sediment", label: "Sand" }, { value: "receipt", label: "Receipt" }, { value: "classic", label: "Classic" }], default: "sediment" }, { type: "slider", key: "swing", label: "Swing", min: 0.3, max: 2, step: 0.1, default: 1, format: (v) => `${v.toFixed(1)}×` }],
  tooltip: [
    { type: "slider", key: "delay", label: "First delay", min: 0, max: 1200, step: 50, default: 500, format: ms },
    {
      type: "segment",
      key: "side",
      label: "Side",
      options: [
        { value: "top", label: "Top" },
        { value: "bottom", label: "Bottom" },
      ],
      default: "top",
    },
  ],
  bars: [fill, stroke, { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 22, format: px }],
  usage: [
    fill,
    stroke,
    { type: "slider", key: "usage", label: "Usage", min: 20, max: 104, step: 2, default: 72, format: (v) => `${v}%` },
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 22, format: px },
  ],
  ring: [{ type: "slider", key: "thickness", label: "Thickness", min: 6, max: 22, default: 14, format: px }],
  crumbs: [fill, stroke, { type: "slider", key: "max", label: "Visible", min: 2, max: 5, default: 3 }],
};

/** Named demo from the shared file of newer pieces. */
const piece = (name: keyof typeof import("./new-pieces")) =>
  dynamic(() => import("./new-pieces").then((m) => m[name] as ComponentType<DemoProps>));

export const demos: Record<string, DemoDef> = {
  "agent-permission": {
    Component: dynamic(() => import("./agent-permission")),
    controls: c.agent,
    usage: (v) =>
      jsx("AgentPermission", [
        'agent="Inbox agent"',
        'action="Send the Q3 update to 48 people"',
        `consequence="Can't be unsent"`,
        ...attrs(v, c.agent),
        "onAllow={send}",
      ]),
  },
  "hold-to-confirm": {
    Component: dynamic(() => import("./hold-to-confirm")),
    controls: c.hold,
    usage: (v) => jsx("HoldToConfirm", [...attrs(v, c.hold), "onConfirm={remove}"]),
  },
  "copy-button": {
    Component: dynamic(() => import("./copy-button")),
    controls: c.copy,
    usage: (v) => jsx("CopyButton", ['value="npx shadcn add …"', ...attrs(v, c.copy)]),
  },
  "status-dot": {
    Component: dynamic(() => import("./status-dot")),
    controls: c.status,
    usage: (v) => jsx("StatusDot", ['status="progress"', ...attrs(v, c.status)]),
  },
  "undo-toast": {
    Component: dynamic(() => import("./undo-toast")),
    controls: c.toast,
    usage: (v) =>
      jsx("UndoToast", [
        "open={open}",
        'message="Archived “Q3 planning”"',
        ...attrs(v, c.toast),
        "onUndo={restore}",
        "onClose={() => setOpen(false)}",
      ]),
  },
  toggle: {
    Component: dynamic(() => import("./toggle")),
    controls: c.toggle,
    usage: (v) => jsx("Toggle", [...attrs(v, c.toggle), "onCheckedChange={setOn}"]),
  },
  "segmented-control": {
    Component: dynamic(() => import("./segmented-control")),
    controls: c.segmented,
    usage: (v) => jsx("SegmentedControl", ["options={options}", ...attrs(v, c.segmented), "onValueChange={setView}"]),
  },
  "loading-button": {
    Component: dynamic(() => import("./loading-button")),
    controls: c.loading,
    usage: (v) => jsx("LoadingButton", [...attrs(v, c.loading, ["latency", "fail"]), "onAction={save}"]),
  },
  "character-limit": {
    Component: dynamic(() => import("./character-limit")),
    controls: c.limit,
    usage: (v) => jsx("CharacterLimit", [...attrs(v, c.limit), "onAction={post}"]),
  },
  "number-ticker": {
    Component: dynamic(() => import("./number-ticker")),
    controls: c.ticker,
    usage: (v) => jsx("NumberTicker", ["value={count}", ...attrs(v, c.ticker)]),
  },
  "accordion": {
    Component: dynamic(() => import("./accordion")),
    controls: c.accordion,
    usage: (v) => jsx("Accordion", ["items={faqs}", ...attrs(v, c.accordion)]),
  },
  "banner": {
    Component: dynamic(() => import("./banner")),
    controls: c.banner,
    usage: (v) => jsx("Banner", ['href="/changelog"', ...attrs(v, c.banner)]).replace(" />", ">12 new pieces</Banner>"),
  },
  "stat-card": {
    Component: dynamic(() => import("./stat-card")),
    controls: c.stat,
    usage: (v) => jsx("StatCard", ['label="Installs"', "series={series}", ...attrs(v, c.stat)]),
  },
  "avatar-stack": {
    Component: dynamic(() => import("./avatar-stack")),
    controls: c.avatars,
    usage: (v) => jsx("AvatarStack", ["people={people}", ...attrs(v, c.avatars)]),
  },
  "search-bar": {
    Component: dynamic(() => import("./search-bar")),
    controls: c.search,
    usage: (v) => jsx("SearchBar", ["items={pages}", ...attrs(v, c.search), "onSelect={go}"]),
  },
  "navbar": {
    Component: dynamic(() => import("./navbar")),
    controls: c.navbar,
    usage: (v) => jsx("Navbar", ["links={links}", ...attrs(v, c.navbar)]),
  },
  "side-nav": {
    Component: dynamic(() => import("./side-nav")),
    controls: c.sidenav,
    usage: (v) => jsx("SideNav", ["items={items}", ...attrs(v, c.sidenav).map((a) => a.replace("collapsed", "defaultCollapsed"))]),
  },
  "tab-bar": {
    Component: dynamic(() => import("./tab-bar")),
    controls: c.tabbar,
    usage: (v) => jsx("TabBar", ["tabs={tabs}", ...attrs(v, c.tabbar), "onValueChange={setTab}"]),
  },
  "project-card": {
    Component: dynamic(() => import("./project-card")),
    controls: c.card,
    usage: (v) => jsx("ProjectCard", ['title="Cove"', 'meta="Field service CRM"', 'image="/cove.jpg"', ...attrs(v, c.card)]),
  },
  "image-frame": {
    Component: dynamic(() => import("./image-frame")),
    controls: c.frame,
    usage: (v) => jsx("ImageFrame", ['src="/sphere.jpg"', 'alt="A sphere"', 'caption="Study in weight"', ...attrs(v, c.frame)]),
  },
  "text-reveal": {
    Component: dynamic(() => import("./text-reveal")),
    controls: c.reveal,
    usage: (v) => jsx("TextReveal", ['text="Small interactions, decided carefully."', ...attrs(v, c.reveal)]),
  },
  "split-section": {
    Component: dynamic(() => import("./split-section")),
    controls: c.split,
    usage: (v) => jsx("SplitSection", ['title="Built to be taken home."', "items={items}", ...attrs(v, c.split)]),
  },
  hero: {
    Component: dynamic(() => import("./hero")),
    controls: c.hero,
    usage: (v) =>
      jsx("Hero", ['lead="Interfaces that feel"', 'words={["considered.", "quiet."]}', "description={copy}", ...attrs(v, c.hero)]),
  },
  footer: {
    Component: dynamic(() => import("./footer")),
    controls: c.footer,
    usage: (v) =>
      jsx("Footer", [
        'brand="hadley.dev"',
        "columns={columns}",
        ...attrs(v, c.footer).map((a) => (a === "wordmark={false}" ? "" : a)).filter(Boolean),
        ...(v.wordmark ? ['wordmark="hadley"'] : []),
      ]),
  },
  "bento-grid": {
    Component: dynamic(() => import("./bento-grid")),
    controls: c.bento,
    usage: (v) =>
      jsx("BentoGrid", [
        "cells={cells}",
        ...attrs(v, c.bento).map((a) => (a.startsWith("dim=") ? `dim={${(v.dim as number) / 100}}` : a)),
      ]),
  },
  testimonials: {
    Component: dynamic(() => import("./testimonials")),
    controls: c.testimonials,
    usage: (v) => jsx("Testimonials", ["items={quotes}", ...attrs(v, c.testimonials)]),
  },
  "card-stack": {
    Component: dynamic(() => import("./card-stack")),
    controls: c.stack,
    usage: (v) => jsx("CardStack", ["cards={cards}", ...attrs(v, c.stack)]),
  },
  "text-scramble": {
    Component: dynamic(() => import("./text-scramble")),
    controls: c.scramble,
    usage: (v) => jsx("TextScramble", ['text="Signal acquired"', ...attrs(v, c.scramble)]),
  },
  "word-rotator": {
    Component: dynamic(() => import("./word-rotator")),
    controls: c.rotator,
    usage: (v) => jsx("WordRotator", ['before="Made for"', 'words={["designers", "engineers"]}', ...attrs(v, c.rotator)]),
  },
  "text-shimmer": {
    Component: dynamic(() => import("./text-shimmer")),
    controls: c.shimmer,
    usage: (v) =>
      jsx("TextShimmer", [
        ...attrs(v, c.shimmer).map((a) => (a.startsWith("spread=") ? `spread={${(v.spread as number) / 100}}` : a)),
      ]).replace(" />", ">Thinking it through</TextShimmer>"),
  },
  typewriter: {
    Component: dynamic(() => import("./typewriter")),
    controls: c.typewriter,
    usage: (v) => jsx("Typewriter", ["lines={lines}", ...attrs(v, c.typewriter)]),
  },
  "roll-link": {
    Component: dynamic(() => import("./roll-link")),
    controls: c.roll,
    usage: (v) =>
      jsx("RollLink", [
        'href="/work"',
        ...attrs(v, c.roll).map((a) => (a.startsWith("duration=") ? `duration={${(v.duration as number) / 1000}}` : a)),
      ]).replace(" />", ">Work</RollLink>"),
  },
  "proximity-weight": {
    Component: dynamic(() => import("./proximity-weight")),
    controls: c.proximity,
    usage: (v) => jsx("ProximityWeight", ['text="Lean closer"', ...attrs(v, c.proximity)]),
  },
  "marker-highlight": {
    Component: dynamic(() => import("./marker-highlight")),
    controls: c.marker,
    usage: (v) =>
      jsx("MarkerHighlight", [
        ...attrs(v, c.marker).map((a) => (a.startsWith("duration=") ? `duration={${(v.duration as number) / 1000}}` : a)),
      ]).replace(" />", ">haven't earned</MarkerHighlight>"),
  },
  "type-to-confirm": {
    Component: piece("TypeToConfirmDemo"),
    controls: c.typeConfirm,
    usage: (v) => jsx("TypeToConfirm", ['phrase="hadley/archive"', ...attrs(v, c.typeConfirm), "onConfirm={destroy}"]),
  },
  "swipe-to-confirm": {
    Component: piece("SwipeToConfirmDemo"),
    controls: c.swipe,
    usage: (v) =>
      jsx("SwipeToConfirm", [
        'label="Slide to send $1,240"',
        ...attrs(v, c.swipe).map((a) => (a.startsWith("threshold=") ? `threshold={${(v.threshold as number) / 100}}` : a)),
        "onConfirm={send}",
      ]),
  },
  "automate-prompt": {
    Component: piece("AutomatePromptDemo"),
    controls: c.automate,
    usage: (v) => jsx("AutomatePrompt", ['action="Archive newsletters older than 30 days"', ...attrs(v, c.automate), "onAutomate={enableRule}"]),
  },
  button: {
    Component: piece("ButtonDemo"),
    controls: c.button,
    usage: (v) => jsx("Button", ['icon="arrow"', ...attrs(v, c.button)]).replace(" />", ">Continue</Button>"),
  },
  "like-button": {
    Component: piece("LikeButtonDemo"),
    controls: c.like,
    usage: (v) => jsx("LikeButton", ["count={1283}", ...attrs(v, c.like)]),
  },
  "feedback-prompt": {
    Component: piece("FeedbackPromptDemo"),
    controls: c.feedback,
    usage: (v) => jsx("FeedbackPrompt", [...attrs(v, c.feedback), "onFeedback={record}"]),
  },
  "profile-card": {
    Component: piece("ProfileCardDemo"),
    controls: c.profile,
    usage: (v) => jsx("ProfileCard", ['name="Noah Hadley"', 'handle="noahhadley"', 'cover="/banner.jpg"', "followers={1284}", "following={312}", "followsYou", ...attrs(v, c.profile).map((p) => p.replace(/^view=/, "defaultView="))]),
  },
  "avatar-upload": {
    Component: piece("AvatarUploadDemo"),
    controls: c.upload,
    usage: (v) => jsx("AvatarUpload", ['name="Noah Hadley"', ...attrs(v, c.upload), "onUpload={upload}"]),
  },
  "typing-indicator": {
    Component: piece("TypingIndicatorDemo"),
    controls: c.typing,
    usage: (v) => jsx("TypingIndicator", ['names={["Maya"]}', "message={reply}", ...attrs(v, c.typing)]),
  },
  "toast-stack": {
    Component: piece("ToastStackDemo"),
    controls: c.toasts,
    usage: (v) => jsx("ToastStack", ["toasts={toasts}", "onDismiss={dismiss}", ...attrs(v, c.toasts)]),
  },
  "notification-bell": {
    Component: piece("NotificationBellDemo"),
    controls: c.bell,
    usage: (v) => jsx("NotificationBell", ["notices={notices}", "onOpen={markAllRead}", "onDismiss={dismiss}", ...attrs(v, c.bell)]),
  },
  tooltip: {
    Component: piece("TooltipDemo"),
    controls: c.tooltip,
    usage: (v) => jsx("Tooltip", ['content="Bold"', 'shortcut="⌘B"', ...attrs(v, c.tooltip)]).replace(" />", ">{button}</Tooltip>"),
  },
  "bar-chart": {
    Component: piece("BarChartDemo"),
    controls: c.bars,
    usage: (v) => jsx("BarChart", ['title="Installs"', "series={series}", ...attrs(v, c.bars)]),
  },
  "usage-meter": {
    Component: piece("UsageMeterDemo"),
    controls: c.usage,
    usage: (v) => jsx("UsageMeter", ['label="Storage"', "capacity={10}", "segments={segments}", ...attrs(v, c.usage).filter((a) => !a.startsWith("usage="))]),
  },
  "goal-ring": {
    Component: piece("GoalRingDemo"),
    controls: c.ring,
    usage: (v) => jsx("GoalRing", ["value={steps}", "goal={10000}", ...attrs(v, c.ring)]),
  },
  breadcrumbs: {
    Component: piece("BreadcrumbsDemo"),
    controls: c.crumbs,
    usage: (v) => jsx("Breadcrumbs", ["items={path}", ...attrs(v, c.crumbs), "onNavigate={go}"]),
  },
};
