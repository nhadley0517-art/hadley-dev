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

const theme: Control = {
  type: "segment",
  key: "tone",
  label: "Theme",
  options: [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ],
  default: "light",
};
const stroke: Control = { type: "toggle", key: "stroke", label: "Stroke", default: false };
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
    // The theme isn't a prop: components follow the page's dark mode.
    .filter((c) => c.key !== "tone" && !skip.includes(c.key) && v[c.key] !== c.default)
    .flatMap((c) => {
      const val = v[c.key];
      if (c.type === "slider" && c.key === "radius" && val === c.max) return ["radius={999}"];
      if (typeof val === "boolean") return [val ? c.key : `${c.key}={false}`];
      if (typeof val === "number") return [`${c.key}={${val}}`];
      return [`${c.key}="${val}"`];
    });
}

/** One line when short, one prop per line when not. */
function jsx(name: string, props: string[], children?: string) {
  const open = props.length ? `<${name} ${props.join(" ")}` : `<${name}`;
  const line = children ? `${open}>${children}</${name}>` : `${open} />`;
  if (line.length <= 64) return line;
  const lines = props.map((p) => `  ${p}`).join("\n");
  return children ? `<${name}\n${lines}\n>\n  ${children}\n</${name}>` : `<${name}\n${lines}\n/>`;
}

/* ---------- Controls per component ---------- */

