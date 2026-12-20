/**
 * DRAWINGS — shown in the sketchbook rolodex (Beyond code → Drawing).
 * Put image files in /public/images/drawings/ and set `src`, e.g.
 * { title: "Night market", src: "/images/drawings/night-market.jpg", year: "2026", medium: "Pencil" }.
 * While `src` is empty the card shows as a labelled blank page — nothing is faked.
 */
export interface Drawing {
  title: string;
  src?: string;
  year?: string;
  medium?: string;
}

export const drawings: Drawing[] = Array.from({ length: 12 }, (_, i) => ({
  title: `Drawing ${String(i + 1).padStart(2, "0")}`,
}));
