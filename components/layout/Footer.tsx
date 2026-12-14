import { navItems, site } from "@/data/site";
import { SocialIcons } from "@/components/ui/SocialIcons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink-2 surface pt-16 pb-8">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            {/* padding + negative margin: background-clip:text paints Anton's overshoot; layout unchanged */}
            <p className="-mx-[0.08em] -my-[0.12em] px-[0.08em] py-[0.12em] font-display text-[clamp(3rem,11vw,9rem)] uppercase leading-[1.02] text-paper">
              {site.name}
            </p>
            <p className="label mt-10 text-accent-ink">Designed with creativity. Built with code.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-4 lg:grid-cols-2">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="label text-muted transition-colors hover:text-cream">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-6 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">
            © {site.name}. {site.tagline}
          </p>
          <SocialIcons size="sm" />
        </div>
      </div>
    </footer>
  );
}
