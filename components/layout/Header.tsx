"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { intro } from "@/lib/intro";
import { ArrowUpRight, Download, Menu, Close } from "@/components/ui/icons";
import { navItems, site } from "@/data/site";
import { useActiveSection, useScrolledPast } from "@/lib/useActiveSection";
import { SocialIcons } from "@/components/ui/SocialIcons";
import { buttonClass } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { openBooking } from "@/lib/booking";

const ids = navItems.map((n) => n.id);

export function Header() {
  const active = useActiveSection(ids);
  const scrolled = useScrolledPast(40);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // Sliding highlight: sits under the active link, follows the pointer while hovering the nav.
  const movePill = useCallback((target: HTMLElement | null) => {
    const pill = pillRef.current;
    if (!pill) return;
    if (!target) {
      pill.style.opacity = "0";
      return;
    }
    // Measured with rects: the items' entrance animation makes them containing blocks, so offsetLeft would be 0.
    const list = navRef.current!.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    pill.style.opacity = "1";
    pill.style.width = `${r.width}px`;
    pill.style.transform = `translateX(${r.left - list.left}px)`;
  }, []);
  const pillToActive = useCallback(() => {
    movePill(navRef.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`) ?? null);
  }, [active, movePill]);

  useEffect(() => {
    pillToActive();
    window.addEventListener("resize", pillToActive);
    document.fonts?.ready.then(pillToActive);
    return () => window.removeEventListener("resize", pillToActive);
  }, [pillToActive]);

  // Mobile menu: scroll lock, Escape to close, keep focus inside.
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("menu-open");
    const menu = menuRef.current;
    menu?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && menu) {
        const focusable = menu.querySelectorAll<HTMLElement>("a[href], button");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("menu-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Close the mobile menu if the viewport grows to desktop.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 80rem)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <ScrollProgress />
      <header className="header-in fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-3 sm:pt-3">
        <div
          className={`mx-auto flex h-14 max-w-[96rem] items-center gap-3 rounded-2xl border pl-3 pr-2 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-4 ${
            scrolled
              ? "border-line bg-ink-2/80 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.9)] backdrop-blur-xl"
              : "border-line/60 bg-ink-2/35 backdrop-blur-md"
          }`}
        >
          <a href="#home" className="roll-trigger flex shrink-0 items-center gap-3" aria-label="Sayan Mahata, back to top">
            <span className="grid h-8 w-8 place-items-center rounded-full border border-line-strong font-serif text-[0.85rem] font-semibold tracking-wide text-beige">
              {site.initials}
            </span>
            <span className="roll text-[0.95rem] font-bold uppercase tracking-[-0.01em] text-cream" aria-hidden="true">
              <span>{site.name}</span>
              <span className="text-beige">Portfolio</span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden flex-1 justify-center xl:flex">
            <ul ref={navRef} className="relative flex items-center" onMouseLeave={pillToActive}>
              <span
                ref={pillRef}
                aria-hidden="true"
                className="absolute inset-y-0 left-0 rounded-full bg-ink-4/90 opacity-0 transition-[transform,width,opacity] duration-500 ease-[var(--ease-editorial)]"
              />
              {navItems.map((item, i) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id} data-nav-item style={{ "--i": i } as CSSProperties}>
                    <a
                      href={`#${item.id}`}
                      data-nav={item.id}
                      onMouseEnter={(e) => movePill(e.currentTarget)}
                      onFocus={(e) => movePill(e.currentTarget)}
                      onBlur={pillToActive}
                      aria-current={isActive ? "true" : undefined}
                      className={`roll-trigger relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.9rem] font-medium transition-colors duration-300 hover:text-cream ${
                        isActive ? "text-cream" : "text-cream/65"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1 w-1 rounded-full bg-accent transition-[opacity,transform] duration-300 ${
                          isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                        }`}
                      />
                      <span className="roll">
                        <span>{item.label}</span>
                        <span aria-hidden="true">{item.label}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-3 xl:ml-0">
            {/* Contact card, as in the reference: avatar + name + availability */}
            <p className="hidden items-center gap-3 min-[90rem]:flex">
              <Avatar size={40} className="rounded-xl" />
              <span className="leading-tight">
                <span className="flex items-center gap-1.5 text-[0.9rem] font-semibold text-cream">
                  Contact {site.firstName} <StatusDot />
                </span>
                <span className="block text-[0.8rem] text-muted">Open to internships</span>
              </span>
            </p>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                openBooking();
              }}
              aria-haspopup="dialog"
              className="roll-trigger glow-border hidden items-center gap-1.5 rounded-xl px-4 py-2.5 text-[0.85rem] font-semibold text-cream transition-colors duration-300 sm:inline-flex"
            >
              <span className="roll">
                <span>Let&apos;s talk</span>
                <span aria-hidden="true">Let&apos;s talk</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 place-items-center rounded-xl border border-line-strong text-beige transition-colors hover:bg-beige hover:text-ink xl:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Open menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!open}
        className="fixed inset-0 z-[70] overflow-y-auto bg-ink surface xl:hidden"
      >
        <div className="container-x flex min-h-full flex-col pb-10">
          <div className="flex h-[var(--header-h)] items-center justify-between">
            <span className="label text-beige">Menu</span>
            <button
              type="button"
              onClick={close}
              className="grid h-10 w-10 place-items-center rounded-xl border border-line-strong text-beige hover:bg-beige hover:text-ink"
            >
              <Close className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-4 flex-1">
            <ol className="space-y-1">
              {navItems.map((item, i) => (
                <li key={item.id} className="border-b border-line">
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === item.id ? "true" : undefined}
                    className="group flex items-baseline gap-4 py-3"
                  >
                    <span className="label w-7 text-accent-ink">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className={`font-display text-[clamp(2.2rem,9vw,3.5rem)] uppercase leading-none transition-colors group-hover:text-cream ${
                        active === item.id ? "text-cream" : "text-beige/70"
                      }`}
                    >
                      {item.label}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
            <p className="label flex items-center gap-2.5 text-beige">
              {site.availability} <StatusDot />
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <SocialIcons />
              <button
                type="button"
                aria-haspopup="dialog"
                className={buttonClass("outline", "px-5 py-3")}
                onClick={() => {
                  setOpen(false);
                  openBooking();
                }}
              >
                Let&apos;s talk <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a href={site.resumeUrl} download className={buttonClass("primary", "px-5 py-3")} onClick={() => setOpen(false)}>
                <Download className="h-4 w-4" aria-hidden="true" /> Resume
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function StatusDot() {
  return (
    <span className="relative inline-flex h-2 w-2" aria-hidden="true">
      <span className="ping-soft absolute inset-0 rounded-full bg-accent" />
      <span className="relative h-2 w-2 rounded-full bg-accent" />
    </span>
  );
}

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // Progress through the page itself; the landing intro's pinned scroll doesn't count.
      const max = document.documentElement.scrollHeight - window.innerHeight - intro.len;
      const p = max > 0 ? Math.max(0, window.scrollY - intro.len) / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[55] h-[2px]" aria-hidden="true">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
    </div>
  );
}
