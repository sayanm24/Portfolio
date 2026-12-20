"use client";

import { openDrawing, preloadDrawing } from "./DrawingExperience";

/** Invisible full-card button for the "Drawing" interest card. */
export function DrawingTrigger() {
  return (
    <button
      type="button"
      onClick={openDrawing}
      onPointerEnter={preloadDrawing}
      onFocus={preloadDrawing}
      aria-label="Open my sketchbook: a sakura grows, then my drawings"
      className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cream"
    />
  );
}
