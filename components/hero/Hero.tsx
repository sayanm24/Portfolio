import Image from "next/image";
import { ArrowDownRight, Download } from "@/components/ui/icons";
import { site } from "@/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { FitText } from "./FitText";
import { SplitChars, SplitWords } from "./SplitText";
import { PixelHover } from "@/components/ui/PixelHover";

export function Hero() {
  const [lead, ...rest] = site.hero.categories;

  return (
    <section
      id="home"
      aria-labelledby="hero-name"
      className="relative isolate overflow-hidden xl:h-[100svh] xl:min-h-[700px] xl:max-h-[1040px]"
    >
      {/* Atmosphere: warm vignette + faint spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_50%_62%,rgb(87_35_31/0.28),transparent_70%),radial-gradient(120%_80%_at_50%_0%,#1b1513,transparent_60%)]"
      />

      {/* Giant editorial word */}
      <div className="container-x relative z-0 pt-[calc(var(--header-h)+0.75rem)] xl:absolute xl:inset-x-0 xl:top-0">
        {/* On short desktop screens the word's width is capped by viewport height so it never collides with the name. */}
        <p aria-hidden="true" data-hero-giant className="select-none xl:mx-auto xl:max-w-[calc(100svh*1.32)] xl:[@media(max-height:740px)]:max-w-[calc(100svh*1.14)]">
          <FitText className="font-display uppercase leading-[0.86] tracking-[-0.01em]">
            {"PORTFOLIO".split("").map((ch, i) => (
              // Padding + equal negative margin widens the painted (background-clip:text) box so Anton's
              // round overshoot isn't cut; net layout is unchanged. The last letter skips the trailing
              // extension so FitText's scrollWidth measurement stays exact.
              <span
                key={i}
                data-hero-letter
                className="-mx-[0.08em] -my-[0.12em] inline-block px-[0.08em] py-[0.12em] text-paper will-change-[transform,filter] last:me-0 last:pe-0"
              >
                {ch}
              </span>
            ))}
          </FitText>
        </p>
      </div>

      {/* Portrait + burgundy disc */}
      <div className="relative z-10 mx-auto -mt-[12vw] w-[min(86vw,440px)] sm:-mt-[10vw] xl:absolute xl:bottom-0 xl:left-1/2 xl:mt-0 xl:w-[min(38vw,calc(82svh*0.784),620px)] xl:-translate-x-1/2">
        <div
          aria-hidden="true"
          data-hero-in="circle"
          className="absolute left-1/2 top-[29%] aspect-square w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_42%_38%,#6e2b25_0%,#57231f_45%,#3a1714_100%)] shadow-[0_0_120px_-20px_rgb(167_53_45/0.45)]"
        >
          <span className="absolute inset-0 rounded-full opacity-40 [background-image:var(--grain)] [background-size:220px]" />
        </div>
        <div data-hero-in="portrait" className="relative aspect-[570/727]">
          <Image
            src={site.portrait.src}
            alt={site.portrait.alt}
            fill
            preload
            quality={90}
            sizes="(min-width: 1280px) 38vw, 440px"
            className="object-contain object-bottom drop-shadow-[0_30px_40px_rgb(0_0_0/0.55)]"
          />
          {/* hover: the photo rebuilds itself out of blocks */}
          <PixelHover
            src={site.portrait.src}
            art={site.portrait.pixel}
            srcWidth={site.portrait.width}
            className="absolute inset-0 h-full w-full"
          />
          {/* fade the bottom edge into the page */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-ink to-transparent"
          />
        </div>
      </div>

      {/* Side columns */}
      <div className="container-x relative z-20 grid gap-12 pb-14 pt-8 xl:absolute xl:inset-x-0 xl:bottom-0 xl:grid-cols-[1fr_min(38vw,calc(82svh*0.784),620px)_1fr] xl:items-end xl:gap-6 xl:pt-0 xl:pb-[clamp(2rem,6svh,4.5rem)]">
        {/* LEFT — disciplines, statement, quote */}
        <div className="order-2 xl:order-1 xl:max-w-[22rem]">
          <p className="font-display text-[clamp(2.4rem,4.2vw,4rem)] uppercase leading-[0.9] text-beige">
            <SplitChars text={lead} className="text-paper" />
          </p>
          <ul data-hero-in="side" className="mt-3 space-y-1.5">
            {rest.map((c) => (
              <li key={c} className="label text-[0.74rem] text-beige/90">
                {c}
              </li>
            ))}
          </ul>
          <span data-hero-in="side" aria-hidden="true" className="mt-6 block h-0.5 w-10 bg-accent" />
          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">
            <SplitWords text={site.hero.statement} />
          </p>
          <figure data-hero-in="side" className="mt-6 flex gap-4">
            <span aria-hidden="true" className="font-serif text-6xl leading-[0.7] text-accent">
              &ldquo;
            </span>
            <div>
              <blockquote className="label text-[0.72rem] leading-[1.9] text-beige">{site.hero.quote}</blockquote>
              <figcaption className="mt-2 flex items-center gap-2">
                <span className="font-serif text-2xl italic text-beige/80">Sayan</span>
                <svg aria-hidden="true" viewBox="0 0 90 16" className="h-4 w-20 text-beige/60" fill="none">
                  <path d="M2 11c14-8 22 4 34-2s18-7 26-2 16 2 26-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                <span className="sr-only">— Sayan Mahata</span>
              </figcaption>
            </div>
          </figure>
        </div>

        <div className="hidden xl:order-2 xl:block" aria-hidden="true" />

        {/* RIGHT — name, role, intro, CTAs */}
        <div className="order-1 xl:order-3 xl:justify-self-end xl:max-w-[27rem]">
          <h1 id="hero-name" className="font-serif text-[clamp(3rem,min(5.4vw,8svh),5.25rem)] font-semibold uppercase leading-[0.92] tracking-[0.02em] text-beige">
            <span className="block">
              <SplitChars text={site.firstName} />
            </span>
            <span className="sr-only"> </span>
            <span className="block">
              <SplitChars text={site.lastName} />
            </span>
          </h1>
          <p data-hero-in="side" data-scramble className="label mt-4 text-[0.74rem] text-accent-ink">
            {site.headline}
          </p>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted xl:[@media(max-height:820px)]:mt-3 xl:[@media(max-height:820px)]:text-sm">
            <SplitWords text={site.hero.intro} />
          </p>
          <div data-hero-in="side" className="mt-7 flex flex-wrap gap-3 xl:[@media(max-height:820px)]:mt-5">
            <ButtonLink href="#projects">
              Explore my work
              <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-[-45deg]" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href={site.resumeUrl} download variant="outline">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download resume
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
