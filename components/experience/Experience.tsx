import { Briefcase, Code, GitPullRequest, GraduationCap, Trophy, Users, Zap, type Icon } from "@/components/ui/icons";
import { collaboration, timeline, timelineLabels, type TimelineKind } from "@/data/experience";
import { site } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlaceholderTag } from "@/components/ui/Button";

const kindIcon: Record<TimelineKind, Icon> = {
  education: GraduationCap,
  project: Code,
  hackathon: Trophy,
  "open-source": GitPullRequest,
  activity: Zap,
  leadership: Users,
  internship: Briefcase,
};

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative border-t border-line py-24 sm:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            id="experience-title"
            index="05"
            label="Experience & achievements"
            title="The journey so far"
            intro="Projects, learning and milestones. Every entry here is real. Hackathon and open-source entries will be added once they have verified details."
          />
        </div>

        <ol className="relative space-y-10 pl-14 sm:pl-16">
          <span aria-hidden="true" className="absolute bottom-2 left-[1.15rem] top-2 w-px bg-line sm:left-[1.4rem]" />
          <span aria-hidden="true" data-timeline-line className="absolute bottom-2 left-[1.15rem] top-2 w-px origin-top bg-accent sm:left-[1.4rem]" />
          {timeline.map((item) => {
            const Icon = kindIcon[item.kind];
            return (
              <li key={item.title} className="relative" data-reveal>
                <span
                  aria-hidden="true"
                  className={`absolute -left-14 top-0 grid h-9 w-9 place-items-center rounded-full border sm:-left-16 sm:h-11 sm:w-11 ${
                    item.placeholder ? "border-dashed border-line-strong bg-ink text-muted" : "border-accent bg-ink text-accent-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="label text-[0.62rem] text-accent-ink">{timelineLabels[item.kind]}</span>
                  {item.period ? <span className="label text-[0.62rem] text-muted">· {item.period}</span> : null}
                  {item.placeholder ? <PlaceholderTag /> : null}
                </div>
                <h3 className={`mt-2 font-serif text-2xl font-semibold leading-snug ${item.placeholder ? "text-beige/60" : "text-cream"}`}>
                  {item.title}
                </h3>
                {item.org ? <p className="text-sm text-beige">{item.org}</p> : null}
                <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-muted">{item.description}</p>
                {item.tags?.length ? (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {item.tags.map((t) => (
                      <li key={t} className="rounded-full bg-beige/10 px-3 py-1 text-xs text-beige">
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Shown in place of testimonials until genuine, attributable feedback exists. */
export function Collaboration() {
  return (
    <section id="collaboration" aria-labelledby="collab-title" className="relative border-t border-line py-24 surface-glass sm:py-28">
      <div className="container-x">
        <SectionHeading
          id="collab-title"
          index="06"
          label="Teamwork"
          title="Collaboration & contributions"
          intro="Real teamwork only: no invented testimonials, logos or ratings. This space grows with every hackathon, team build and open-source contribution."
        />
        <ul className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {collaboration.map((c) => (
            <li key={c.title} className="rounded-[1.5rem] border border-line bg-ink p-6" data-reveal>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl uppercase tracking-wide text-cream">{c.title}</h3>
                {c.placeholder ? <PlaceholderTag /> : null}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{c.description}</p>
            </li>
          ))}
          <li className="flex flex-col justify-between rounded-[1.5rem] bg-accent p-6 text-cream" data-reveal>
            <h3 className="font-display text-2xl uppercase tracking-wide">Build something together?</h3>
            <p className="mt-3 text-sm leading-relaxed text-cream/85">
              I&apos;m keen to join hackathon teams, open-source projects and design collaborations.
            </p>
            <a
              href="#contact"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              Get in touch
            </a>
          </li>
        </ul>
        <p className="sr-only">{site.availability}</p>
      </div>
    </section>
  );
}
