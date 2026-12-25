I'm starting my component library fresh. I want every component in it to clearly be mine: my style, real care, real craft. Right now about four or five components are like that, and the rest are generic. Your job is to audit the library, keep only the good ones, remove everything else, and then help me build new components to the same standard.

Below is everything you need: what my style is, which components to keep, the motion rules, a checklist every component has to pass, and the list of components to build next.

**This plan replaces anything in PROJECT_CONTEXT.md that conflicts with it.**

---

## 1. Audit first, then delete

**The keepers.** These are the components I showcase on my portfolio. Find them in this repo, even if the names are slightly different:

- **Character Limit.** A composer where every letter drops grains of sand under itself. Long words build dunes and spaces leave valleys. Past the limit the sand turns the signal color and spills. Backspacing takes it back. Posting blows the sand toward the button.
- **Search Bar.** One surface that grows into its results. Results that stop matching dither out where they stand, so nothing moves across what you're reading. Backspace dithers them back in. ⌘K focuses, the arrow keys move, Tab completes, Enter picks.
- **Profile Card.** Drag its edge to stretch it from a phone card to a desktop header. It steps through real layouts on a grid, with a little hysteresis so it never flickers. Without a photo it shows a pixel bear, and without a banner it draws a pixel landscape.
- **Side Nav.** Labels dither as the nav folds. The collapsed hover tooltip is one vector shape: the icon's plate, the name tag, and a neck between them that pinches thin and flares out, poured out of the plate. The `[` key toggles it instantly.
- **Segmented Control.** One surface travels to your choice instead of three states blinking. The label color follows the thumb, not the click.

**Steps:**
1. List every component in the repo. For each one, say whether it's a keeper and give a one-line reason. If you think something not on my list deserves to stay, make the case, but default to cutting it.
2. **Show me that list and wait for my OK before deleting anything.** If some of this is already done on the `fresh-start` branch, show me what was removed and what's left, and wait for my OK before going further.
3. After I approve, delete the rest with git on the `fresh-start` branch, so everything can still be recovered from history. Also remove their demos, docs pages, exports, stories, and any shared helpers that only they used.
4. Make sure the keepers still build and run. Then give me a short summary: what was removed, what stayed, and anything shared you had to keep.

---

## 2. My style, as rules

**The short version: objects, not effects.** Each component should behave like a well-made physical object. It has weight, it stays one continuous surface, it fills and drains, and it springs back. The decoration comes from simple geometry and one color, not from a visual effect.

**About dither and pixels.** Dither is cool, but it's also a trend, and I don't want it to be what the library is about. It stays where it already lives: the Search Bar's results, the Side Nav's folding labels, and the pixel bear and landscape in Profile Card. **No new component uses dither as its main effect.** Pixels can show up at most as a tiny easter egg.

1. **One surface.** Things travel, stretch, and change shape instead of swapping or blinking between states. The Segmented Control's thumb travels to your choice. The Search Bar grows into its results. The Profile Card stretches through its layouts.
2. **Weight.** Things respond like they have mass. A press gives a little resistance, a landing squashes a little, a drag carries your speed, and sand falls and piles.
3. **Fill and pour.** Progress and state changes fill like a liquid: the signal color pours in, and draining it is the undo. The Side Nav tooltip's pour is the model.
4. **Color follows the shape.** Text and icons change color exactly where the moving surface passes over them, not all at once on the click. The Segmented Control's label already does this.
5. **Everything can be undone, and you can see it.** Undoing plays the change in reverse, and nothing just vanishes.
6. **Motion stays out of your way while you read.** Things change where they are. Nothing slides across text someone is reading.
7. **Keyboard first.** Every component works fully from the keyboard, and keyboard actions snap instantly.
8. **The effect has a dial.** Every effect has props to control it, like how springy it is, how heavy, or how long the hold. Setting it to `0` gives a plain component that still works on its own.
9. **They're real product parts.** Things a real product would ship, not toys.

**The visual system:**
- Light mode, warm grayscale, flat surfaces, 1px hairlines, generous whitespace.
- One accent, the signal color `#e4572e`. It means one thing: "this needs you," like a destructive hold, something blocked, or something over a limit. It's never decorative.
- Simple geometry is the decoration: circles, squares, lines, and the shapes themselves animating, like the Side Nav's neck.
- Type carries the hierarchy. Numbers use tabular figures, so they never jitter.

**Every component starts with one sentence.** Before writing code, write the doc comment at the top of the file that states the idea in one sentence. For example:

> "A composer that keeps a little landscape of what you wrote."
> "One surface travels to your choice instead of three states blinking."

If we can't write that sentence, there's no idea yet, so we don't build it.

---

## 3. Motion rules

These are Emil Kowalski's rules (he was head of design at Linear), plus how I use them.

