"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { CharacterLimit } from "@/registry/hadley/character-limit";

const FITS =
  "Small things done with care add up to something people can feel in their hands every single day.";
const OVER =
  "Every detail is a decision. Spend your attention where it matters most, then ship it and watch what people actually do with it, and keep going.";

/** The longest run of whole words that stays under the limit, with room to spare. */
function fitting(limit: number) {
  let out = "";
  for (const word of FITS.split(" ")) {
    const next = out ? `${out} ${word}` : word;
    if (next.length > limit - 6) break;
    out = next;
  }
  return out || FITS.slice(0, Math.max(4, limit - 6));
}

/** Enough whole words to land clearly past the limit, so the orange shows. */
function overflowing(limit: number) {
  let out = "";
  const words = (OVER + " " + OVER).split(" ");
  for (const word of words) {
    out = out ? `${out} ${word}` : word;
    if (out.length >= limit + 10) break;
  }
  return out;
}

/** Where to backspace to: the last word boundary safely under the limit. */
function backTo(text: string, limit: number) {
  const cut = text.lastIndexOf(" ", limit - 2);
  return cut > 0 ? cut : Math.max(0, limit - 4);
}

/**
 * On a plinth it writes by itself: a line that fits and gets posted, then one that
 * runs past the limit (orange sand), backs up to a word boundary, and posts.
 * Click in and it's yours.
 */
export default function Demo({ values: v }: DemoProps) {
  const limit = v.limit as number;
  const [text, setText] = useState("");
  const [auto, setAuto] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auto) return;
    let live = true;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const type = async (line: string) => {
      for (let i = 1; i <= line.length && live; i++) {
        setText(line.slice(0, i));
        const prev = line[i - 1];
        // Uneven, human rhythm: short bursts, a beat after punctuation, the odd pause.
        await sleep(40 + Math.random() * 80 + (/[.,]/.test(prev) ? 260 : 0) + (Math.random() < 0.07 ? 280 : 0));
      }
    };
    const backspace = async (line: string, to: number) => {
      for (let n = line.length - 1; n >= to && live; n--) {
        setText(line.slice(0, n));
        await sleep(55);
      }
    };
    const post = () => wrap.current?.querySelector<HTMLButtonElement>("[data-post]")?.click();

    (async () => {
      await sleep(600);
      while (live) {
        await type(fitting(limit));
        await sleep(1000);
        if (!live) break;
        post();
        await sleep(2300);

        const long = overflowing(limit);
        await type(long);
        await sleep(1400);
        await backspace(long, backTo(long, limit));
        await sleep(800);
        if (!live) break;
        post();
        await sleep(2400);
      }
    })();
    return () => {
      live = false;
    };
  }, [auto, limit]);

  return (
    <div ref={wrap}>
      <CharacterLimit
        value={text}
        onValueChange={setText}
        onFocus={() => {
          if (!auto) return;
          setAuto(false);
          setText("");
        }}
        onAction={() => setText("")}
        limit={limit}
        grain={v.grain as number}
        cloud={v.cloud as boolean}
        tone={v.tone as "light" | "dark"}
      />
    </div>
  );
}
