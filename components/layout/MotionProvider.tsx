"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { intro, isIntroActive } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * All page-level motion lives here so sections can stay server components.
 * Hooks used in markup:
 *   [data-hero-in]        hero intro (hidden by CSS until this runs, with a CSS fallback)
 *   [data-hero-letter]    giant PORTFOLIO letters (blur-in, blur-out on scroll)
 *   [data-hero-char] [data-hero-word]  hero copy split by SplitText (blur-in)
 *   [data-scramble]       text that decodes from random glyphs
 *   [data-odometer]       rolling-digit counters (ProjectStats)
 *   [data-reveal]         fade + rise on scroll
 *   [data-words] [data-word]  heading word slide-up
 *   [data-reveal-img]     clip-path image reveal
 *   [data-timeline-line]  timeline spine drawn with scroll
 *   [data-parallax]       gentle parallax (value = strength)
 */
export function MotionProvider() {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Hero intro: text resolves out of a blur ───────────────
        // Everything finishes before the 2.6s CSS fallback in globals.css kicks in.
        // With the landing intro on, this timeline is built paused and scrubbed by the intro
        // (components/intro), which reveals the disc, portrait and name itself.
        const introOn = isIntroActive();
        intro.active = introOn;
        const heroChars = gsap.utils
          .toArray<HTMLElement>("[data-hero-char]")
          .filter((el) => !(introOn && el.closest("#hero-name")));
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, paused: introOn });
        tl.fromTo(
          "[data-hero-letter]",
          { opacity: 0, yPercent: 28, scale: 1.12, filter: "blur(22px)" },
          {
            opacity: 1,
            yPercent: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 1.5,
            stagger: { each: 0.07, from: "center" },
            clearProps: "filter,scale",
          },
          0,
        )
          .fromTo(
            heroChars,
            { opacity: 0, yPercent: 60, rotate: 6, filter: "blur(10px)" },
            { opacity: 1, yPercent: 0, rotate: 0, filter: "blur(0px)", duration: 1, stagger: 0.035, clearProps: "filter" },
            0.5,
          )
          .fromTo(
            "[data-hero-in='side']",
            { opacity: 0, y: 24, filter: "blur(8px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, stagger: 0.06, clearProps: "filter" },
            0.65,
          )
          .fromTo(
            "[data-hero-word]",
            { opacity: 0, y: 10, filter: "blur(8px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.012, ease: "power2.out", clearProps: "filter" },
            0.8,
          );
        if (!introOn) {
          tl.fromTo("[data-hero-in='circle']", { opacity: 0, scale: 0.75 }, { opacity: 1, scale: 1, duration: 1.4 }, 0.15).fromTo(
            "[data-hero-in='portrait']",
            { opacity: 0, y: 60 },
            { opacity: 1, y: 0, duration: 1.3 },
            0.3,
          );
        }
        intro.heroTl = introOn ? tl : null;

        // GSAP now owns the hero's visibility, so switch off the CSS safety-net animation
        // (its fill would otherwise pin opacity to 1 and flatten the hover replays below).
        document.documentElement.classList.add("hero-motion");

        // Role line decodes from random glyphs into the real text.
        const glyphs = "▪/\\<>_-+*#01{}";
        const scrambles = new Map<HTMLElement, string>();
        const scramble = (el: HTMLElement, duration: number) => {
          const final = scrambles.get(el)!;
          const state = { p: 0 };
          return gsap.to(state, {
            p: 1,
            duration,
            ease: "power1.inOut",
            onUpdate: () => {
              const shown = Math.floor(state.p * final.length);
              let out = final.slice(0, shown);
              for (let i = shown; i < final.length; i++) {
                out += final[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
              }
              el.textContent = out;
            },
            onComplete: () => {
              el.textContent = final;
            },
          });
        };
        gsap.utils.toArray<HTMLElement>("[data-scramble]").forEach((el) => {
          scrambles.set(el, el.textContent ?? "");
          tl.add(scramble(el, 1.3), 0.8);
        });

        // ── Hero hover replays (mouse/trackpad only) ──────────────
        // Big type re-forms letter by letter as the cursor passes over it; paragraphs replay
        // their word cascade; the role line re-decodes. Enabled once the intro has finished.
        const cleanups: (() => void)[] = [];
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const on = (el: Element, fn: () => void) => {
            el.addEventListener("mouseenter", fn);
            cleanups.push(() => el.removeEventListener("mouseenter", fn));
          };
          const ready = () => tl.progress() === 1;

          gsap.utils.toArray<HTMLElement>("[data-hero-letter]").forEach((el) =>
            on(el, () => {
              if (!ready() || gsap.isTweening(el)) return;
              gsap.fromTo(
                el,
                { opacity: 0.35, yPercent: 14, scale: 1.08, filter: "blur(16px)" },
                { opacity: 1, yPercent: 0, scale: 1, filter: "blur(0px)", duration: 1.1, ease: "expo.out", clearProps: "filter,scale" },
              );
            }),
          );
          gsap.utils.toArray<HTMLElement>("[data-hero-char]").forEach((el) =>
            on(el, () => {
              if (!ready() || gsap.isTweening(el)) return;
              gsap.fromTo(
                el,
                { opacity: 0.2, yPercent: 35, rotate: 6, filter: "blur(8px)" },
                { opacity: 1, yPercent: 0, rotate: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out", clearProps: "filter" },
              );
            }),
          );
          gsap.utils.toArray<HTMLElement>("p:has(> [aria-hidden] > [data-hero-word])").forEach((p) => {
            const words = p.querySelectorAll("[data-hero-word]");
            let running: gsap.core.Tween | null = null;
            on(p, () => {
              if (!ready() || running?.isActive()) return;
              running = gsap.fromTo(
                words,
                { opacity: 0, y: 8, filter: "blur(6px)" },
                { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.015, ease: "power2.out", clearProps: "filter" },
              );
            });
          });
          scrambles.forEach((_, el) => {
            let running: gsap.core.Tween | null = null;
            on(el, () => {
              if (!ready() || running?.isActive()) return;
              running = scramble(el, 0.9);
            });
          });
        }

        // Scrolling away: portrait drifts slower than the page; the giant word lifts and blurs out.
        // Starts once the intro (if any) has released the pinned hero.
        const heroAway = {
          start: () => intro.len,
          end: () => intro.len + (document.getElementById("home")?.offsetHeight ?? window.innerHeight),
          scrub: true,
          invalidateOnRefresh: true,
        };
        gsap.to("[data-hero-in='portrait']", { yPercent: 8, ease: "none", scrollTrigger: heroAway });
        gsap.to("[data-hero-giant]", {
          yPercent: -18,
          opacity: 0.35,
          filter: "blur(14px)",
          ease: "none",
          scrollTrigger: { ...heroAway },
        });

        // ── Odometer counters ─────────────────────────────────────
        gsap.utils.toArray<HTMLElement>("[data-odometer]").forEach((counter) => {
          const strips = counter.querySelectorAll<HTMLElement>("[data-odo-strip]");
          gsap.set(strips, { "--p": 0 });
          ScrollTrigger.create({
            trigger: counter,
            start: "top 88%",
            once: true,
            onEnter: () =>
              strips.forEach((strip, i) => {
                gsap.to(strip, {
                  "--p": Number(strip.style.getPropertyValue("--to")),
                  duration: 2.2 + i * 0.35,
                  ease: "expo.out",
                  delay: 0.15,
                });
              }),
          });
        });

        // ── Scroll reveals ────────────────────────────────────────
        gsap.set("[data-reveal]", { opacity: 0, y: 36 });
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 90%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, overwrite: true }),
        });

        gsap.utils.toArray<HTMLElement>("[data-words]").forEach((heading) => {
          gsap.from(heading.querySelectorAll("[data-word]"), {
            yPercent: 110,
            duration: 1,
            ease: "expo.out",
            stagger: 0.06,
            scrollTrigger: { trigger: heading, start: "top 88%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal-img]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.3,
              ease: "expo.inOut",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-timeline-line]").forEach((line) => {
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              transformOrigin: "top center",
              scrollTrigger: { trigger: line.parentElement, start: "top 75%", end: "bottom 60%", scrub: 0.6 },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const strength = Number(el.dataset.parallax) || 10;
          gsap.fromTo(
            el,
            { yPercent: strength },
            {
              yPercent: -strength,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        // Fonts can change heights after load; keep trigger positions accurate.
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          cleanups.forEach((fn) => fn());
          document.documentElement.classList.remove("hero-motion");
          intro.heroTl = null;
        };
      });

      return () => mm.revert();
    },
  );

  return null;
}
