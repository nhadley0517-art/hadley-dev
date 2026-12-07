"use client";

/*
  Demos for the pieces added in the "every room has four" pass.
  Each export is one demo; index.ts imports them by name.
*/

import { useEffect, useState } from "react";
import { radiusOf, type DemoProps } from "@/demos";
import { AutomatePrompt } from "@/registry/hadley/automate-prompt";
import { AvatarUpload } from "@/registry/hadley/avatar-upload";
import { BarChart } from "@/registry/hadley/bar-chart";
import { Breadcrumbs } from "@/registry/hadley/breadcrumbs";
import { Button } from "@/registry/hadley/button";
import { FeedbackPrompt } from "@/registry/hadley/feedback-prompt";
import { GoalRing } from "@/registry/hadley/goal-ring";
import { LikeButton } from "@/registry/hadley/like-button";
import { NotificationBell, type Notice } from "@/registry/hadley/notification-bell";
import { ProfileCard } from "@/registry/hadley/profile-card";
import { SwipeToConfirm } from "@/registry/hadley/swipe-to-confirm";
import { ToastStack, type Toast } from "@/registry/hadley/toast-stack";
import { Tooltip } from "@/registry/hadley/tooltip";
import { TypeToConfirm } from "@/registry/hadley/type-to-confirm";
import { TypingIndicator } from "@/registry/hadley/typing-indicator";
import { UsageMeter } from "@/registry/hadley/usage-meter";

type Tone = "light" | "dark";
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ---------- Judgment ---------- */

export function TypeToConfirmDemo({ values: v }: DemoProps) {
  return (
    <TypeToConfirm
      phrase="hadley/archive"
      onConfirm={() => wait(1200)}
      tone={v.tone as Tone}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}

export function SwipeToConfirmDemo({ values: v }: DemoProps) {
  return (
    <SwipeToConfirm
      threshold={(v.threshold as number) / 100}
      resetAfter={2000}
      tone={v.tone as Tone}
      stroke={v.stroke as boolean}
    />
  );
}

export function AutomatePromptDemo({ values: v }: DemoProps) {
  return (
    <AutomatePrompt
      key={String(v.threshold)}
      action="Archive newsletters older than 30 days"
      threshold={v.threshold as number}
      tone={v.tone as Tone}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}

/* ---------- Confirmations ---------- */

export function ButtonDemo({ values: v }: DemoProps) {
  const common = { magnetic: v.magnetic as number, depth: v.depth as number, radius: radiusOf(v, 20) };
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        <Button {...common} icon="arrow">
          Continue
        </Button>
        <Button {...common} variant="secondary" icon="plus">
          New piece
        </Button>
      </div>
      <div className="flex gap-2">
        <Button {...common} variant="ghost" icon="external">
          View source
        </Button>
        <Button {...common} variant="destructive">
          Delete
        </Button>
      </div>
    </div>
  );
}

export function LikeButtonDemo({ values: v }: DemoProps) {
  return <LikeButton count={1283} particles={v.particles as number} tone={v.tone as Tone} stroke={v.stroke as boolean} />;
}

export function FeedbackPromptDemo({ values: v }: DemoProps) {
  return <FeedbackPrompt tone={v.tone as Tone} stroke={v.stroke as boolean} />;
}

/* ---------- Presence ---------- */

export function ProfileCardDemo({ values: v }: DemoProps) {
  const [view, setView] = useState(v.view as "phone" | "desktop");
  const [hands, setHands] = useState(false);

  // The View control wins over autoplay.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView(v.view as "phone" | "desktop");
  }, [v.view]);

  // Stretches out to desktop and back on its own, until someone reaches in.
  useEffect(() => {
    if (hands) return;
    const id = setInterval(() => setView((x) => (x === "phone" ? "desktop" : "phone")), 3200);
    return () => clearInterval(id);
  }, [hands]);

  return (
    <div className="flex h-[500px] w-[780px] items-center" onPointerDownCapture={() => setHands(true)}>
      <ProfileCard
        name="Noah Hadley"
        handle="noahhadley"
        bio="Product designer. Small interactions, decided carefully."
        followers={1284}
        following={312}
        followsYou
        cover="/art/cover.jpg"
        own={v.own as boolean}
        view={view}
        onViewChange={setView}
        tone={v.tone as Tone}
        stroke={v.stroke as boolean}
        radius={v.radius as number}
      />
    </div>
  );
}

