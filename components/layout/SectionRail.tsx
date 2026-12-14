"use client";

import { navItems, type NavId } from "@/data/site";
import { useActiveSection } from "@/lib/useActiveSection";
import { Article, FileText, FolderOpen, House, Mail, Path, User, Zap, type Icon } from "@/components/ui/icons";

const ids = navItems.map((n) => n.id);

const railIcons: Record<NavId, Icon> = {
  home: House,
  about: User,
  resume: FileText,
  projects: FolderOpen,
  skills: Zap,
  experience: Path,
  blogs: Article,
  contact: Mail,
};

/** Vertical rail of animated section icons. Desktop only; duplicates the primary nav, so hidden from AT. Keyframes `rail-bob` / `rail-pop` live at the end of globals.css. */
export function SectionRail() {
  const active = useActiveSection(ids);
  return (
    <nav
      aria-hidden="true"
      className="pointer-events-none fixed right-3 select-none top-1/2 z-40 hidden -translate-y-1/2 min-[90rem]:block"
    >
      <span className="absolute left-1/2 top-[-2.5rem] bottom-[-2.5rem] w-px -translate-x-1/2 bg-line" />
      <span className="absolute left-1/2 top-[-2.75rem] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-beige/50" />
      <span className="absolute bottom-[-2.75rem] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-beige/50" />
      <ul className="relative flex flex-col gap-3">
        {navItems.map((item) => {
          const isActive = active === item.id;
          const RailIcon = railIcons[item.id];
          return (
            <li key={item.id} className="group relative">
              <a
                href={`#${item.id}`}
                tabIndex={-1}
                className={`pointer-events-auto grid h-8 w-8 place-items-center rounded-full border transition-all duration-300 ${
                  isActive
                    ? "scale-110 border-accent bg-accent text-cream"
                    : "border-line-strong bg-ink text-muted hover:border-beige hover:text-cream"
                }`}
              >
                <RailIcon
                  className={`h-[15px] w-[15px] ${
                    isActive
                      ? "motion-safe:animate-[rail-bob_2s_ease-in-out_infinite]"
                      : "motion-safe:group-hover:animate-[rail-pop_0.5s_var(--ease-editorial)]"
                  }`}
                />
              </a>
              <span className="label pointer-events-none absolute right-11 top-1/2 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-full bg-cream px-3 py-1 text-[0.6rem] text-ink opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                {item.label}
              </span>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
