"use client";

import { ArrowUp } from "@/components/ui/icons";
import { useScrolledPast } from "@/lib/useActiveSection";

export function BackToTop() {
  const visible = useScrolledPast(900);
  return (
    <a
      href="#home"
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-line-strong bg-ink/90 text-beige backdrop-blur transition-all duration-500 hover:border-accent hover:bg-accent hover:text-cream xl:bottom-8 min-[90rem]:right-16 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </a>
  );
}
