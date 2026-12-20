import { interests } from "@/data/about";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechIcon } from "@/components/ui/TechIcon";
import { DrawingTrigger } from "@/components/drawing/DrawingTrigger";

export function BeyondCode() {
  return (
    <section id="beyond" aria-labelledby="beyond-title" className="relative overflow-hidden border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <SectionHeading id="beyond-title" index="07" label="Activities & interests" title="Beyond code." />
          <p className="max-w-md text-base leading-relaxed text-muted lg:justify-self-end lg:pb-3" data-reveal>
            The things that feed the work: drawing, games and photography. They shape how I think about
            interfaces and how they should feel.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-3">
          {interests.map((it, i) => (
            <li key={it.title} className="group relative isolate overflow-hidden bg-ink p-5 sm:p-7" data-reveal>
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 translate-y-full bg-burgundy transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:translate-y-0"
              />
              <div className="flex items-start justify-between">
                <TechIcon name={it.icon} className="h-7 w-7 text-beige transition-colors duration-500 group-hover:text-cream" />
                <span className="font-display text-lg text-outline" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-10 font-display text-[clamp(1.35rem,2.2vw,1.9rem)] uppercase leading-none text-cream sm:mt-16">
                {it.title}
              </h3>
              <p className="mt-2 text-sm text-muted transition-colors duration-500 group-hover:text-cream/85">{it.detail}</p>
              {it.title === "Drawing" && (
                <>
                  <span
                    aria-hidden="true"
                    className="mt-4 inline-block font-sans text-[10px] uppercase tracking-[0.22em] text-beige/70 transition-colors duration-500 group-hover:text-cream"
                  >
                    Open sketchbook ↗
                  </span>
                  <DrawingTrigger />
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