**Easing and timing**
- Use ease-out for everything, including exits. My house curve is `cubic-bezier(0.23, 1, 0.32, 1)`. Never use ease-in for UI; it feels slow to respond.
- Keep UI motion under ~300ms. Hovers and presses should be around 100–200ms.
- Use springs for anything a gesture or drag controls, so the motion carries the user's speed.
- Animations must be interruptible. Use CSS transitions or springs that can retarget mid-flight, not keyframes that have to finish first.

**What to animate**
- Animate only `transform` and `opacity` (plus `clip-path` for fills and color-follows-the-shape). Never width, height, padding, top/left, or anything else that triggers layout.
- Nothing starts from `scale(0)`. Enter from around `scale(0.95)` with opacity instead.
- Set `transform-origin` to where the element came from: a popover grows out of its trigger, and a modal grows from the center.
- A small blur can hide an awkward crossfade between two states.

**When not to animate**
- Keyboard actions snap: Escape closes in about 100ms, and shortcuts toggle instantly. Never make someone wait on an animation they triggered from the keyboard.
- Things people do hundreds of times a day get little or no animation. Motion is for moments people see less often.
- Don't play animations on first page load just to show off.
- Tooltips: the first one waits a moment before appearing. Once one is open, the next one appears instantly.

**Hover, press, and touch**
- Put every hover style behind `@media (hover: hover) and (pointer: fine)`, so touch screens don't get stuck hover states.
- Clickable things get a press state, usually `scale(0.97)` on `:active`.
- Drag-to-dismiss uses velocity: a fast flick dismisses even if it's short.

**Accessibility**
- Respect `prefers-reduced-motion`. Keep fades and drop the movement. The plain version must still work. A fill that shows progress is information, so it stays under reduced motion; the squash and bounce go.
- Every component has real focus states and correct ARIA, and is fully usable from the keyboard.

**The exception:** a signature effect itself, like the sand or a hold, can take longer than 300ms. Everything around it, like hovers, presses, and opening and closing, follows the rules above.

---

## 4. The checklist every component must pass

- [ ] It has a one-sentence idea in the doc comment at the top of the file.
- [ ] It behaves like an object: one surface, weight, or a fill. Not a visual effect laid on top.
- [ ] It doesn't use dither as its main effect.
- [ ] Undoing something visibly plays it in reverse.
- [ ] It stays still while someone is reading.
- [ ] It works fully from the keyboard, and keyboard actions snap.
- [ ] Its effect can be turned down to `0`, and the plain version still works.
- [ ] It uses grayscale plus the signal color only, and the signal only means "this needs you."
- [ ] It follows the motion rules in section 3.
- [ ] It handles `prefers-reduced-motion`, focus states, and ARIA.
- [ ] Someone would actually put it in a real product.

If a component fails the first two, it's off-style and we rethink it. It doesn't need more polish.

---

## 5. The library has three levels

- **Signature components.** The big ones, with a full idea. The keepers and section 6 are this level.
- **Small components, one detail each.** Everyday parts people actually install. My style is still there, turned down low: one bit of weight, one fill, one surface that travels. Section 7.
- **Blocks.** Full screens built from the components, so they're shown working together in a real product. Section 8.

Most of the library will be small components. That's on purpose: they make the signature ones look even better next to them.

---

## 6. Signature components to build, in order

