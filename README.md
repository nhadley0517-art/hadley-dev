# Hadley components

Animated React components for Tailwind v4. Each one is copied into your project through the shadcn CLI, so the code is yours.

**[Browse them](https://hadley-dev.vercel.app)**

## Install

You need a React project with Tailwind v4 (a new Next.js app works as is).

```bash
npx shadcn@latest init   # once per project; skip if you have a components.json
npx shadcn@latest add https://hadley-dev.vercel.app/r/copy-button.json
```

```tsx
import { CopyButton } from "@/components/hadley/copy-button";

<CopyButton value="npm install motion" />;
```

Files go in `components/hadley/`, so nothing replaces your own `components/ui`. Dark mode follows your project's `dark:` setting.

## Develop

```bash
npm run dev             # site on :3000
npm run registry:build  # regenerate public/r/*.json
npm run build           # registry + site
```

See `PROJECT_CONTEXT.md` for the design rules and how to add a component.
