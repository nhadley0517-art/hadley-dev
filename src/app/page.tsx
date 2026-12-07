import { readFile } from "node:fs/promises";
import path from "node:path";
import { Archive } from "@/components/archive";
import { components } from "@/lib/components";

export default async function Home() {
  // Source for the Code view, read once at build time.
  const sources = Object.fromEntries(
    await Promise.all(
      components.map(async (c) => [
        c.slug,
        await readFile(path.join(process.cwd(), "src/registry/hadley", `${c.slug}.tsx`), "utf8"),
      ]),
    ),
  );
  return <Archive sources={sources} />;
}
