import { ArrowUpRight, Download, Mail, MapPin } from "@/components/ui/icons";
import { site } from "@/data/site";
import { socialLinks } from "@/components/ui/SocialIcons";
import { StatusDot } from "@/components/layout/Header";
import { ContactForm } from "./ContactForm";
import { QrCode } from "@/components/ui/QrCode";

export function Contact() {
  const rows = [
    { label: "Email", value: site.email, href: `mailto:${site.email}`, Icon: Mail, external: false },
    ...socialLinks.map((s) => ({
      label: s.label,
      value: s.href.replace(/^https?:\/\/(www\.)?/, ""),
      href: s.href,
      Icon: s.Icon,
      external: true,
    })),
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-[36rem] w-[36rem] rounded-full bg-burgundy/40 blur-[120px]"
      />
      <div className="container-x relative">
        <p className="label flex items-center gap-3 text-muted" data-reveal>
          <span className="h-px w-10 bg-accent" aria-hidden="true" />
          <span className="text-accent-ink">09</span> / Contact
        </p>
        <h2
          id="contact-title"
          data-words
          className="mt-6 max-w-6xl font-display text-[clamp(3rem,9.5vw,9.5rem)] uppercase leading-[1.02] text-beige"
        >
          {"Let's build something meaningful.".split(" ").map((w, i) => (
            // Padded mask/painted box with negative-margin compensation: round letters and the
            // apostrophe aren't clipped by the tight leading; net layout unchanged.
            <span
              key={i}
              className="-mx-[0.08em] -mb-[0.12em] -mt-[0.12em] inline-block overflow-hidden px-[0.08em] pb-[0.17em] pt-[0.12em] align-bottom"
            >
              <span data-word className="-mx-[0.08em] -my-[0.12em] inline-block px-[0.08em] py-[0.12em] text-paper">
                {w}&nbsp;
              </span>
            </span>
          ))}
        </h2>

        <div className="mt-14 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <p className="max-w-md font-serif text-2xl leading-snug text-beige" data-reveal>
              I&apos;m always interested in learning, collaborating and exploring opportunities to build impactful
              technology.
            </p>
            <p className="label mt-6 flex items-center gap-2.5 text-[0.66rem] text-cream" data-reveal>
              <StatusDot /> {site.availability}
            </p>

            <ul className="mt-10 divide-y divide-line border-y border-line">
              {rows.map(({ label, value, href, Icon, external }) => (
                <li key={label} data-reveal>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 py-4"
                  >
                    <QrCode
                      value={href}
                      Icon={Icon}
                      className="h-16 w-16 shrink-0 ring-1 ring-line-strong transition-shadow duration-300 group-hover:ring-2 group-hover:ring-accent sm:h-20 sm:w-20"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="label block text-[0.6rem] text-muted">{label}</span>
                      <span className="block truncate text-cream">{value}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted transition-all duration-300 group-hover:rotate-45 group-hover:text-cream" aria-hidden="true" />
                    {external ? <span className="sr-only">(opens in a new tab)</span> : null}
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-4 py-4" data-reveal>
                {/* same column width as the QR codes above, so the text lines up */}
                <span className="grid w-16 shrink-0 place-items-center sm:w-20">
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-beige">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                </span>
                <span>
                  <span className="label block text-[0.6rem] text-muted">Location</span>
                  <span className="block text-cream">{site.location}</span>
                </span>
              </li>
            </ul>

            <a
              href={site.resumeUrl}
              download
              className="group mt-8 inline-flex items-center gap-3 font-display text-2xl uppercase tracking-wide text-beige transition-colors hover:text-cream"
              data-reveal
            >
              <Download className="h-5 w-5 text-accent-ink" aria-hidden="true" />
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
                Download resume
              </span>
            </a>
          </div>

          <div data-reveal>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
