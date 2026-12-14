import Image from "next/image";
import { GraduationCap, Heart, MapPin, Target } from "@/components/ui/icons";
import { site } from "@/data/site";
import { about, whatIDo } from "@/data/about";
import { currentEducation } from "@/data/education";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlaceholderTag } from "@/components/ui/Button";
import { TechIcon } from "@/components/ui/TechIcon";

export function About() {
  const facts = [
    { icon: MapPin, label: "Based in", value: site.location },
    { icon: GraduationCap, label: "Studying", value: currentEducation.text, placeholder: currentEducation.placeholder },
    { icon: Target, label: "Professional interests", value: about.professionalInterests.join(" · ") },
    { icon: Heart, label: "Off-screen", value: about.personalInterests.join(" · ") },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="relative border-t border-line py-24 sm:py-32">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          {/* Portrait card */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative mx-auto aspect-square w-full max-w-[26rem]" data-reveal-img>
              <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_40%_35%,#6e2b25,#57231f_55%,#2e1210)]">
                <span aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:var(--grain)] [background-size:220px]" />
                <Image
                  src={site.portrait.src}
                  alt={site.portrait.alt}
                  width={site.portrait.width}
                  height={site.portrait.height}
                  sizes="(min-width: 1024px) 26rem, 80vw"
                  className="absolute bottom-0 left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2 object-contain"
                />
              </div>
              <span aria-hidden="true" className="absolute -inset-3 rounded-full border border-line" />
              <span className="label absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream px-4 py-2 text-[0.64rem] text-ink">
                {site.roles[0]} · {site.roles[1]}
              </span>
            </div>

            <dl className="mx-auto mt-12 max-w-[26rem] divide-y divide-line border-y border-line">
              {facts.map(({ icon: Icon, label, value, placeholder }) => (
                <div key={label} className="flex gap-4 py-4" data-reveal>
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="label flex items-center gap-2 text-[0.64rem] text-muted">
                      {label} {placeholder ? <PlaceholderTag /> : null}
                    </dt>
                    <dd className="mt-1 text-[0.95rem] text-cream">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* Story */}
          <div>
            <SectionHeading id="about-title" index="01" label="About me" title={about.heading} />
            <div className="mt-8 space-y-5">
              <p className="font-serif text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-[1.25] text-beige" data-reveal>
                {about.paragraphs[0]}
              </p>
              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg" data-reveal>
                {about.paragraphs[1]}
              </p>
            </div>

            <h3 className="label mt-16 flex items-center gap-3 text-beige" data-reveal>
              <span className="rounded-full bg-accent px-3 py-1 text-cream">What I do</span>
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
            </h3>
            <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {whatIDo.map((item, i) => (
                <li key={item.title} className="group relative bg-ink p-6 transition-colors duration-500 hover:bg-ink-2" data-reveal>
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-full border border-line-strong text-beige transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-cream">
                      <TechIcon name={item.icon} className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl text-outline transition-colors duration-500 group-hover:[-webkit-text-stroke-color:var(--color-accent)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h4 className="mt-6 font-display text-2xl uppercase tracking-wide text-cream">{item.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
