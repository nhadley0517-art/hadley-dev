# Component Library Project — Context

## The idea
A personal micro-interaction component library, modeled on interior.dev's format: small, individually shareable, animated React components organized into categories. Goal is content + product in one: post one component at a time on X ("easy to spam, like little interactions"), and have something real developers/designers can actually install and use.

## Why this project
- No backend, no AI inference cost, nothing to maintain long-term — just components, install and forget
- Plays directly to Noah's strongest demonstrated skill: motion, restraint, interaction detail (Linear status-dot admiration, Cove's loading/empty/error states, the Persona challenge's state design all point here)
- Real developer utility — people can install individual components, giving genuine usage, not just likes
- Direct resume/portfolio value for design engineer roles (Ando, Gooseworks, Checkmate, Lemma, Vercel-type companies all care about exactly this combination)

## Reference / inspiration
- **interior.dev** — format reference. Free/open-source React micro-interaction library, ~54 animated components (Loading Button, Hold to Confirm, Segmented Control, Like Burst, etc), distributed via shadcn CLI under a "One file. Yours" philosophy. Each component is individually shareable via short animated demo + one-sentence description. Category structure: Action Feedback, Input, Async, Notification, etc.
- **natural.com** — visual style reference. Pure black/white/gray, no gradients, no soft drop shadows, thin 1px borders, small pill-shaped buttons, generous whitespace, one tiny accent shape as the only decoration, quiet non-bouncy motion.
- **recent.design** — confirms the format, not the style. A curated feed of isolated micro-interaction moments/screenshots from real products — validates the "one small interaction clip per post" approach.

## Explicit direction from Noah
- Wants it visually and structurally **unique to him**, not a reskin of interior.dev. Components will necessarily overlap (can't reinvent a button), but naming, visual system, and the standout category should feel like his own point of view.
- Style should draw on his own portfolio's minimalist aesthetic plus natural.com and recent.design.
- Wants a mix of: (1) simple/overlooked interactions most designers get wrong or ignore (copy button, loading button, focus states), executed really well, and (2) unique/signature components that only he would build.

## Proposed visual system (draft, not finalized)
- Grayscale only (black/white/gray), no color except possibly one single muted accent chosen once and reused everywhere — open question: full grayscale like Natural, or one accent color
- No soft shadows/glassmorphism — flat surfaces, thin 1px borders
- Motion: quiet ease curves by default, spring/bounce reserved only for literally physical interactions (hold, drag)
- Generous whitespace around every demo
- Typography carries hierarchy, not color or weight tricks

## Proposed category structure (draft, renamed from interior.dev's naming)
- **Confirmations** (was "Action Feedback") — copy button, submit success state, destructive confirm-in-place, loading button
- **Precision** (was "Input") — segmented control, toggle switch, focus/error states, character counter near limit
- **Presence** (was "Async/Status") — skeleton-to-content swap, status dot transition, retry state after failed request, optimistic update with silent rollback
- **Signals** (was "Notification") — undo toast, inline validation toast, badge count animation
- **Judgment** (signature category, no interior.dev equivalent) — agent confirmation component (low-stakes quiet ambient indicator + pause option vs. high-stakes explicit stop with plain-language detail, pulled from the Persona design challenge thinking), hold to confirm (friction scaled to destructiveness), "automate this?" prompt after repeated manual approvals, empty state that offers a next action instead of a dead end

"Judgment" is the category most worth leading with on X since it's Noah's actual design POV (AI-permission-moment design) and nothing like it exists in other component libraries.

## Open questions to lock before building
1. **Library name** — short, quiet, one word ideally
2. **Accent color** — pure grayscale, or one muted accent used everywhere
3. **Stack** — React + Tailwind + Framer Motion (matches interior.dev's approach) vs. React Native (fresher off No. 2)
4. **Distribution model** — shadcn-style CLI (`npx <name> add copy-button`) vs. a simple docs site with copy-paste code blocks (CLI is more impressive but is its own build project on top of the components)
5. **Starting set** — which 5 components to build first

## Decisions (locked 2026-09-25)
1. **Name** — working name **hadley.dev**; official name TBD.
2. **Color** — light mode only. Grayscale + one semantic accent, `--signal` (#e4572e, from the Loop palette on noahhadley.com). It means exactly one thing: "this needs you" (high-stakes approvals, destructive holds, blocked status). Never decorative.
3. **Stack** — Next.js (App Router) + Tailwind v4 + Motion (`motion/react`).
4. **Distribution** — shadcn registry served by the docs site: `npx shadcn@latest add https://hadley.dev/r/<slug>.json`. `registry.json` → `shadcn build` → `public/r/`. No custom CLI.
5. **Starting set** — Agent Permission, Hold to Confirm (Judgment); Copy Button (Confirmations); Status Dot (Presence); Undo Toast (Signals).

## Roadmap (order of operations)
1. Aesthetic: style tokens in `src/app/globals.css`, iterated on `/lab`
2. Finish the first 5 components in that style
3. Build the rest
4. Build the showcase site with great UX

## Direction (2026-09-29)
- **The site is an archive.** White wall, gray plinths, white objects. Each piece has a museum placard (name, catalogue no., one line, room). Gallery and Index views (the Index is a catalogue list with a live preview), filterable by room.
- **Detail view (bencho.dev-style).** Clicking a piece opens a stage + panel: Preview/Code, replay, prev/next. The panel controls (Fill, Stroke, Corner, Bounce…) are the component's real props. State lives in the URL (`?c=slug&tone=dark`), so Share copies the tuned piece.
- **Each component does one thing.** No scenario chips, no in-component dividers. Stroke is opt-in, never the default.
- Components take `tone` ("light" | "dark") and `stroke` where they make sense, plus motion props (`bounce` 0–100 → spring bounce).

## Where things live
- Components: `src/registry/hadley/*.tsx` (self-contained, only `motion`; colors are literal Tailwind classes)
- Demos + controls: `src/demos/*.tsx`; control schema and usage snippets in `src/demos/index.ts`
- Catalogue (numbers, rooms, placards): `src/lib/components.ts`
- Site: `src/components/archive.tsx` (home), `detail.tsx` (modal), `controls.tsx` (panel controls), `fit.tsx` (scales pieces to plinths)
- `/stage/[slug]?tone=dark` — chrome-free for recording, R replays. `/lab` tokens, `/lab/check` standard checklist.

## Adding a piece
1. `src/registry/hadley/<slug>.tsx` 2. `src/demos/<slug>.tsx` + entry (controls, usage) in `src/demos/index.ts` 3. catalogue entry (room, description, technical `notes`) in `src/lib/components.ts` 4. `npm run build` (regenerates `registry.json` via `scripts/registry.cjs`)

Rooms (10): Judgment, Confirmations, Precision, Presence, Signals, Navigation, Surfaces, Data, Sections, Type. Demo artwork lives in `public/art/*.svg` (hand-drawn grayscale SVGs).
