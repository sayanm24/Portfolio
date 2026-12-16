/**
 * Registry of "frozen" scroll ranges (e.g. pinned, scroll-scrubbed intros). Scroll-reactive
 * effects that shouldn't move while a section is pinned read `effectiveScroll(y)` instead of
 * the raw scroll position, and subtract `frozenTotal()` from their max scroll.
 */
type Range = { start: number; end: number };

const ranges = new Map<string, Range>();

/** Register (or update) a frozen range in document scroll pixels. */
export function registerFrozenRange(id: string, start: number, end: number) {
  if (end > start) ranges.set(id, { start, end });
  else ranges.delete(id);
}

export function unregisterFrozenRange(id: string) {
  ranges.delete(id);
}

/** Scroll position minus the frozen distance already scrolled past. */
export function effectiveScroll(y: number) {
  let frozen = 0;
  for (const r of ranges.values()) {
    if (y > r.start) frozen += Math.min(y, r.end) - r.start;
  }
  return y - frozen;
}

/** Total frozen distance across all ranges. */
export function frozenTotal() {
  let total = 0;
  for (const r of ranges.values()) total += r.end - r.start;
  return total;
}
