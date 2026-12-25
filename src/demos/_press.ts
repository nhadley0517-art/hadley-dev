/** What demos use to play themselves in the gallery. Opened pieces never autoplay: they're yours to use. */
import { createContext, useContext, useEffect } from "react";

/**
 * "auto": a gallery preview, playing its script, which nobody can touch.
 * "paused": the same preview while it's off screen or behind an open piece.
 * "hands": an opened piece. No script ever runs; it starts at rest and waits for you.
 */
export type Mode = "auto" | "paused" | "hands";
export const DemoMode = createContext<Mode>("hands");
export const useDemoMode = () => useContext(DemoMode);

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Runs a script on a loop, in the gallery only. `alive()` turns false the moment it should stop: check it after every wait. */
export function useAutoplay(script: (alive: () => boolean) => Promise<void>, deps: unknown[] = []) {
  const mode = useDemoMode();
  useEffect(() => {
    if (mode !== "auto") return;
    let live = true;
    (async () => {
      while (live) {
        await script(() => live);
        // A script that returns early must not spin.
        await wait(50);
      }
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, ...deps]);

}

type Target = Element | null | undefined;

/** One pointer event at an element's center, or at a point on screen. */
export function pointer(el: Target, type: string, x?: number, y?: number) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 99,
      pointerType: "mouse",
      isPrimary: true,
      button: 0,
      buttons: type === "pointerup" ? 0 : 1,
      clientX: x ?? r.left + r.width / 2,
      clientY: y ?? r.top + r.height / 2,
    }),
  );
}

/** Press, hold a beat, release, and click: what a real tap does. */
export async function tap(el: Target, holdFor = 160) {
  if (!el) return;
  // The real :active needs a real pointer, so the site's `active:` styles also answer to this.
  const pressed = el.closest("button, a, [role]") ?? el;
  pointer(el, "pointerdown");
  pressed.setAttribute("data-pressed", "");
  await wait(holdFor);
  pressed.removeAttribute("data-pressed");
  if (!el.isConnected) return;
  pointer(el, "pointerup");
  el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
}

/** Type into a React-controlled input: set the value, fire input. */
export function typeInto(el: HTMLInputElement | HTMLTextAreaElement | null | undefined, text: string) {
  if (!el) return;
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, text);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/** A key press on an element. */
export function key(el: Target, k: string, init: KeyboardEventInit = {}) {
  el?.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }));
}

/** Tells a component it gained or lost focus. Previews are inert, so real focus never moves. */
export function focus(el: Target, on = true) {
  el?.dispatchEvent(new FocusEvent(on ? "focusin" : "focusout", { bubbles: true }));
}

/**
 * The pointer arriving at, or leaving, an element. React works out enter and leave from the
 * pointerout on the element being left, so pass the one you came from as `away`.
 */
export function hover(el: Target, on: boolean, away?: Element | null) {
  if (!el) return;
  away?.removeAttribute("data-hovered");
  el.toggleAttribute("data-hovered", on);
  const init = { bubbles: true, pointerType: "mouse", pointerId: 99, isPrimary: true };
  if (on && away) away.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: el }));
  else if (on) el.dispatchEvent(new PointerEvent("pointerover", { ...init, relatedTarget: null }));
  else el.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: away ?? null }));
}
