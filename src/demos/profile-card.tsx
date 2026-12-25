"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { ProfileCard, type ProfileView } from "@/registry/hadley/profile-card";
import { tap, useAutoplay, wait } from "./_press";

export default function Demo({ values: v }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(v.view as ProfileView);
  const [note, setNote] = useState("");
  // On your own profile, the change buttons really pick a picture.
  const [pictures, setPictures] = useState<{ cover?: string; avatar?: string }>({});
  const picker = useRef<HTMLInputElement>(null);
  const picking = useRef<"cover" | "avatar">("cover");

  // Any click on the View control applies, even the option it's already on: a drag may have moved the card since.
  const was = useRef(v);
  useEffect(() => {
    const others = Object.keys(v).some((k) => k !== "view" && v[k] !== was.current[k]);
    if (!others) setView(v.view as ProfileView);
    was.current = v;
  }, [v]);

  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(""), 2400);
    return () => clearTimeout(id);
  }, [note]);

  function pick(what: "cover" | "avatar") {
    picking.current = what;
    picker.current?.click();
  }

  // Stretches out, follows, and folds back up.
  useAutoplay(async (alive) => {
    const follow = () => tap(root.current?.querySelector("[aria-pressed]"));
    for (const act of [() => setView("desktop"), follow, () => setView("phone"), follow]) {
      await wait(1800);
      if (!alive()) return;
      await act();
    }
  });

  return (
    <div ref={root} className="relative flex h-[480px] w-[780px] items-center justify-center">
      <ProfileCard
        name="Noah Hadley"
        handle="noahhadley"
        bio="Product designer. Small interactions, decided carefully."
        followers={1284}
        following={312}
        followsYou
        online
        cover={pictures.cover ?? (v.photo ? "/art/cover.jpg" : undefined)}
        avatar={pictures.avatar}
        own={v.own as boolean}
        onChangeCover={() => pick("cover")}
        onChangeAvatar={() => pick("avatar")}
        onMessage={() => setNote("This is where a new message to @noahhadley would open.")}
        view={view}
        onViewChange={setView}
        radius={v.radius as number}
      />
      <input
        ref={picker}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setPictures({ ...pictures, [picking.current]: URL.createObjectURL(file) });
          e.target.value = "";
        }}
      />
      <p role="status" className={`pointer-events-none absolute inset-x-0 bottom-0 text-center text-[12.5px] transition-opacity duration-200 ${note ? "opacity-60" : "opacity-0"}`}>
        {note}
      </p>
    </div>
  );
}
