import { skillGroups, skillLevels, type SkillLevel } from "@/data/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechIcon } from "@/components/ui/TechIcon";

const levelStyle: Record<SkillLevel, string> = {
  Learning: "border border-dashed border-line-strong text-muted",
  Familiar: "border border-line-strong text-beige",
  Comfortable: "bg-beige/15 text-cream",
  Experienced: "bg-accent text-cream",
};

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative border-t border-line py-24 surface-glass sm:py-32">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <SectionHeading
            id="skills-title"
            index="04"
            label="Technical skills"
            title="The toolkit"
            intro="Grouped by what each tool is for. Levels are honest labels, not made-up percentages."
          />
          {/* Legend */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:justify-self-end" data-reveal>
            {skillLevels.map((l) => (
              <div key={l.level}>
                <dt>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${levelStyle[l.level]}`}>
                    {l.level}
                  </span>
                </dt>
                <dd className="mt-1.5 text-xs leading-snug text-muted">{l.description}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {skillGroups.map((g, gi) => (
            <article
              key={g.id}
              aria-labelledby={`skills-${g.id}`}
              className="group rounded-[1.5rem] border border-line bg-ink p-6 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-line-strong sm:p-7"
              data-reveal
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 id={`skills-${g.id}`} className="min-w-0 font-display text-2xl uppercase tracking-wide text-cream [overflow-wrap:anywhere]">
                  {g.title}
                </h3>
                <span className="font-display text-xl text-outline" aria-hidden="true">
                  {String(gi + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">{g.summary}</p>
              <ul className="mt-6 space-y-2">
                {g.skills.map((s) => (
                  <li
                    key={s.name}
                    className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 transition-colors duration-300 hover:border-line hover:bg-ink-2"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink-3 text-beige transition-colors duration-300 group-hover:text-cream">
                      <TechIcon name={s.icon} className="h-[1.15rem] w-[1.15rem]" />
                    </span>
                    <span className="min-w-0 flex-1 text-[0.95rem] text-cream">{s.name}</span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] ${levelStyle[s.level]}`}>
                      {s.level}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
