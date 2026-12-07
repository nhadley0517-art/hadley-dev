"use client";

import { useEffect, useState } from "react";
import type { DemoProps } from "@/demos";
import { SearchBar } from "@/registry/hadley/search-bar";

const items = [
  "Agent Permission",
  "Hold to Confirm",
  "Copy Button",
  "Status Dot",
  "Undo Toast",
  "Toggle",
  "Segmented Control",
  "Loading Button",
  "Character Limit",
  "Number Ticker",
].map((label, i) => ({ label, hint: String(i + 1).padStart(3, "0") }));

/** What autoplay types; "" means backspace to empty. */
const script = ["c", "co", "con", "conf", "", "t", "to", "tog", "", "s", "st", "sta", ""];
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo({ values: v }: DemoProps) {
  const [query, setQuery] = useState("");
  const [hands, setHands] = useState(false);

  // Types, sifts, and backspaces on its own until someone clicks in.
  useEffect(() => {
    if (hands) return;
    let live = true;
    (async () => {
      await wait(900);
      while (live) {
        let prev = "";
        for (const next of script) {
          if (!live) return;
          if (next === "") {
            await wait(1000);
            for (let i = prev.length - 1; i >= 0 && live; i--) {
              setQuery(prev.slice(0, i));
              await wait(170);
            }
            await wait(1100);
          } else {
            setQuery(next);
            await wait(420);
          }
          prev = next;
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [hands]);

  return (
    <div className="flex h-[360px] items-start pt-2" onPointerDownCapture={() => setHands(true)}>
      <SearchBar
        items={items}
        value={query}
        onValueChange={setQuery}
        open={hands ? undefined : true}
        placeholder="Search the collection"
        grain={v.grain as number}
        tone={v.tone as "light" | "dark"}
        stroke={v.stroke as boolean}
      />
    </div>
  );
}
