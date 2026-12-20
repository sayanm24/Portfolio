import { Download } from "@/components/ui/icons";
import { site } from "@/data/site";
import { education } from "@/data/education";
import { resumeExperience } from "@/data/experience";
import { languages, skillGroups } from "@/data/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink, PlaceholderTag } from "@/components/ui/Button";
import { Sparkle } from "@/components/ui/Sparkle";

export function Resume() {
  return (
    <section id="resume" aria-labelledby="resume-title" className="relative overflow-hidden border-t border-line py-24 surface-glass sm:py-32">
      {/* Outlined repeated word (editorial texture) */}
      {/* Whole word stays on screen (clears the side rail on wide screens); rows get a small gap instead of overlapping. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-10 flex select-none flex-col items-end gap-[0.06em] whitespace-nowrap font-display text-[clamp(4.5rem,26vw,14rem)] uppercase leading-[0.9] text-outline sm:right-6 min-[90rem]:right-20"
        data-parallax="12"
      >
        {[0, 1, 2].map((i) => (
          <p key={i}>Resume</p>
        ))}
      </div>

      <div className="container-x relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="resume-title" index="02" label="Resume" title="Education & experience" />
          <div data-reveal>
            <ButtonLink href={site.resumeUrl} download>
              <Download className="h-4 w-4" aria-hidden="true" /> Download PDF resume
            </ButtonLink>
          </div>
        </div>

        <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-20">
          {/* LEFT: Education + Experience */}
          <div>
            <h3 className="font-serif text-4xl font-semibold text-beige" data-reveal>
              Education
            </h3>
            <ol className="mt-8 space-y-8">
              {education.map((e) => (
                <li key={e.qualification} className="grid grid-cols-[1.25rem_1fr] gap-4" data-reveal>
                  <Sparkle className="mt-1.5 h-4 w-4 text-accent" />
                  <div>
                    <p className="flex flex-wrap items-center gap-3 font-display text-2xl tracking-wide text-cream">
                      {e.period} {e.placeholder ? <PlaceholderTag /> : null}
                    </p>
                    <p className="mt-1 font-medium text-beige">{e.qualification}</p>
                    <p className="text-sm text-muted">{e.institution}</p>
                    {e.detail ? <p className="mt-2 text-sm text-muted">{e.detail}</p> : null}
                    {e.coursework?.length ? (
                      <div className="mt-3">
                        <p className="label text-[0.62rem] text-muted">Relevant coursework</p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {e.coursework.map((c) => (
                            <li key={c} className="rounded-full border border-line px-3 py-1 text-xs text-beige">
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-14 rounded-[1.75rem] bg-cream p-7 text-ink sm:p-10" data-reveal>
              <h3 className="font-serif text-4xl font-semibold">Experience</h3>
              <ol className="mt-7 space-y-6">
                {resumeExperience.map((x) => (
                  <li key={x.title} className="grid grid-cols-[1.25rem_1fr] gap-4">
                    <Sparkle className="mt-1 h-4 w-4 text-accent" />
                    <div>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold">{x.title}</span>
                        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a2a23]">{x.period}</span>
                        {x.placeholder ? (
                          <span className="rounded-full border border-dashed border-[#7a2a23] px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#7a2a23]">
                            To fill
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-ink/75">{x.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-wrap gap-2">
                {["#ProblemSolving", "#Creativity", "#Curiosity", "#Collaboration"].map((t) => (
                  <span key={t} className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-cream">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Skills summary + Languages */}
          <div>
            <h3 className="font-serif text-4xl font-semibold text-beige" data-reveal>
              Technical skills
            </h3>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              {skillGroups.map((g) => (
                <div key={g.id} data-reveal>
                  <p className="font-serif text-xl font-semibold text-cream">{g.title}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {g.skills.map((s) => (
                      <li key={s.name} className="rounded-md bg-beige/10 px-2.5 py-1 text-sm text-beige">
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted" data-reveal>
              Honest levels for each skill are in the{" "}
              <a href="#skills" className="text-beige underline decoration-accent underline-offset-4 hover:text-cream">
                Skills section
              </a>
              .
            </p>

            <h3 className="mt-16 font-serif text-4xl font-semibold text-beige" data-reveal>
              Languages
            </h3>
            <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3">
              {languages.map((l) => (
                <li key={l.name} data-reveal>
                  <p className="font-serif text-2xl font-semibold text-cream">{l.name}</p>
                  <p className="text-sm text-muted">{l.level}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