export function AvatarUploadDemo({ values: v }: DemoProps) {
  return (
    <AvatarUpload
      name="Noah Hadley"
      size={v.size as number}
      onUpload={async (_file, progress) => {
        // Simulated upload: uneven chunks, like a real network.
        for (let p = 0; p < 1; ) {
          await wait(120 + Math.random() * 180);
          p = Math.min(1, p + 0.08 + Math.random() * 0.16);
          progress(p);
        }
      }}
    />
  );
}

const chat = [
  { names: ["Maya"], message: "Pushed the new tab bar — the pill stretches now." },
  { names: ["Maya", "Jonah"], message: "Looks great on device. Ship it?" },
];

export function TypingIndicatorDemo({ values: v }: DemoProps) {
  const [step, setStep] = useState(0);
  const typing = step % 2 === 0;
  const turn = chat[Math.floor(step / 2) % chat.length];

  useEffect(() => {
    const id = setTimeout(() => setStep((s) => s + 1), typing ? 2200 : 2600);
    return () => clearTimeout(id);
  }, [step, typing]);

  return (
    <div className="flex h-[120px] w-[280px] items-end">
      <TypingIndicator key={Math.floor(step / 2)} names={turn.names} message={typing ? undefined : turn.message} tone={v.tone as Tone} />
    </div>
  );
}

/* ---------- Signals ---------- */

const notes = [
  { title: "Archived “Q3 planning”", description: "Moved to Archive" },
  { title: "Maya shared a file", description: "Q3-financials.xlsx" },
  { title: "Deploy finished", description: "hadley.dev · 42s" },
  { title: "3 new pieces", description: "Collection 02" },
  { title: "Backup complete", description: "Nothing to do" },
];

export function ToastStackDemo({ values: v }: DemoProps) {
  const [toasts, setToasts] = useState<Toast[]>(() => notes.slice(0, 3).map((n, i) => ({ ...n, id: i })));
  const [next, setNext] = useState(3);

  // Keep the stack alive on a plinth: when it runs low, something new arrives.
  useEffect(() => {
    if (toasts.length >= 2) return;
    const id = setTimeout(() => {
      setToasts((all) => [...all, { ...notes[next % notes.length], id: next }]);
      setNext((n) => n + 1);
    }, 900);
    return () => clearTimeout(id);
  }, [toasts.length, next]);

  return (
    <div className="flex h-[330px] w-[340px] flex-col items-center justify-end gap-6">
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((all) => all.filter((t) => t.id !== id))}
        duration={v.duration as number}
        tone={v.tone as Tone}
        stroke={v.stroke as boolean}
      />
      <Button
        variant="secondary"
        icon="plus"
        size="sm"
        onClick={() => {
          setToasts((all) => [...all, { ...notes[next % notes.length], id: next }]);
          setNext((n) => n + 1);
        }}
      >
        Notify
      </Button>
    </div>
  );
}

const incoming: Omit<Notice, "id">[] = [
  { who: "Maya Chen", what: "Commented on Tab Bar", when: "now" },
  { who: "Jonah Park", what: "Approved your change", when: "now" },
  { who: "Ari Stone", what: "Mentioned you in Bento", when: "now" },
  { who: "Theo Lane", what: "Starred hadley/registry", when: "now" },
];

export function NotificationBellDemo({ values: v }: DemoProps) {
  const [notices, setNotices] = useState<Notice[]>([
    { id: "a", who: "Lena Ortiz", what: "Joined the workspace", when: "2h", read: true },
  ]);
  const [i, setI] = useState(0);
  const unread = notices.filter((n) => !n.read).length;

  // Something new every few seconds, so you can watch it ring and drop. It waits once a few are piled up.
  useEffect(() => {
    if (unread >= 4 || notices.length >= 6) return;
    const id = setTimeout(() => {
      setNotices((n) => [...n, { ...incoming[i % incoming.length], id: `n${i}` }]);
      setI(i + 1);
    }, i ? 3200 : 1400);
    return () => clearTimeout(id);
  }, [i, unread, notices.length]);

  return (
    <div className="flex h-[380px] w-[340px] items-start justify-center pt-4">
      <NotificationBell
        notices={notices}
        onOpen={() => setNotices((n) => n.map((x) => ({ ...x, read: true })))}
        onDismiss={(id) => setNotices((n) => n.filter((x) => x.id !== id))}
        onClear={() => setNotices([])}
        swing={v.swing as number}
        variant={v.variant as "sediment" | "receipt" | "classic"}
        tone={v.tone as Tone}
        stroke={v.stroke as boolean}
      />
    </div>
  );
}

