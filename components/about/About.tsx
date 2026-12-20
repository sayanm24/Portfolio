import Image from "next/image";
import { GraduationCap, Heart, MapPin, Target } from "@/components/ui/icons";
import { site } from "@/data/site";
import { about, whatIDo } from "@/data/about";
import { currentEducation } from "@/data/education";
import { PlaceholderTag } from "@/components/ui/Button";
import { TechIcon } from "@/components/ui/TechIcon";
import { AboutIntro, LabelMorse } from "./AboutIntro";
import { PixelHover } from "@/components/ui/PixelHover";

export function About() {
  const facts = [
    { icon: MapPin, label: "Based in", value: site.location },
    { icon: GraduationCap, label: "Studying", value: currentEducation.text, placeholder: currentEducation.placeholder },
    { icon: Target, label: "Professional interests", value: about.professionalInterests.join(" · ") },
    { icon: Heart, label: "Off-screen", value: about.personalInterests.join(" · ") },
  ];

  const titleWords = about.heading.split(" ");

  // Motion for everything tagged data-about-* is owned by AboutIntro (pinned intro on desktop,
  // regular reveals elsewhere), so MotionProvider's data-reveal hooks are not used on those elements.
  return (
    // Desktop: AboutIntro sizes this track and makes the section sticky inside it, so the section holds
    // still during the intro without a transform (a transformed pin would break the sticky portrait column).
    <div data-about-track>
    <section id="about" aria-labelledby="about-title" className="relative border-t border-line py-24 sm:py-32">
      <AboutIntro
        icons={[
          ...facts.map(({ icon: Icon, label }) => <Icon key={label} className="h-5 w-5" />),
          ...whatIDo.map((item) => <TechIcon key={item.title} name={item.icon} className="h-5 w-5" />),
        ]}
      />
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          {/* Portrait card */}
          <div className="lg:sticky lg:top-24 lg:self-start" data-about-col>
            <div className="relative mx-auto aspect-square w-full max-w-[26rem]" data-about-portrait>
              <div
                className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_40%_35%,#6e2b25,#57231f_55%,#2e1210)]"
                data-about-photo
              >
                <span aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:var(--grain)] [background-size:220px]" />
                <Image
                  src={site.portrait.src}
                  alt={site.portrait.alt}
                  width={site.portrait.width}
                  height={site.portrait.height}
                  sizes="(min-width: 1024px) 26rem, 80vw"
                  className="absolute bottom-0 left-1/2 h-[96%] w-auto max-w-none -translate-x-1/2 object-contain"
                />
                <PixelHover
                  src={site.portrait.src}
                  art={site.portrait.pixel}
                  srcWidth={site.portrait.width}
                  blockPx={7}
                  radiusPx={55}
                  className="absolute bottom-0 left-1/2 aspect-[570/727] h-[96%] -translate-x-1/2"
                />
              </div>
              <span aria-hidden="true" className="absolute -inset-3 rounded-full border border-line" data-about-ring />
              <span
                className="label absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream px-4 py-2 text-[0.64rem] text-ink"
                data-about-pill
              >
                {site.roles[0]} · {site.roles[1]}
              </span>
            </div>

            <dl className="mx-auto mt-12 max-w-[26rem] divide-y divide-line border-y border-line">
              {facts.map(({ icon: Icon, label, value, placeholder }) => (
                <div key={label} className="flex gap-4 py-4" data-about-reveal>
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" data-about-icon />
                  <div className="min-w-0" data-about-fact-text>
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
            {/* Same markup as <SectionHeading index="01" label="About me">, with AboutIntro's hooks instead of data-reveal/data-words */}
            <header>
              <p className="label flex items-center gap-3 text-muted" data-about-reveal data-about-labelrow>
                <span className="h-px w-10 bg-accent" aria-hidden="true" />
                <span className="text-accent-ink">01</span>
                <span aria-hidden="true">/</span>
                <span className="relative">
                  <span data-about-label>About me</span>
                  <LabelMorse />
                </span>
              </p>
              <h2
                id="about-title"
                className="mt-5 font-display text-[clamp(2.75rem,8vw,7.5rem)] uppercase leading-[1.02] tracking-[-0.005em] text-beige"
              >
                {titleWords.map((w, i) => (
                  <span
                    key={i}
                    className="-mx-[0.08em] -mb-[0.12em] -mt-[0.12em] inline-block overflow-hidden px-[0.08em] pb-[0.18em] pt-[0.12em] align-bottom"
                  >
                    <span data-about-word className="-mx-[0.08em] -my-[0.12em] inline-block px-[0.08em] py-[0.12em] text-paper">
                      {w}
                      {i < titleWords.length - 1 ? "\u00a0" : ""}
                    </span>
                  </span>
                ))}
              </h2>
            </header>
            <div className="mt-8 space-y-5">
              <p className="font-serif text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-[1.25] text-beige" data-about-reveal>
                {about.paragraphs[0]}
              </p>
              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg" data-about-reveal>
                {about.paragraphs[1]}
              </p>
            </div>

            <div data-about-whatido>
            <h3 className="label mt-16 flex items-center gap-3 text-beige" data-reveal>
              <span className="rounded-full bg-accent px-3 py-1 text-cream">What I do</span>
              <span className="h-px flex-1 bg-line" aria-hidden="true" />
            </h3>
            <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {whatIDo.map((item, i) => (
                <li key={item.title} className="group relative bg-ink p-6 transition-colors duration-500 hover:bg-ink-2" data-reveal>
                  <div className="flex items-start justify-between">
                    <span
                      className="grid h-12 w-12 place-items-center rounded-full border border-line-strong text-beige transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-cream"
                      data-about-icon
                    >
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
      </div>
    </section>
    </div>
  );
}
