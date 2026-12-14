"use client";

import { useEffect, useRef } from "react";

/**
 * Progressive blur along the bottom of the viewport: content softens as it scrolls under the edge.
 * Six stacked backdrop-filter layers with staggered masks (styles in globals.css → .bottom-blur).
 * Fades in once scrolling starts and out again at the page bottom.
 */
export function BottomBlur() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // Hidden at the very top (keeps the hero buttons crisp) and at the very end (keeps the footer crisp).
      const atTop = window.scrollY < 60;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 120;
      if (ref.current) ref.current.dataset.hidden = String(atTop || atEnd);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="bottom-blur">
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
