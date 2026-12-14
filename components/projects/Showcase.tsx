import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * SHOWCASE — tilting 3D cards. The base screenshot lies on the card; on hover/focus the card
 * tips back and the second screenshot stands up out of it.
 * Add a project by appending to `items` (HEALIX and The 1% Challenge are intentionally left out for now).
 */
const items = [
  {
    slug: "eutopia",
    title: "EUTOPIA",
    label: "Weather, felt",
    blurb: "Live conditions, a 7-day outlook and a soundtrack picked for the weather outside your window.",
    base: { src: "/images/projects/eutopia/eutopia-night.png", alt: "EUTOPIA night screen: 21°C and haze in Kolkata under a starry sky" },
    pop: { src: "/images/projects/eutopia/eutopia-day.png", alt: "EUTOPIA day dashboard with current conditions, a weekly forecast and a weather soundtrack" },
  },
];

export function Showcase() {
  return (
    <section id="showcase" aria-labelledby="showcase-title" className="relative border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          id="showcase-title"
          index="03"
          label="Up close"
          title="Showcase"
          align="center"
          intro="Each card lifts the product out of the screen. Open one for the full case study."
        />

        <ul className="mt-20 flex flex-wrap justify-center gap-x-12 gap-y-20 sm:mt-28">
          {items.map((it) => (
            <li key={it.slug} className="w-full max-w-[40rem]" data-reveal>
              <a href={`#project=${it.slug}`} className="showcase-card group block" aria-label={`${it.title}: open the case study`}>
                <div className="showcase-stage">
                  <div className="showcase-tilt">
                    <div className="showcase-plate">
                      <Image src={it.base.src} alt={it.base.alt} fill sizes="(min-width: 40rem) 40rem, 100vw" className="showcase-base" />
                      <div className="showcase-shade" aria-hidden="true" />
                      <div className="showcase-copy">
                        <p className="label text-beige">{it.label}</p>
                        <p className="mt-2 hidden text-[clamp(0.85rem,1.6vw,1.05rem)] leading-snug text-cream sm:block">{it.blurb}</p>
                      </div>
                      <span className="showcase-floor" aria-hidden="true" />
                    </div>
                    <div className="showcase-pop">
                      <Image src={it.pop.src} alt={it.pop.alt} fill sizes="(min-width: 40rem) 24rem, 60vw" />
                    </div>
                  </div>
                </div>
                <h3 className="mt-10 text-center font-display text-[clamp(1.75rem,4vw,2.5rem)] uppercase tracking-[0.08em] text-cream transition-colors duration-500 group-hover:text-beige">
                  {it.title}
                </h3>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
