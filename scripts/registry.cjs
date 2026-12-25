/* eslint-disable @typescript-eslint/no-require-imports */
// Writes registry.json from the catalogue. `shadcn build` turns that into public/r/<slug>.json.
const fs = require("fs");

const HOME = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hadley-dev.vercel.app";
const DIR = "src/registry/hadley";
const catalogue = fs.readFileSync("src/lib/components.ts", "utf8");
const entries = [...catalogue.matchAll(/slug: "([^"]+)",[\s\S]*?name: "([^"]+)",[\s\S]*?description: "([^"]+)"/g)].map(([, slug, name, description]) => ({ slug, name, description }));
const published = new Set(entries.map((e) => `${e.slug}.tsx`));

const read = (file) => fs.readFileSync(`${DIR}/${file}`, "utf8");
const siblings = (file) =>
  [...read(file).matchAll(/from "\.\/([\w-]+)"/g)].map(([, name]) => (fs.existsSync(`${DIR}/${name}.tsx`) ? `${name}.tsx` : `${name}.ts`));

/** A component's own files, and the other published components it's built on. */
function collect(slug) {
  const files = [`${slug}.tsx`];
  const needs = new Set();
  for (const file of files) {
    for (const next of siblings(file)) {
      if (published.has(next)) needs.add(next.replace(/\.tsx$/, ""));
      else if (!files.includes(next)) files.push(next);
    }
  }
  return { files, needs: [...needs] };
}

const items = entries.map(({ slug, name, description }) => {
  const { files, needs } = collect(slug);
  return {
    name: slug,
    type: "registry:component",
    title: name,
    description,
    dependencies: files.some((f) => read(f).includes('from "motion/react"')) ? ["motion"] : [],
    registryDependencies: needs.map((n) => `${HOME}/r/${n}.json`),
    // A folder of its own, so nothing lands on top of a project's own components/ui/button.tsx,
    // and files that import each other stay side by side.
    files: files.map((f) => ({ path: `${DIR}/${f}`, type: "registry:component", target: `components/hadley/${f}` })),
  };
});

fs.writeFileSync("registry.json", JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "hadley", homepage: HOME, items }, null, 2) + "\n");
console.log(`${items.length} items`);
