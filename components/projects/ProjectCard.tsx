import { ArrowUpRight, ExternalLink, Lock } from "@/components/ui/icons";
import { FaGithub } from "react-icons/fa6";
import { projectCategories, type Project } from "@/data/projects";
import { ProjectMedia } from "./ProjectMedia";

export function StatusPill({ status, className = "" }: { status: Project["status"]; className?: string }) {
  const done = status === "Completed";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full bg-ink/80 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${done ? "bg-[#7fbf8a]" : "bg-[#e9b44c]"}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function ProjectLinks({ project, compact = false }: { project: Project; compact?: boolean }) {
  const pill =
    "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition-colors";
  return (
    <>
      {project.links.github ? (
        <a
          href={project.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`${pill} border-line-strong text-beige hover:border-beige hover:bg-beige hover:text-ink`}
        >
          <FaGithub className="h-3.5 w-3.5" aria-hidden="true" /> {compact ? "Code" : "GitHub"}
          <span className="sr-only"> repository for {project.title} (opens in a new tab)</span>
        </a>
      ) : (
        <span className={`${pill} cursor-not-allowed border-dashed border-line text-muted/70`} title="Repository link not published yet">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Repo soon
        </span>
      )}
      {project.links.live ? (
        <a
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
          className={`${pill} border-line-strong text-beige hover:border-beige hover:bg-beige hover:text-ink`}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Live demo
          <span className="sr-only"> of {project.title} (opens in a new tab)</span>
        </a>
      ) : null}
    </>
  );
}

/**
 * One project as a full-width row. Rows are sticky (via these classes on large screens, via inline
 * styles set by ProjectGallery on small ones), so each new row slides up over the previous one.
 */
export function ProjectRow({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (slug: string) => void;
}) {
  const categories = project.categories
    .map((c) => projectCategories.find((x) => x.id === c)?.label)
    .filter((l): l is string => Boolean(l));

  return (
    <article
      data-stack-row
      aria-labelledby={`project-${project.slug}-title`}
      className="screen-in relative border-t border-line bg-ink/90 backdrop-blur-md lg:[@media(min-height:640px)]:sticky lg:[@media(min-height:640px)]:top-[calc(var(--header-h)+0.5rem)]"
    >
      <div data-stack-inner className="grid origin-top gap-8 py-10 sm:py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div className="flex flex-col">
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="mt-[0.45em] grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-[0.75rem] font-bold text-cream shadow-[0_0_0_4px_rgb(167_53_45/0.18)]"
            >
              {index + 1}
            </span>
            <div>
              <h3
                id={`project-${project.slug}-title`}
                className="font-display text-[clamp(2.3rem,4.6vw,3.9rem)] uppercase leading-[0.95] text-cream"
              >
                {project.title}
              </h3>
              <p className="label mt-2 text-[0.66rem]" style={{ color: project.accent }}>
                {project.tagline}
              </p>
            </div>
          </div>

          <ul aria-label="Categories and technology" className="mt-7 flex flex-wrap gap-2 lg:pl-11">
            {categories.map((t) => (
              <li key={t} className="rounded-full border border-line-strong px-4 py-2 text-sm text-cream/90">
                {t}
              </li>
            ))}
            {project.stack.map((t) => (
              <li key={t} className="rounded-full bg-ink-3 px-4 py-2 text-sm text-beige/90">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-2 lg:pl-11">
            <button
              type="button"
              onClick={() => onOpen(project.slug)}
              aria-haspopup="dialog"
              className="roll-trigger group inline-flex items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f2e6d4_0%,#dcc4a3_100%)] px-5 py-3 text-[0.85rem] font-semibold text-ink shadow-[0_10px_30px_-14px_rgb(242_230_212/0.6)] transition-transform duration-300 active:scale-[0.97]"
            >
              <span className="roll">
                <span>View case study</span>
                <span aria-hidden="true">View case study</span>
              </span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
              <span className="sr-only"> for {project.title}</span>
            </button>
            <ProjectLinks project={project} compact />
          </div>
        </div>

        <div>
          {/* Mouse shortcut to the case study; keyboard and screen-reader users use the button above. */}
          <button
            type="button"
            onClick={() => onOpen(project.slug)}
            tabIndex={-1}
            aria-hidden="true"
            className="group/media relative block aspect-[16/10] w-full max-w-[34rem] overflow-hidden rounded-2xl border border-line lg:max-w-[min(100%,calc(38svh*1.6))]"
          >
            <span className="absolute inset-0 transition-transform duration-[1.2s] ease-[var(--ease-editorial)] group-hover/media:scale-[1.05]">
              <ProjectMedia project={project} sizes="(min-width: 1024px) 45vw, 100vw" />
            </span>
            <StatusPill status={project.status} className="absolute right-4 top-4" />
          </button>
          <p className="mt-6 max-w-[36rem] text-[0.98rem] leading-relaxed text-muted">{project.description}</p>
        </div>
      </div>
    </article>
  );
}
