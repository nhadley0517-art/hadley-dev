"use client";

import { useEffect, useState } from "react";
import { defaultsOf, demos } from "@/demos";
import { valuesFromSearch } from "@/lib/params";
import { stayPut } from "./fit";
import { Present } from "./present";

/** The recording page: demo mode at a URL. Tweaks come from the query string, e.g. ?tone=dark. */
export function StageView({ slug }: { slug: string }) {
  const def = demos[slug];
  const [values, setValues] = useState(() => defaultsOf(def.controls));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(valuesFromSearch(def.controls, window.location.search));
  }, [def]);

  return (
    <div onClickCapture={stayPut}>
      <Present slug={slug} values={values} />
    </div>
  );
}
