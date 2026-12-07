import { defaultsOf, type Control, type Values } from "@/demos";

/** Read control values from a query string, falling back to defaults. */
export function valuesFromSearch(controls: Control[], search: string): Values {
  const q = new URLSearchParams(search);
  const v = defaultsOf(controls);
  for (const c of controls) {
    const raw = q.get(c.key);
    if (raw == null) continue;
    if (c.type === "toggle") v[c.key] = raw === "1";
    else if (c.type === "slider") {
      const n = Number(raw);
      if (Number.isFinite(n)) v[c.key] = Math.min(c.max, Math.max(c.min, n));
    } else if (c.options.some((o) => o.value === raw)) v[c.key] = raw;
  }
  return v;
}

/** Query string for a piece: its slug plus any values that differ from defaults. */
export function searchFor(slug: string, controls: Control[], v: Values) {
  const q = new URLSearchParams({ c: slug });
  for (const c of controls) {
    if (v[c.key] === c.default) continue;
    q.set(c.key, typeof v[c.key] === "boolean" ? (v[c.key] ? "1" : "0") : String(v[c.key]));
  }
  return `?${q.toString()}`;
}
