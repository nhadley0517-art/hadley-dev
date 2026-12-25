"use client";

import { defaultsOf, demos } from "@/demos";

/** Light and dark, on the tile and on the plain page. */
export function Surfaces({ slug }: { slug: string }) {
  const def = demos[slug];
  const Demo = def.Component;
  const base = defaultsOf(def.controls);
  const tones = "tone" in base ? ["light", "dark"] : [null];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tones.flatMap((tone) =>
        (tone === "dark" ? ["dark bg-[#0b0e10] text-white", "dark bg-black text-white"] : ["bg-tile", "bg-canvas shadow-[inset_0_0_0_1px_var(--hairline)]"]).map((bg) => (
          <div key={`${tone}-${bg}`} className={`flex min-h-56 items-center justify-center rounded-[20px] p-8 ${bg}`}>
            <Demo values={tone ? { ...base, tone } : base} />
          </div>
        )),
      )}
    </div>
  );
}