const c: Record<string, Control[]> = {
  segmented: [theme, bounce(15), corner(4, 20, 20)],
  limit: [
    theme,
    { type: "slider", key: "limit", label: "Limit", min: 40, max: 280, step: 10, default: 80 },
    { type: "slider", key: "grain", label: "Grain", min: 2, max: 5, default: 3, format: px },
    { type: "toggle", key: "cloud", label: "Cloud", default: true },
  ],
  search: [theme, stroke, { type: "slider", key: "grain", label: "Pixel", min: 0, max: 4, default: 2, format: (v) => (v ? `${v}px` : "Off") }],
  sidenav: [
    theme,
    { type: "slider", key: "grain", label: "Pixel", min: 0, max: 4, default: 2, format: (v) => (v ? `${v}px` : "Off") },
  ],
  hold: [
    theme,
    { type: "slider", key: "duration", label: "Hold", min: 600, max: 2400, step: 100, default: 1200, format: (v) => v + "ms" },
  ],
  progress: [
    theme,
    {
      type: "segment",
      key: "scenario",
      label: "Upload",
      options: [
        { value: "finish", label: "Finishes" },
        { value: "fail", label: "Fails" },
        { value: "unknown", label: "Unknown" },
      ],
      default: "finish",
    },
    { type: "slider", key: "glide", label: "Glide", min: 0, max: 800, step: 50, default: 400, format: (v) => (v ? v + "ms" : "Snap") },
  ],
  sessions: [
    theme,
    { type: "slider", key: "duration", label: "Hold", min: 600, max: 2400, step: 100, default: 1200, format: (v) => v + "ms" },
  ],
  toggle: [
    theme,
    { type: "slider", key: "speed", label: "Speed", min: 0, max: 400, step: 20, default: 180, format: (v) => (v ? v + "ms" : "Snap") },
  ],
  button: [
    theme,
    {
      type: "segment",
      key: "variant",
      label: "Variant",
      options: [
        { value: "soft", label: "Soft" },
        { value: "ink", label: "Ink" },
        { value: "quiet", label: "Quiet" },
      ],
      default: "soft",
    },
    { type: "segment", key: "size", label: "Size", options: [{ value: "sm", label: "Small" }, { value: "md", label: "Medium" }], default: "md" },
    { type: "slider", key: "weight", label: "Weight", min: 0, max: 2, step: 0.25, default: 1, format: (v) => (v ? v + "×" : "Off") },
  ],
  loading: [
    theme,
    { type: "segment", key: "variant", label: "Style", options: [{ value: "soft", label: "Soft" }, { value: "ink", label: "Ink" }], default: "soft" },
    { type: "segment", key: "outcome", label: "Work", options: [{ value: "succeeds", label: "Succeeds" }, { value: "fails", label: "Fails" }], default: "succeeds" },
    { type: "slider", key: "weight", label: "Weight", min: 0, max: 2, step: 0.25, default: 1, format: (v) => (v ? v + "×" : "Off") },
  ],
  copy: [theme, { type: "segment", key: "variant", label: "Variant", options: [{ value: "ink", label: "Ink" }, { value: "soft", label: "Soft" }, { value: "quiet", label: "Quiet" }], default: "quiet" }],
  email: [theme],
  expand: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 400, step: 20, default: 240, format: (v) => (v ? v + "ms" : "Snap") }],
  menu: [theme, { type: "segment", key: "variant", label: "Variant", options: [{ value: "paper", label: "Paper" }, { value: "ink", label: "Ink" }, { value: "soft", label: "Soft" }], default: "paper" }, { type: "segment", key: "align", label: "Align", options: [{ value: "start", label: "Start" }, { value: "end", label: "End" }], default: "start" }],
  modal: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 500, step: 20, default: 280, format: (v) => (v ? v + "ms" : "Snap") }],
  accordion: [theme, { type: "segment", key: "type", label: "Open", options: [{ value: "single", label: "One" }, { value: "multiple", label: "Several" }], default: "single" }, { type: "slider", key: "speed", label: "Speed", min: 0, max: 500, step: 20, default: 260, format: (v) => (v ? v + "ms" : "Snap") }],
  tree: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 500, step: 20, default: 240, format: (v) => (v ? v + "ms" : "Snap") }],
  steps: [
    theme,
    { type: "segment", key: "layout", label: "Layout", options: [{ value: "horizontal", label: "Across" }, { value: "vertical", label: "Down" }], default: "horizontal" },
    { type: "slider", key: "speed", label: "Speed", min: 0, max: 500, step: 20, default: 240, format: (v) => (v ? v + "ms" : "Snap") }],
  banner: [theme, { type: "toggle", key: "urgent", label: "Urgent", default: false }],
  split: [theme, { type: "segment", key: "variant", label: "Variant", options: [{ value: "soft", label: "Soft" }, { value: "ink", label: "Ink" }], default: "soft" }, { type: "segment", key: "size", label: "Size", options: [{ value: "sm", label: "Small" }, { value: "md", label: "Medium" }], default: "md" }],
  tooltip: [theme, { type: "slider", key: "delay", label: "Delay", min: 0, max: 1000, step: 50, default: 500, format: (v) => (v ? v + "ms" : "None") }],
  palette: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 400, step: 20, default: 200, format: (v) => (v ? v + "ms" : "Snap") }],
  sheet: [theme, { type: "slider", key: "peek", label: "Peek", min: 0, max: 320, step: 20, default: 180, format: (v) => (v ? px(v) : "Off") }],
  tabs: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 400, step: 20, default: 240, format: (v) => (v ? v + "ms" : "Snap") }],
  crumbs: [theme, { type: "slider", key: "room", label: "Room", min: 180, max: 460, step: 10, default: 280, format: px }],
  toast: [theme],
  count: [
    theme,
    { type: "segment", key: "kind", label: "Kind", options: [{ value: "signal", label: "Signal" }, { value: "quiet", label: "Quiet" }], default: "signal" },
    { type: "slider", key: "speed", label: "Speed", min: 0, max: 400, step: 20, default: 260, format: (v) => (v ? v + "ms" : "Snap") },
  ],
  selectable: [theme],
  swipe: [theme],
  skeleton: [theme],
  choice: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 400, step: 20, default: 240, format: (v) => (v ? v + "ms" : "Snap") }],
  metric: [theme, { type: "slider", key: "speed", label: "Speed", min: 0, max: 1600, step: 100, default: 900, format: (v) => (v ? v + "ms" : "Snap") }],
  upload: [theme],
  reorder: [theme, { type: "slider", key: "weight", label: "Weight", min: 0, max: 2, step: 0.25, default: 1, format: (v) => (v ? v + "×" : "Off") }],
  profile: [
    theme,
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
    { type: "toggle", key: "photo", label: "Photo banner", default: true },
    { type: "slider", key: "radius", label: "Corner", min: 8, max: 32, default: 24, format: px },
  ],
};