1. **Hold to delete (rework, see below).** The row is the progress bar: as you hold, the signal color pours across it, and letting go drains it back.
2. **Undo toast with a sand timer.** The countdown is sand running through a small hourglass. Hovering pauses it, with the grains stopped in midair. Reuse the sand system from Character Limit.
3. **Skeleton that settles.** Instead of shimmering gray bars, each placeholder block is the real layout's shape, and the content drops into it with a little weight, one block after another from top to bottom.
4. **Image upload that develops.** The image appears in grayscale and low contrast, like a Polaroid, and develops into full color as it uploads. There's no separate progress bar. (Two stacked layers crossfading, not a filter animation.)
5. **Day/night theme switch.** A tiny scene where a circle (the sun) travels across and becomes the moon as you flip it, and the light changes. Simple geometry, not pixel art.
6. **Command menu (⌘K).** The Search Bar grown into a full command palette, with grouped actions, sub-menus that slide in without the panel jumping, and full keyboard control.
7. **Copy button.** On copy, the icon morphs into a check as one shape (it doesn't swap), with a small weighted pop, then morphs back.
8. **Number stepper / odometer.** Digits roll like a mechanical counter, and holding the button speeds up.

### The hold to delete rework

The current version in `src/registry/hadley/hold-to-delete.tsx` dissolves the row in an ordered dither. Keep the parts that work: the row as the progress bar, the tap hint, rebuilding faster than it went, the "Deleted · Undo" line holding its place, the keyboard support, and the light and dark tones. **Replace the dither with a fill:**

- **The pour.** Holding the trash button pours the signal color across the row, from the button outward. The leading edge is a soft vertical line, not a hard wipe, and it can lean slightly, like liquid being pushed. Use `clip-path` or a transformed layer, never width.
- **Color follows the fill.** The row's text and icon turn white exactly where the fill has passed over them, like the Segmented Control's label following the thumb. Do this with a second copy of the content, clipped to the fill.
- **Weight.** While holding, the row presses in slightly, scaling down to about 0.985 over the hold, like a key with resistance. When the hold completes, it lands with one small squash, then settles.
- **Let go early.** The fill drains back toward the button, faster than it came (keep the `rebuild` prop), with ease-out. Nothing is deleted.
- **Hold to the end.** The fill finishes, the row lands, and the quiet "Deleted · Undo" line takes its place without the list jumping. Undo plays it in reverse: the row comes back and the fill drains out.
- **Props.** Replace `grain` with `weight` (how much it presses and squashes; `0` is none) and keep `duration`, `rebuild`, `undoFor`, `tone`, and `radius`.
- **Reduced motion.** Keep the fill, since it shows progress. Drop the press and the squash.
- **Keyboard.** Holding Space or Enter on the button works the same as holding the pointer, and Escape cancels the hold instantly.
- **The one sentence:** "Hold to delete, and the row fills up under your finger; let go and it drains back."
- **Cleanup.** If nothing else uses `src/registry/hadley/dither.ts` after this, keep it anyway: the Search Bar and Side Nav may use the same ordered dither. Check, and remove it only if nothing imports it.

---

## 7. Small components, one detail each

These still get the one-sentence doc comment, but it describes **one detail, not a big idea**. For example: "A switch whose thumb lands with a little weight." If a small component has no detail at all, it doesn't belong in the library.

They still pass the whole checklist in section 4, except one change: they need *one* bit of weight, fill, or travel, not a full idea. Keyboard, reduced motion, the motion rules, and real-product use still apply in full.

| Component | The one detail |
|---|---|
| **Uptime / status bars** | A row of thin bars, grayscale with the signal for incidents. Hovering a day lifts that bar 2px and shows the date and status. |
| **Activity heatmap** | A contribution grid in grayscale steps. A new day fills in from the bottom of its square. |
| **Keyboard key** | A keycap that visibly presses down when you press that key on your real keyboard. |
| **Toggle switch** | The thumb travels across and squashes for a moment when it lands. Keyboard toggles snap. |
| **Checkbox** | The check draws on as one stroke with a little weight at the end, like a pen landing. |
| **Progress bar** | Fills with the same pour as hold to delete, and the label inside changes color where the fill passes. |
| **Spinner** | Three dots in a row that rise and fall with weight, like a slow bounce, not a spinning ring. |
| **Avatar + avatar stack** | Initials on a gray circle when there's no photo (the pixel bear stays a Profile Card easter egg). Hovering the stack spreads it apart. |
| **Badge / tag** | Grayscale by default, signal only for "needs you." The count rolls like the odometer when it changes. |
| **Tooltip** | The Side Nav's liquid tooltip (the plate, neck, and tag) made into a general component anyone can wrap around anything. |
| **Active sessions list** | A list of signed-in devices. "Sign out" uses the hold to delete fill, then the row lands and the list closes the gap without jumping. |
| **Number ticker** | A lighter version of the odometer, for stats and counts. |

Build these in between the signature components. They're quick to make, and several of them reuse a signature component's engine, like the pour, the odometer, or the sand. Build shared pieces once and reuse them.

---

## 8. Blocks

Once there are about 10 components, build **one or two full screens** from them, so people see the components working together in a real product instead of only one at a time:

- **A post composer screen:** Character Limit, avatar, toggle, undo toast, and copy button.
- **A settings page:** Segmented Control, toggles, the active sessions list, hold to delete, and the day/night theme switch.

A block uses only components from the library. If a block needs something the library doesn't have, that's a new component, and it goes through the same checklist. These blocks will go at the top of the docs site and on my portfolio, so they should look like a finished product.

---

**Quality over count:** a smaller library that's clearly mine beats a big one where half is average. If a component turns out generic, we drop it.

---

## How to work with me

- Start with the audit in section 1, and wait for my OK before deleting anything.
- Then rework hold to delete as described in section 6.
- After that, suggest a build order that mixes the levels: a signature component, then the small components that reuse its engine, and blocks once there are enough parts.
- For each new component, start by proposing the one-sentence idea and how it behaves, step by step. Build it only after I agree.
- When you show me something, check it in the browser first, including reduced motion and keyboard use. Then tell me what you'd still improve.
- Don't commit or push unless I ask.
