import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Archive } from "@/components/archive";
import { components, getEntry, type SourceFile } from "@/lib/components";

const DIR = path.join(process.cwd(), "src/registry/hadley");

/** A component's code and the helper files that install with it. Other published components have their own page. */
async function filesOf(slug: string): Promise<SourceFile[]> {
  const names = [`${slug}.tsx`];
  const files: SourceFile[] = [];
  for (const name of names) {
    const code = await readFile(path.join(DIR, name), "utf8");
    files.push({ name, code });
    for (const [, next] of code.matchAll(/from "\.\/([\w-]+)"/g)) {
      const file = existsSync(path.join(DIR, `${next}.tsx`)) ? `${next}.tsx` : `${next}.ts`;
      if (!getEntry(next) && !names.includes(file)) names.push(file);
    }
  }
  return files;
}

export default async function Home() {
  // Read once, at build time, for the Code view.
  const sources = Object.fromEntries(await Promise.all(components.map(async (c) => [c.slug, await filesOf(c.slug)])));
  return <Archive sources={sources} />;
}
