"use client";

import { useRef, useState } from "react";
import type { DemoProps } from "@/demos";
import { CharacterLimit } from "@/registry/hadley/character-limit";
import { tap, useAutoplay, wait } from "./_press";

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

/** Writes a line that fits and posts it, then one that runs past the limit, backs up to a word and posts. */
export default function Demo({ values: v }: DemoProps) {
  const limit = v.limit as number;
  const [text, setText] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useAutoplay(
    async (alive) => {
      const type = async (line: string) => {
        for (let i = 1; i <= line.length && alive(); i++) {
          setText(line.slice(0, i));
          // Uneven, like hands: short bursts, a beat after punctuation, the odd pause.
          await wait(40 + Math.random() * 80 + (/[.,]/.test(line[i - 1]) ? 260 : 0) + (Math.random() < 0.07 ? 280 : 0));
        }
      };
      const post = async () => {
        if (alive()) await tap(root.current?.querySelector("button"));
        await wait(2300);
      };

      await wait(600);
      await type(fitting(limit));
      await wait(1000);
      await post();

      const long = overflowing(limit);
      await type(long);
      await wait(1400);
      for (let n = long.length - 1; n >= backTo(long, limit) && alive(); n--) {
        setText(long.slice(0, n));
        await wait(55);
      }
      await wait(800);
      await post();
    },
    [limit],
  );

  return (
    // Tall enough for the card once a long post has wrapped, so it only ever grows downward.
    <div ref={root} className="h-[256px] w-[460px] pt-3">
      <CharacterLimit value={text} onValueChange={setText} limit={limit} grain={v.grain as number} cloud={v.cloud as boolean} />
    </div>
  );
}
