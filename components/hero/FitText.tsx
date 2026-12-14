"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scales a single line of text so it spans exactly the width of its parent.
 * The CSS `fallbackSize` keeps the first paint close to the final size (no big layout shift).
 */
export function FitText({
  children,
  className = "",
  fallbackSize = "21.5vw",
}: {
  children: ReactNode;
  className?: string;
  fallbackSize?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    const fit = () => {
      el.style.fontSize = "100px";
      const textWidth = el.scrollWidth;
      const available = parent.clientWidth;
      if (textWidth > 0) el.style.fontSize = `${(100 * available) / textWidth}px`;
    };

    fit();
    // `fonts.ready` can resolve before the display font arrives, so also re-fit on each font load.
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener("loadingdone", fit);
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, []);

  return (
    <span ref={ref} className={`inline-block whitespace-nowrap ${className}`} style={{ fontSize: fallbackSize }}>
      {children}
    </span>
  );
}
