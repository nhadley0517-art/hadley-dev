const fs = require("fs");
const src = fs.readFileSync("src/lib/components.ts", "utf8");
const items = [...src.matchAll(/slug: "([^"]+)",[\s\S]*?name: "([^"]+)",[\s\S]*?description: "([^"]+)"/g)].map(
  ([, slug, title, description]) => ({
    name: slug,
    type: "registry:ui",
    title,
    description,
    dependencies: ["motion"],
    files: [{ path: `src/registry/hadley/${slug}.tsx`, type: "registry:ui" }],
  }),
);
fs.writeFileSync(
  "registry.json",
  JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "hadley", homepage: "https://hadley.dev", items }, null, 2) + "\n",
);
console.log(items.length + " items");