export const demos: Record<string, DemoDef> = {
  "segmented-control": {
    Component: dynamic(() => import("./segmented-control")),
    controls: c.segmented,
    usage: (v) => jsx("SegmentedControl", ["options={options}", ...attrs(v, c.segmented), "onValueChange={setView}"]),
  },
  "character-limit": {
    Component: dynamic(() => import("./character-limit")),
    controls: c.limit,
    usage: (v) => jsx("CharacterLimit", [...attrs(v, c.limit), "onAction={post}"]),
  },
  "search-bar": {
    Component: dynamic(() => import("./search-bar")),
    controls: c.search,
    usage: (v) => jsx("SearchBar", ["items={pages}", ...attrs(v, c.search), "onSelect={go}"]),
  },
  "side-nav": {
    Component: dynamic(() => import("./side-nav")),
    controls: c.sidenav,
    usage: (v) => jsx("SideNav", ["items={items}", ...attrs(v, c.sidenav), "onNavigate={go}"]),
  },
  "profile-card": {
    Component: dynamic(() => import("./profile-card")),
    controls: c.profile,
    usage: (v) => jsx("ProfileCard", ['name="Noah Hadley"', 'handle="noahhadley"', ...(v.photo ? ['cover="/banner.jpg"'] : []), "followers={1284}", "following={312}", "followsYou", "online", ...attrs(v, c.profile, ["photo"]).map((p) => p.replace(/^view=/, "defaultView="))]),
  },
  "hold-to-delete": {
    Component: dynamic(() => import("./hold-to-delete")),
    controls: c.hold,
    usage: (v) => jsx("HoldToDelete", ['label={file.name}', ...attrs(v, c.hold), "onDelete={remove}"]),
  },
  "progress-bar": {
    Component: dynamic(() => import("./progress-bar")),
    controls: c.progress,
    usage: (v) => jsx("ProgressBar", ["value={uploaded}", 'label="Uploading Brand film.mp4"', ...attrs(v, c.progress, ["scenario"])]),
  },
  "active-sessions": {
    Component: dynamic(() => import("./active-sessions")),
    controls: c.sessions,
    usage: (v) => jsx("ActiveSessions", ["sessions={sessions}", ...attrs(v, c.sessions), "onSignOut={revoke}"]),
  },
  toggle: {
    Component: dynamic(() => import("./toggle")),
    controls: c.toggle,
    usage: (v) => jsx("Toggle", ['aria-label="Email digests"', "checked={on}", ...attrs(v, c.toggle), "onCheckedChange={setOn}"]),
  },
  button: {
    Component: dynamic(() => import("./button")),
    controls: c.button,
    usage: (v) => jsx("Button", [...attrs(v, c.button), "onClick={save}"], v.variant === "quiet" ? "Cancel" : "New project"),
  },
  "loading-button": {
    Component: dynamic(() => import("./loading-button")),
    controls: c.loading,
    usage: (v) => jsx("LoadingButton", [...attrs(v, c.loading, ["outcome"]), "onClick={save}"], "Save changes"),
  },
  "copy-button": {
    Component: dynamic(() => import("./copy-button")),
    controls: c.copy,
    usage: (v) => jsx("CopyButton", ["value={command}", ...attrs(v, c.copy)]),
  },
  "email-field": {
    Component: dynamic(() => import("./email-field")),
    controls: c.email,
    usage: (v) => jsx("EmailField", ["value={email}", "onValueChange={setEmail}", ...attrs(v, c.email)]),
  },
  "expanding-search": {
    Component: dynamic(() => import("./expanding-search")),
    controls: c.expand,
    usage: (v) => jsx("ExpandingSearch", ["items={people}", "recent={recent}", 'placeholder="Find a person"', 'align="center"', ...attrs(v, c.expand), "onSelect={open}"]),
  },
  "dropdown-menu": {
    Component: dynamic(() => import("./dropdown-menu")),
    controls: c.menu,
    usage: (v) => jsx("DropdownMenu", ['label="Q3 report"', "items={items}", `variant="${v.variant}"`, ...attrs(v, c.menu, ["variant"])]),
  },
  modal: {
    Component: dynamic(() => import("./modal")),
    controls: c.modal,
    usage: (v) => jsx("Modal", ["trigger={<Button>Share</Button>}", 'title="Share “Q3 report”"', ...attrs(v, c.modal), "footer={(close) => <Button variant=\"ink\" onClick={close}>Done</Button>}"], "…"),
  },
  accordion: {
    Component: dynamic(() => import("./accordion")),
    controls: c.accordion,
    usage: (v) => jsx("Accordion", ["items={questions}", ...attrs(v, c.accordion)]),
  },
  "tree-view": {
    Component: dynamic(() => import("./tree-view")),
    controls: c.tree,
    usage: (v) => jsx("TreeView", ["data={files}", ...attrs(v, c.tree), "onSelect={open}"]),
  },
  "task-steps": {
    Component: dynamic(() => import("./task-steps")),
    controls: c.steps,
    usage: (v) => jsx("TaskSteps", ["steps={steps}", "current={step}", ...attrs(v, c.steps).map((a) => a.replace(/^layout=/, "orientation=")), "onStepClick={setStep}"]),
  },
  banner: {
    Component: dynamic(() => import("./banner")),
    controls: c.banner,
    usage: (v) => jsx("Banner", [...attrs(v, c.banner), 'action={{ label: "Renew card", onClick: renew }}', "onDismiss={remember}"], "Your card expires on December 31."),
  },
  "reorder-list": {
    Component: dynamic(() => import("./reorder-list")),
    controls: c.reorder,
    usage: (v) => jsx("ReorderList", ["items={tasks}", ...attrs(v, c.reorder), "onReorder={setTasks}"]),
  },
  "split-button": {
    Component: dynamic(() => import("./split-button")),
    controls: c.split,
    usage: (v) => jsx("SplitButton", ["options={testRuns}", ...attrs(v, c.split), "onClick={run}"]),
  },
  "tooltip": {
    Component: dynamic(() => import("./tooltip")),
    controls: c.tooltip,
    usage: (v) => jsx("Tooltip", ['label="Bold"', 'shortcut="⌘B"', ...attrs(v, c.tooltip)], "<button>…</button>"),
  },
  "command-palette": {
    Component: dynamic(() => import("./command-palette")),
    controls: c.palette,
    usage: (v) => jsx("CommandPalette", ["commands={commands}", ...attrs(v, c.palette)]),
  },
  "bottom-sheet": {
    Component: dynamic(() => import("./bottom-sheet")),
    controls: c.sheet,
    usage: (v) => jsx("BottomSheet", ["open={open}", "onOpenChange={setOpen}", "title=\"Little Owl Coffee\"", ...(v.peek ? [`peek={${v.peek}}`] : [])], "…"),
  },
  "tabs": {
    Component: dynamic(() => import("./tabs")),
    controls: c.tabs,
    usage: (v) => jsx("Tabs", ["tabs={tabs}", ...attrs(v, c.tabs), "onValueChange={setTab}"]),
  },
  "breadcrumbs": {
    Component: dynamic(() => import("./breadcrumbs")),
    controls: c.crumbs,
    usage: (v) => jsx("Breadcrumbs", ["items={trail}", ...attrs(v, c.crumbs, ["room"]), "onNavigate={goTo}"]),
  },
  "toast": {
    Component: dynamic(() => import("./toast")),
    controls: c.toast,
    usage: (v) => "const { toasts, toast, dismiss } = useToasts();\n\ntoast({ title: \"Archived “Hiring plan”\", action: { label: \"Undo\", done: \"“Hiring plan” is back\", onClick: undo } });\n\n" + jsx("Toaster", ["toasts={toasts}", "onDismiss={dismiss}", ...attrs(v, c.toast)]),
  },
  "count-badge": {
    Component: dynamic(() => import("./count-badge")),
    controls: c.count,
    usage: (v) => jsx("CountBadge", ["count={unread}", ...attrs(v, c.count)], "<IconButton … />"),
  },
  "selectable-list": {
    Component: dynamic(() => import("./selectable-list")),
    controls: c.selectable,
    usage: (v) => jsx("SelectableList", ["items={recordings}", "actions={actions}", ...attrs(v, c.selectable)]),
  },
  "swipe-row": {
    Component: dynamic(() => import("./swipe-row")),
    controls: c.swipe,
    usage: (v) => jsx("SwipeList", ["items={inbox}", ...attrs(v, c.swipe), "onArchive={archive}", "onUnreadChange={setUnread}"]),
  },
  "skeleton-list": {
    Component: dynamic(() => import("./skeleton-list")),
    controls: c.skeleton,
    usage: (v) => jsx("SkeletonList", ["items={signups}", ...attrs(v, c.skeleton)]),
  },
  "choice-cards": {
    Component: dynamic(() => import("./choice-cards")),
    controls: c.choice,
    usage: (v) => jsx("ChoiceCards", ['label="Plan"', "options={plans}", ...attrs(v, c.choice), "onValueChange={setPlan}"]),
  },
  "metric-card": {
    Component: dynamic(() => import("./metric-card")),
    controls: c.metric,
    usage: (v) => jsx("MetricCard", ['label="Revenue"', "data={weekly}", 'caption="Last 12 weeks"', ...attrs(v, c.metric)]),
  },
  "upload-dropzone": {
    Component: dynamic(() => import("./upload-dropzone")),
    controls: c.upload,
    usage: (v) => jsx("UploadDropzone", ["files={uploads}", "onFiles={upload}", ...attrs(v, c.upload), "onRemove={remove}", "onRetry={retry}"]),
  },
};
