"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDown, ImageIcon, Close } from "@/components/ui/icons";
import type { Project } from "@/data/projects";
import { ProjectMedia } from "./ProjectMedia";
import { ProjectLinks, StatusPill } from "./ProjectCard";

export function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  const handleClose = () => {
    onClose();
    returnFocus.current?.focus();
  };

  const cs = project?.caseStudy;
  // Sections with no content are skipped, so number them as they render.
  let section = 0;
  const num = () => String(++section).padStart(2, "0");

  return (
    <dialog
      ref={ref}
      aria-labelledby="case-title"
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      className="m-auto h-[min(92svh,60rem)] w-[min(96vw,72rem)] max-w-none overflow-y-auto overscroll-contain rounded-[1.6rem] border border-line bg-ink-2 p-0 text-cream backdrop:bg-transparent"
    >
      {project && cs ? (
        <article>
          <header className="relative">
            <div className="relative aspect-[16/8] overflow-hidden sm:aspect-[16/6]">
              <ProjectMedia project={project} sizes="96vw" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/40 to-transparent" />
            </div>
            <form method="dialog" className="absolute right-4 top-4">
              <button
                type="submit"
                autoFocus
                className="grid h-11 w-11 place-items-center rounded-full bg-ink/80 text-cream backdrop-blur transition-colors hover:bg-cream hover:text-ink"
              >
                <Close className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">Close case study</span>
              </button>
            </form>
            <div className="relative -mt-16 px-6 sm:-mt-24 sm:px-12">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={project.status} />
                {!project.caseStudyReviewed ? (
                  <span className="rounded-full border border-dashed border-accent-ink/60 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-accent-ink">
                    Draft write-up
                  </span>
                ) : null}
              </div>
              <h2 id="case-title" className="mt-4 font-display text-[clamp(2.75rem,7vw,6rem)] uppercase leading-[0.9] text-paper">
                {project.title}
              </h2>
              <p className="mt-2 font-serif text-2xl italic text-beige">{project.tagline}</p>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {project.stack.map((t) => (
                  <span key={t} className="rounded-full bg-beige/10 px-3 py-1 text-xs text-beige">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <ProjectLinks project={project} />
              </div>
            </div>
          </header>

          <div className="space-y-14 px-6 py-12 sm:px-12 sm:py-16">
            <CaseBlock n={num()} title="Overview">
              <p className="font-serif text-2xl leading-snug text-beige">{cs.overview}</p>
            </CaseBlock>

            <div className="grid gap-14 md:grid-cols-2">
              <CaseBlock n={num()} title="Problem statement">
                <p>{cs.problem}</p>
              </CaseBlock>
              <CaseBlock n={num()} title="Proposed solution">
                <p>{cs.solution}</p>
              </CaseBlock>
            </div>

            <CaseBlock n={num()} title="Architecture">
              <p>{cs.architecture.summary}</p>
              <ol className="mt-6 space-y-2" aria-label="Architecture layers, top to bottom">
                {cs.architecture.layers.map((l, i) => (
                  <li key={l.name}>
                    <div className="grid gap-1 rounded-xl border border-line bg-ink p-4 sm:grid-cols-[11rem_1fr] sm:items-center sm:gap-6">
                      <span className="label text-[0.66rem]" style={{ color: project.accent }}>
                        {l.name}
                      </span>
                      <span className="text-sm text-cream">{l.detail}</span>
                    </div>
                    {i < cs.architecture.layers.length - 1 ? (
                      <ArrowDown className="mx-auto my-1 h-4 w-4 text-muted" aria-hidden="true" />
                    ) : null}
                  </li>
                ))}
              </ol>
            </CaseBlock>

            <div className="grid gap-14 md:grid-cols-2">
              <CaseBlock n={num()} title="Technical implementation">
                <Bullets items={cs.implementation} />
              </CaseBlock>
              <CaseBlock n={num()} title="My contribution">
                <Bullets items={cs.contribution} />
              </CaseBlock>
            </div>

            {cs.challenges.length ? (
              <CaseBlock n={num()} title="Challenges & solutions">
                <dl className="grid gap-4 md:grid-cols-2">
                  {cs.challenges.map((c) => (
                    <div key={c.challenge} className="rounded-xl border border-line p-5">
                      <dt className="font-medium text-cream">{c.challenge}</dt>
                      <dd className="mt-3 border-t border-line pt-3 text-sm">
                        <span className="label mr-2 text-[0.6rem] text-accent-ink">Solution</span>
                        {c.solution}
                      </dd>
                    </div>
                  ))}
                </dl>
              </CaseBlock>
            ) : null}

            <CaseBlock n={num()} title="Screenshots">
              {cs.screenshots.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {cs.screenshots.map((s) => (
                    <Image
                      key={s.src}
                      src={s.src}
                      alt={s.alt}
                      width={s.width}
                      height={s.height}
                      sizes="(min-width: 640px) 45vw, 90vw"
                      className="h-auto w-full rounded-xl border border-line"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-4 rounded-xl border border-dashed border-line-strong p-6 text-sm">
                  <ImageIcon className="h-6 w-6 shrink-0 text-muted" aria-hidden="true" />
                  <p>
                    Screenshots are on the way. The preview above is an illustration, not a screenshot of the real
                    product.
                  </p>
                </div>
              )}
            </CaseBlock>

            {cs.future.length ? (
              <CaseBlock n={num()} title="Future improvements">
                <ul className="flex flex-wrap gap-2">
                  {cs.future.map((f) => (
                    <li key={f} className="rounded-full border border-line px-4 py-2 text-sm text-beige">
                      {f}
                    </li>
                  ))}
                </ul>
              </CaseBlock>
            ) : null}
          </div>
        </article>
      ) : null}
    </dialog>
  );
}

function CaseBlock({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="text-[0.98rem] leading-relaxed text-muted">
      <h3 className="mb-4 flex items-baseline gap-3">
        <span className="font-display text-lg text-accent-ink">{n}</span>
        <span className="label text-beige">{title}</span>
      </h3>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span className="mt-2.5 h-1 w-3 shrink-0 bg-accent" aria-hidden="true" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
