"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { projectCategories, projects, type ProjectCategory } from "@/data/projects";
import { ProjectRow } from "./ProjectCard";
import { ProjectModal } from "./ProjectModal";

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Android's address bar showing/hiding fires resize; don't refresh triggers mid-scroll for it.
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

type Filter = "all" | ProjectCategory;

/** Interactive part of the Projects section: filters, stacking rows, case-study dialog (deep-linkable via #project=slug). */
export function ProjectGallery() {
  const [filter, setFilter] = useState<Filter>("all");
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll motion for the rows. Rebuilt whenever the filter changes the list.
  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-stack-row]");
      const mm = gsap.matchMedia();

      const LARGE = "(min-width: 64rem) and (min-height: 640px)";
      const stackRows = (headerH: number) => {
        rows.slice(0, -1).forEach((row, i) => {
          gsap.to(row.querySelector("[data-stack-inner]"), {
            scale: 0.92,
            opacity: 0.2,
            ease: "none",
            scrollTrigger: {
              trigger: rows[i + 1],
              start: "top bottom",
              end: `top ${headerH}px`,
              scrub: true,
            },
          });
        });
      };

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", large: LARGE, fine: "(hover: hover) and (pointer: fine)" },
        (ctx) => {
          // Each row's content rises in as it enters. Blur only on large pointer screens (janky on mobile GPUs).
          const blur = Boolean(ctx.conditions?.large && ctx.conditions?.fine);
          if (!ctx.conditions?.motion) return;
          rows.forEach((row) => {
            gsap.from(row.querySelector("[data-stack-inner]")!.children, {
              opacity: 0,
              y: 40,
              ...(blur ? { filter: "blur(6px)", clearProps: "filter" } : {}),
              duration: 1,
              ease: "power3.out",
              stagger: 0.12,
              scrollTrigger: { trigger: row, start: "top 85%", once: true },
            });
          });
        },
      );

      // Phones/tablets: rows become sticky here via inline style. A row taller than the viewport sticks by its
      // bottom edge (negative top), so all of its content scrolls past before the next row covers it.
      mm.add(`(prefers-reduced-motion: no-preference) and (not (${LARGE}))`, () => {
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const setTops = () =>
          rows.forEach((row) => {
            row.style.position = "sticky";
            row.style.top = `min(calc(var(--header-h) + 0.5rem), calc(100svh - ${row.offsetHeight}px))`;
          });
        setTops();
        // Rotation or late layout changes row heights; re-measure before triggers recalculate.
        ScrollTrigger.addEventListener("refreshInit", setTops);
        stackRows(rem * 5.25);
        return () => {
          ScrollTrigger.removeEventListener("refreshInit", setTops);
          rows.forEach((row) => {
            row.style.position = "";
            row.style.top = "";
          });
        };
      });

      // Rows are sticky here (see ProjectRow): the covered row shrinks back and dims as the next one slides over it.
      mm.add(`(prefers-reduced-motion: no-preference) and ${LARGE}`, () => {
        stackRows(parseFloat(getComputedStyle(document.documentElement).fontSize) * 5.25);
      });

      // The list height changed, so every trigger further down the page needs new positions.
      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: listRef, dependencies: [filter], revertOnUpdate: true },
  );

  const visible = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter))),
    [filter],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: projects.length };
    for (const p of projects) for (const cat of p.categories) c[cat] = (c[cat] ?? 0) + 1;
    return c;
  }, []);

  // Webfonts and images can shift row heights after first layout; re-measure triggers once they settle.
  useEffect(() => {
    let alive = true;
    const refresh = () => alive && ScrollTrigger.refresh();
    if (document.readyState !== "complete") window.addEventListener("load", refresh, { once: true });
    document.fonts?.ready.then(refresh);
    return () => {
      alive = false;
      window.removeEventListener("load", refresh);
    };
  }, []);

  // Deep link: /#project=eutopia opens that case study.
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#project=([\w-]+)/);
      if (m && projects.some((p) => p.slug === m[1])) setOpenSlug(m[1]);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const open = useCallback((slug: string) => {
    setOpenSlug(slug);
    history.replaceState(null, "", `#project=${slug}`);
  }, []);
  const close = useCallback(() => {
    setOpenSlug(null);
    if (window.location.hash.startsWith("#project=")) history.replaceState(null, "", "#projects");
  }, []);

  const selected = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2" data-reveal>
        {projectCategories.map((c) => {
          const active = filter === c.id;
          const n = counts[c.id] ?? 0;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(c.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
                active ? "border-accent bg-accent text-cream" : "border-line-strong text-muted hover:border-beige hover:text-cream"
              }`}
            >
              {c.label}
              <span className={`text-[0.62rem] ${active ? "text-cream/80" : "text-muted/70"}`}>{n}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
      </p>

      {visible.length ? (
        <div ref={listRef} className="mt-10">
          <div key={filter}>
            {visible.map((p) => (
              <ProjectRow key={p.slug} project={p} index={projects.indexOf(p)} onOpen={open} />
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-10 rounded-2xl border border-dashed border-line-strong p-10 text-center text-muted">
          Nothing in this category yet. New work is on the way.
        </p>
      )}

      <ProjectModal project={selected} onClose={close} />
    </>
  );
}
