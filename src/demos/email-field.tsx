"use client";

import { useRef } from "react";
import { EmailField } from "@/registry/hadley/email-field";
import { focus, tap, typeInto, useAutoplay, wait } from "./_press";

/** A typo and its fix, then an address missing its ending. */
export default function Demo() {
  const root = useRef<HTMLDivElement>(null);

  useAutoplay(async (alive) => {
    const input = root.current?.querySelector("input");
    const type = async (from: string, more: string) => {
      for (let i = 1; i <= more.length && alive(); i++) {
        typeInto(input, from + more.slice(0, i));
        await wait(55 + Math.random() * 60);
      }
    };
    await wait(900);
    await type("", "noah@gmial.com");
    await wait(400);
    if (!alive()) return;
    focus(input, false);
    await wait(1500);
    if (!alive()) return;
    await tap(root.current?.querySelector("button"));
    await wait(1800);
    if (!alive()) return;
    typeInto(input, "");
    await wait(500);
    await type("", "hello@hadley");
    await wait(300);
    if (!alive()) return;
    focus(input, false);
    await wait(1500);
    await type("hello@hadley", ".dev");
    await wait(2200);
    if (alive()) typeInto(input, "");
  });

  return (
    <div ref={root}>
      <EmailField />
    </div>
  );
}
