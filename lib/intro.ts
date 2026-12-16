import type gsap from "gsap";

/**
 * Shared state for the scroll-driven landing intro (components/intro).
 * The intro only runs on wide screens with motion allowed; an inline script in app/layout.tsx
 * sets `html[data-intro]` before first paint so CSS can pin the hero and hide the chrome.
 */
export const intro = {
  /** True when html[data-intro] is set (decided once, before hydration). */
  active: false,
  /** Scroll distance (px) the intro occupies before the hero is released. 0 when inactive. */
  len: 0,
  /** Ribbon background reveal, 0 → 1 (WaveBackground reads this every frame). */
  ribbon: 1,
  /** The hero's own entrance timeline, paused while the intro scrubs it. */
  heroTl: null as gsap.core.Timeline | null,
};

export function isIntroActive() {
  return typeof document !== "undefined" && document.documentElement.dataset.intro === "1";
}