const tools = [
  { label: "Bold", key: "⌘B", d: "M5 3h4a2.5 2.5 0 0 1 0 5H5zM5 8h4.5a2.5 2.5 0 0 1 0 5H5z" },
  { label: "Italic", key: "⌘I", d: "M10 3H7M9 13H6M9.5 3 6.5 13" },
  { label: "Link", key: "⌘K", d: "M6.5 9.5a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.5.5M9.5 6.5a2.5 2.5 0 0 0-3.5 0l-2 2a2.5 2.5 0 0 0 3.5 3.5l.5-.5" },
  { label: "Comment", key: "⌘⇧M", d: "M3 3.5h10v7H7l-3 2.5v-2.5H3z" },
  { label: "Share", key: "", d: "M8 2.5v8M5 5.5 8 2.5l3 3M3.5 9v3.5h9V9" },
];

export function TooltipDemo({ values: v }: DemoProps) {
  return (
    <div className="flex gap-1 rounded-full bg-white p-1.5">
      {tools.map((tool) => (
        <Tooltip key={tool.label} content={tool.label} shortcut={tool.key || undefined} delay={v.delay as number} side={v.side as "top" | "bottom"}>
          <button
            type="button"
            aria-label={tool.label}
            className="grid size-10 place-items-center rounded-full text-ink-2 transition-colors hover:bg-fill hover:text-ink focus-visible:shadow-focus"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={tool.d} />
            </svg>
          </button>
        </Tooltip>
      ))}
    </div>
  );
}

/* ---------- Data ---------- */

const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const yearly = [420, 510, 480, 620, 700, 660, 810, 760, 890, 940, 1020, 1180];
const series = {
  Year: yearly.map((value, i) => ({ label: months[i], value })),
  Quarter: [310, 290, 340, 360, 330, 390, 410, 380, 430, 450, 420, 470].map((value, i) => ({ label: String(i + 1), value })),
};

export function BarChartDemo({ values: v }: DemoProps) {
  return <BarChart title="Installs" series={series} tone={v.tone as Tone} stroke={v.stroke as boolean} radius={v.radius as number} />;
}

export function UsageMeterDemo({ values: v }: DemoProps) {
  const k = (v.usage as number) / 100;
  return (
    <UsageMeter
      label="Storage"
      capacity={10}
      segments={[
        { label: "Video", value: 5.6 * k },
        { label: "Images", value: 2.6 * k },
        { label: "Docs", value: 1.4 * k },
      ]}
      tone={v.tone as Tone}
      stroke={v.stroke as boolean}
      radius={v.radius as number}
    />
  );
}

export function GoalRingDemo({ values: v }: DemoProps) {
  const [steps, setSteps] = useState(6420);
  return (
    <div className="flex flex-col items-center gap-5">
      <GoalRing value={steps} goal={10000} thickness={v.thickness as number} />
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => setSteps((s) => Math.max(0, s - 1250))}>
          −1,250
        </Button>
        <Button size="sm" icon="plus" onClick={() => setSteps((s) => s + 1250)}>
          1,250
        </Button>
      </div>
    </div>
  );
}

/* ---------- Navigation ---------- */

const path = [
  { label: "hadley", href: "/" },
  { label: "Collection", href: "/collection" },
  { label: "Rooms", href: "/rooms" },
  { label: "Judgment", href: "/rooms/judgment" },
  { label: "Hold to Confirm", href: "/rooms/judgment/hold" },
];

export function BreadcrumbsDemo({ values: v }: DemoProps) {
  const [depth, setDepth] = useState(path.length);
  const items = path.slice(0, depth);
  return (
    <div className="flex flex-col items-center gap-4">
      <Breadcrumbs key={depth} items={items} max={v.max as number} onNavigate={(i) => setDepth(i + 1)} tone={v.tone as Tone} stroke={v.stroke as boolean} />
      {depth < path.length && (
        <button type="button" onClick={() => setDepth(path.length)} className="text-[12px] text-ink-3 transition-colors hover:text-ink">
          Go deeper
        </button>
      )}
    </div>
  );
}
