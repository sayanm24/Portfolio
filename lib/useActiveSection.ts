"use client";

import { useEffect, useState } from "react";
import { intro } from "@/lib/intro";

/** Sections that aren't nav items, mapped to the nav item they belong to. */
const sectionAliases: Record<string, string> = {
  studio: "home",
  collaboration: "experience",
  beyond: "experience",
};

/** Returns the id of the nav section currently crossing the middle of the viewport. */
export function useActiveSection(ids: readonly string[], fallback = ids[0]) {
  const [active, setActive] = useState<string>(fallback);

  useEffect(() => {
    const elements = [...ids, ...Object.keys(sectionAliases)]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(sectionAliases[entry.target.id] ?? entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/** True once the page has scrolled past `offset` pixels (counted from the hero, after any landing intro). */
export function useScrolledPast(offset: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY - intro.len > offset);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [offset]);
  return past;
}
