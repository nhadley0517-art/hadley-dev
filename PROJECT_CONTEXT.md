# Component Library Project — Context

**`COMPONENT_PLAN.md` is the plan.** It sets the style ("objects, not effects"), the motion rules, the checklist every component must pass, the three levels (signature, small, blocks), and what to build next. Where anything here disagrees with it, the plan wins. This file only keeps the practical facts the plan doesn't cover.

## What it is
A personal component library, working name **hadley.dev**. Small, individually installable React components, each one a real product part with one clear idea. Content and product in one: each piece can be posted on its own, and people can actually install it.

## Locked decisions (still true)
- **Color:** light mode first. Warm grayscale plus one accent, `--signal` (#e4572e, from the Loop palette on noahhadley.com). It means exactly one thing: "this needs you." Never decorative.
- **Stack:** Next.js (App Router) + Tailwind v4 + Motion (`motion/react`).
- **Distribution:** a shadcn registry served by the docs site: `npx shadcn@latest add https://hadley-dev.vercel.app/r/<slug>.json`. `registry.json` → `shadcn build` → `public/r/`. No custom CLI.

## History
- 2026-12-07: started fresh on the `fresh-start` branch. Kept the five keepers (Character Limit, Search Bar, Profile Card, Side Nav, Segmented Control), synced from the newer copies in the portfolio. The full 50-piece library before the cut is the commit `f32aae4` on `master`.
- Dither stays where it already lives (Search Bar results, Side Nav labels, the Profile Card's pixel bear and landscape). New components don't use it as their main effect.

## How demos behave (2026-12-23)
- Gallery and index previews play themselves and can't be touched. `src/components/preview.tsx` makes them inert and gives each its own React root, so a scripted press never reaches another component's "click outside".
- An opened piece, demo mode and `/stage` never autoplay. `useAutoplay` in `src/demos/_press.ts` only runs in the gallery.
- Components have no `tone` prop. They use Tailwind `dark:`, and the site's Theme control turns only the stage dark, poured in from the switch. The panel and the site stay light.

## On a phone
- The opened view scrolls as one page (stage, then panel). Nothing on the stage may trap a finger: only grips and handles get `touch-none`, everything else `touch-pan-y` or nothing.
- Pieces get narrower, never smaller (`phone` in `src/components/fit.tsx`), so touch targets stay real size.
- Text inputs are 16px on touch (`pointer-coarse:text-[16px]`), or iPhones zoom in on focus. Keyboard hints are `pointer-coarse:hidden`.

## The look (2026-12-23, back to the original's)
- **One object per piece.** The demo is the component on the gray stage. No app windows, phone frames, page headers or filler text around it.
- **White on gray, flat.** Surfaces are `bg-white` / `dark:bg-[#1b2125]`. Things that float are `dark:bg-[#262d32]` and may have the one soft shadow in light. No outline rings (the email field is the exception), no dividers.
- **Three corners.** Controls are pills, cards and rows are 20px, highlights inside them 14px.
- **Soft is the default button.** `ink` is asked for by name, for the one main action.
- **Ink flips.** The one strong thing is `#13181b` in light and white in dark. Signal orange only means "this needs you".
- A backdrop dims the whole stage, never a box inside it.
- Installs go to `components/hadley/`, never `components/ui/`, so they can't overwrite a project's own shadcn Button.

## The site
- **An archive.** White wall, gray plinths, white objects. Each piece has a placard (name, catalogue number, one line, room). Gallery and Index views, filterable by room. The header counts only rooms that hold work.
- **Detail view.** A stage plus a panel: Preview/Code, replay, prev/next. The panel's controls are the component's real props, including its dial. State lives in the URL (`?c=slug&weight=0`), so Share copies the tuned piece.
- **Demo mode.** `/stage/<slug>` shows a piece alone, blown up for recording. R replays, B swaps the background, query params tune it.

## Where things live
- Components: `src/registry/hadley/*.tsx`. Self-contained: only `motion` as a dependency, colors as literal Tailwind classes, signal via `var(--signal, #e4572e)`.
- Shared engines (if a piece needs one): a plain `.ts` file next to the components. The registry script ships it with every component that imports it.
- Demos + controls: `src/demos/<slug>.tsx`; the control schema and usage snippets are in `src/demos/index.ts`.
- Catalogue (numbers, rooms, placards, technical notes): `src/lib/components.ts`.
- Site: `src/components/archive.tsx` (home), `detail.tsx` (modal), `present.tsx` (demo mode), `controls.tsx` (panel controls), `fit.tsx` (scales pieces to plinths).
- `/lab` holds the style tokens; `/lab/check` is the checklist harness (still the old checklist; to be updated to the plan's).

## Adding a piece
1. Agree the one-sentence idea and behavior first (see the plan).
2. `src/registry/hadley/<slug>.tsx`, with the sentence as the first line of its doc comment.
3. `src/demos/<slug>.tsx`, plus its entry (controls, usage) in `src/demos/index.ts`. The dial is a control.
4. Its catalogue entry in `src/lib/components.ts`: room, description (the sentence), technical notes, numbered after the last piece.
5. `npm run build` regenerates `registry.json` (via `scripts/registry.cjs`) and the site.

Rooms: Judgment, Confirmations, Precision, Presence, Signals, Navigation, Surfaces, Data, Sections, Type. A room shows only once something is in it.
