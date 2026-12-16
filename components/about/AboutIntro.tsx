"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { registerFrozenRange, unregisterFrozenRange } from "@/lib/scrollFreeze";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** "ABOUT ME" in morse, one group per letter ("/" = word gap). */
const WORD = [
  { ch: "A", code: ".-" },
  { ch: "B", code: "-..." },
  { ch: "O", code: "---" },
  { ch: "U", code: "..-" },
  { ch: "T", code: "-" },
  { ch: " ", code: "/" },
  { ch: "M", code: "--" },
  { ch: "E", code: "." },
];

const FULL = "(prefers-reduced-motion: no-preference)";
const FREEZE_ID = "about-intro";

/** Electron orbit for icon i: 4 tilted planes shared round-robin, icons on a plane spread evenly in phase. Angles in radians. */
const orbitFor = (i: number, n: number) => {
  const plane = i % 4;
  const onPlane = Math.ceil((n - plane) / 4) || 1;
  return {
    inc: [1.08, 1.22, 0.96, 1.3][plane],
    rot: [-0.44, 0.52, 1.22, -1.05][plane],
    phase: (Math.floor(i / 4) * 2 * Math.PI) / onPlane + plane * 0.7,
    speed: [0.75, -0.62, 0.88, -0.7][plane],
    radius: [1.0, 1.12, 0.94, 1.06][plane],
  };
};

const headerBottom = () => document.querySelector("header")?.getBoundingClientRect().bottom ?? 80;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);


function MorseMarks({ code }: { code: string }) {
  if (code === "/") {
    return <span className="mx-[0.1em] inline-block h-[0.34em] w-[0.035em] rotate-[20deg] bg-beige/35" />;
  }
  return (
    // Thin flat bars (short = dot, long = dash) in blood red, darkening ~15% toward the bottom.
    <span className="inline-flex items-center gap-[0.07em]">
      {code.split("").map((c, i) => (
        <span
          key={i}
          className={`inline-block h-[0.075em] bg-[linear-gradient(180deg,#8a0b0b_0%,#8a0b0b_45%,#750909_100%)] ${c === "." ? "w-[0.13em]" : "w-[0.42em]"}`}
        />
      ))}
    </span>
  );
}

/** Small morse overlay for the "About me" label (decoded on scroll below 64rem). Hidden unless animated. */
export function LabelMorse() {
  return (
    <span
      aria-hidden="true"
      data-about-label-morse
      className="pointer-events-none invisible absolute left-0 top-1/2 flex -translate-y-1/2 items-center gap-[0.3em] whitespace-nowrap text-[1.5em]"
    >
      {WORD.map(({ code }, i) => (
        <span key={i} className="inline-flex">
          <MorseMarks code={code} />
        </span>
      ))}
    </span>
  );
}

type Box = { x: number; y: number; w: number; h: number };
type Measure = {
  lw: number;
  lh: number;
  pcx: number;
  pcy: number;
  pw: number;
  atomScale: number;
  ww: number;
  wh: number;
  corner: { x: number; y: number; s: number };
  label: { x: number; y: number; s: number };
  groupOffsets: number[];
  targets: { x: number; y: number; s: number }[];
};

function fullIntro(section: HTMLElement, layer: HTMLElement) {
  const one = <T extends Element = HTMLElement>(s: string) => section.querySelector<T>(s);
  const all = <T extends Element = HTMLElement>(s: string) => Array.from(section.querySelectorAll<T>(s));

  const word = layer.querySelector<HTMLElement>("[data-intro-word]");
  const groups = Array.from(layer.querySelectorAll<HTMLElement>("[data-intro-group]"));
  const letters = Array.from(layer.querySelectorAll<HTMLElement>("[data-intro-letter]"));
  const morses = Array.from(layer.querySelectorAll<HTMLElement>("[data-intro-morse]"));
  const orbs = Array.from(layer.querySelectorAll<HTMLElement>("[data-intro-orb]"));
  const stagger = Math.min(0.05, 0.35 / Math.max(1, orbs.length - 1));
  const orbits = orbs.map((_, i) => orbitFor(i, orbs.length));
  const col = one("[data-about-col]");
  const grid = col?.parentElement;
  const portrait = one("[data-about-portrait]");
  const photo = one("[data-about-photo]");
  const ring = one("[data-about-ring]");
  const pill = one("[data-about-pill]");
  const dl = one("dl");
  const label = one("[data-about-label]");
  const labelRow = one("[data-about-labelrow]");
  const headWords = all("[data-about-word]");
  const paragraphs = all("p[data-about-reveal]").filter((p) => p !== labelRow);
  const factTexts = all("[data-about-fact-text]");
  const realIcons = all<HTMLElement | SVGElement>("[data-about-icon]");
  const whatIDo = one("[data-about-whatido]");
  const track = section.parentElement?.matches("[data-about-track]") ? section.parentElement : null;
  if (!word || !col || !grid || !portrait || !photo || !ring || !pill || !dl || !label || !labelRow || !whatIDo || !track) return;

  // What fades in on handoff: the fact svg itself, or the glyph inside a "What I do" chip
  // (the chip has a CSS transition on all properties, so its own opacity is left alone).
  const fadeIcons = realIcons.map((el) => (el instanceof SVGElement ? el : ((el.firstElementChild as SVGElement | null) ?? el)));
  // Elements whose transforms would skew measurements (ours + MotionProvider's reveal on the cards).
  const neutral = [portrait, labelRow, whatIDo, ...realIcons.map((el) => el.closest("li")).filter((li): li is HTMLLIElement => !!li)];

  // ── Measurement (layer coordinates), cached until the next ScrollTrigger refresh ──
  let m: Measure | null = null;
  const measure = (): Measure => {
    const saved = neutral.map((el) => el.style.transform);
    neutral.forEach((el) => (el.style.transform = "none"));
    const base = layer.getBoundingClientRect();
    const rel = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    };
    // The left column is sticky: measure inside it relative to its natural (unstuck) slot at the grid's top.
    const colBox = rel(col);
    const gridTop = rel(grid).y;
    // Only when the column is actually sticky (desktop); in the single-column mobile grid it already sits in its slot.
    const sticky = getComputedStyle(col).position === "sticky";
    const natural = (el: Element): Box => {
      const r = rel(el);
      return sticky && col.contains(el) ? { ...r, y: r.y - colBox.y + gridTop } : r;
    };

    const lw = layer.offsetWidth;
    const lh = layer.offsetHeight;
    const p = natural(portrait);
    const ww = word.offsetWidth;
    const wh = word.offsetHeight;
    const wordFont = parseFloat(getComputedStyle(word).fontSize) || 1;
    const labelBox = rel(label);
    const labelFont = parseFloat(getComputedStyle(label).fontSize) || 12;
    const labelScale = labelFont / wordFont;

    // Morse layout: groups spaced by their morse widths, centred as a whole.
    const gap = wordFont * 0.3;
    const mws = morses.map((el) => el.offsetWidth);
    const total = mws.reduce((a, b) => a + b, 0) + gap * (mws.length - 1);
    let acc = -total / 2;
    const groupOffsets = groups.map((g, i) => {
      const morseCenter = acc + mws[i] / 2;
      acc += mws[i] + gap;
      return morseCenter - (g.offsetLeft + g.offsetWidth / 2 - ww / 2);
    });

    const targets = realIcons.map((el) => {
      const r = natural(el);
      return { x: r.x + r.w / 2, y: r.y + r.h / 2, s: el instanceof SVGElement ? r.w / 24 : r.w / 56 };
    });

    const cornerScale = 0.32;
    neutral.forEach((el, i) => (el.style.transform = saved[i]));
    return {
      lw,
      lh,
      pcx: p.x + p.w / 2,
      pcy: p.y + p.h / 2,
      pw: p.w,
      atomScale: Math.min(1, Math.max(0.3, Math.min((lh * 0.5) / (p.w || 1), (lw * 0.7) / (p.w || 1)))),
      ww,
      wh,
      corner: { x: rel(grid).x, y: Math.max(gridTop / 2 - (wh * cornerScale) / 2, headerBottom() + 20), s: cornerScale },
      label: { x: labelBox.x, y: labelBox.y + labelBox.h / 2 - (wh * labelScale) / 2, s: labelScale },
      groupOffsets,
      targets,
    };
  };
  const get = () => (m ??= measure());

  // ── Hold: a sticky section inside a track that is taller by the intro's scroll distance ──
  const dist = () => Math.round(window.innerHeight * 2.75);
  const sizeTrack = () => {
    track.style.height = `${section.offsetHeight + dist()}px`;
  };
  section.style.position = "sticky";
  section.style.top = "0px";
  sizeTrack();
  ScrollTrigger.addEventListener("refreshInit", sizeTrack);
  const invalidate = () => {
    m = null;
  };
  ScrollTrigger.addEventListener("refreshInit", invalidate);

  // ── Initial (hidden) states; reverted with the matchMedia context ──
  gsap.set(layer, { visibility: "visible" });
  gsap.set(col, { zIndex: 2 });
  gsap.set(word, { transformOrigin: "0 0" });
  gsap.set(letters, { opacity: 0, yPercent: 30 });
  gsap.set(photo, { opacity: 0, scale: 0.6 });
  gsap.set([ring, label, dl], { opacity: 0 });
  gsap.set(pill, { opacity: 0, y: 12 });
  gsap.set(labelRow, { opacity: 0, y: 20 });
  gsap.set(headWords, { yPercent: 110 });
  gsap.set(paragraphs, { opacity: 0, y: 36 });
  gsap.set(factTexts, { opacity: 0, y: 20 });
  gsap.set(fadeIcons, { opacity: 0 });
  gsap.set(orbs, { opacity: 0 });
  gsap.set(whatIDo, { opacity: 0, y: 40 });

  // ── Orbit ticker (time-based, independent of scroll) ──
  const st = { appear: 0, settle: 0 };
  let orbitTime = 0;
  let ticking = false;
  const lastZ: string[] = [];
  const lastBlur: string[] = [];

  const render = () => {
    const M = get();
    const cx = M.pcx + Number(gsap.getProperty(portrait, "x"));
    const cy = M.pcy + Number(gsap.getProperty(portrait, "y"));
    const ps = Number(gsap.getProperty(portrait, "scale"));
    const baseR = Math.min(M.pw * ps * 0.5 * 1.38, M.lw * 0.4);
    orbs.forEach((el, i) => {
      const o = orbits[i];
      const T = M.targets[i];
      if (!T) return;
      // Stagger fits inside settle 0→1 for any icon count, so every icon fully lands (and hands off) at settle = 1.
      const k = clamp01((st.settle - i * stagger) / (1 - stagger * (orbs.length - 1)));
      const ke = smooth(k);
      const r = baseR * o.radius * (1 - ke * 0.5);
      const th = o.phase + orbitTime * o.speed;
      const px = Math.cos(th) * r;
      const py0 = Math.sin(th) * r;
      const py = py0 * Math.cos(o.inc);
      const d = Math.sin(th) * Math.sin(o.inc); // depth, -1 (behind) … 1 (front)
      const ox = cx + px * Math.cos(o.rot) - py * Math.sin(o.rot);
      const oy = cy + px * Math.sin(o.rot) + py * Math.cos(o.rot);
      const depthScale = (0.9 + 0.25 * d) * (0.4 + 0.6 * st.appear);
      const hand = clamp01((k - 0.8) / 0.2);
      const x = ox + (T.x - ox) * ke;
      const y = oy + (T.y - oy) * ke;
      const s = depthScale + (T.s - depthScale) * ke;
      const op = (0.62 + 0.38 * d + (0.38 - 0.38 * d) * ke) * st.appear * (1 - hand);
      el.style.transform = `translate3d(${(x - 28).toFixed(2)}px,${(y - 28).toFixed(2)}px,0) scale(${s.toFixed(3)})`;
      el.style.opacity = op.toFixed(3);
      const blur = d < 0 ? (-d * 1.6 * (1 - ke)).toFixed(1) : "0.0";
      if (blur !== lastBlur[i]) {
        el.style.filter = blur === "0.0" ? "" : `blur(${blur}px)`;
        lastBlur[i] = blur;
      }
      const z = d > 0 || ke > 0.5 ? "3" : "1";
      if (z !== lastZ[i]) {
        el.style.zIndex = z;
        lastZ[i] = z;
      }
      const real = fadeIcons[i];
      if (real) real.style.opacity = hand.toFixed(3);
    });
  };
  const tick = (_t: number, dt: number) => {
    orbitTime += Math.min(dt, 100) / 1000;
    render();
  };
  const syncTicker = () => {
    const live = st.appear > 0 && st.settle < 1;
    if (live && !ticking) gsap.ticker.add(tick);
    else if (!live && ticking) gsap.ticker.remove(tick);
    ticking = live;
    if (!live) render(); // park: hidden before the atom, landed after settle
  };

  // ── Scrubbed timeline (durations are % of the pin) ──
  const register = (self: ScrollTrigger) => registerFrozenRange(FREEZE_ID, self.start, self.end);
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: syncTicker,
    scrollTrigger: {
      trigger: track,
      start: "top top",
      end: () => `+=${dist()}`,
      scrub: 0.8,
      invalidateOnRefresh: true,
      refreshPriority: 1,
      onRefresh: (self) => {
        register(self);
        syncTicker();
      },
    },
  });

  // 1. MORSE (0–15): groups contract from morse spacing to letter spacing while each decodes in turn.
  groups.forEach((g, i) => tl.fromTo(g, { x: () => get().groupOffsets[i] ?? 0 }, { x: 0, duration: 14, ease: "power1.inOut" }, 0));
  morses.forEach((el, i) => tl.to(el, { opacity: 0, scale: 0.6, duration: 2.5 }, 3 + i * 1.4));
  letters.forEach((el, i) => tl.to(el, { opacity: 1, yPercent: 0, duration: 2.5, ease: "power2.out" }, 3.6 + i * 1.4));

  // 2. CORNER (15–25): decoded word shrinks into the section's top-left corner.
  tl.fromTo(
    word,
    { x: () => (get().lw - get().ww) / 2, y: () => (get().lh - get().wh) / 2, scale: 1 },
    { x: () => get().corner.x, y: () => get().corner.y, scale: () => get().corner.s, duration: 10, ease: "power2.inOut" },
    15,
  );

  // 3. ATOM (20–40): portrait held at viewport centre, photo scales in, electrons appear.
  tl.fromTo(
    portrait,
    { x: () => get().lw / 2 - get().pcx, y: () => get().lh / 2 - get().pcy, scale: () => get().atomScale },
    { x: 0, y: 0, scale: 1, duration: 30, ease: "power2.inOut" },
    42,
  );
  tl.to(photo, { opacity: 1, scale: 1, duration: 12, ease: "power2.out" }, 20);
  tl.to(st, { appear: 1, duration: 12, ease: "power1.out" }, 23);

  // 4. SETTLE (40–75): portrait lands in its slot (above); orbits collapse and icons fly to their real slots.
  tl.to(dl, { opacity: 1, duration: 10 }, 46);
  tl.to(whatIDo, { opacity: 1, y: 0, duration: 14, ease: "power2.out" }, 56);
  tl.to(st, { settle: 1, duration: 30 }, 44);

  // 5. TEXT RETURNS (60–100)
  tl.to(labelRow, { opacity: 1, y: 0, duration: 8, ease: "power2.out" }, 60);
  tl.to(word, { x: () => get().label.x, y: () => get().label.y, scale: () => get().label.s, duration: 18, ease: "power2.inOut" }, 62);
  tl.to(word, { opacity: 0, duration: 4 }, 80);
  tl.to(label, { opacity: 1, duration: 4 }, 80);
  tl.to(headWords, { yPercent: 0, duration: 12, stagger: 3, ease: "power3.out" }, 66);
  tl.to(factTexts, { opacity: 1, y: 0, duration: 10, stagger: 3, ease: "power2.out" }, 72);
  tl.to(paragraphs, { opacity: 1, y: 0, duration: 12, stagger: 5, ease: "power2.out" }, 74);
  tl.to(ring, { opacity: 1, duration: 8 }, 86);
  tl.to(pill, { opacity: 1, y: 0, duration: 8, ease: "power2.out" }, 88);
  tl.set({}, {}, 100);

  if (tl.scrollTrigger) register(tl.scrollTrigger);
  syncTicker();
  // Triggers further down the page must account for the taller track.
  ScrollTrigger.refresh();

  return () => {
    gsap.ticker.remove(tick);
    ticking = false;
    ScrollTrigger.removeEventListener("refreshInit", invalidate);
    ScrollTrigger.removeEventListener("refreshInit", sizeTrack);
    track.style.height = section.style.position = section.style.top = "";
    unregisterFrozenRange(FREEZE_ID);
    orbs.forEach((el) => {
      el.style.transform = el.style.opacity = el.style.filter = el.style.zIndex = "";
    });
    fadeIcons.forEach((el) => (el.style.opacity = ""));
  };
}

/**
 * About intro. All widths (motion OK): pinned, scroll-scrubbed sequence — morse "ABOUT ME" decodes,
 * parks top-left; the portrait becomes a nucleus orbited by the 8 About icons; everything settles into the
 * real layout and the word hands off to the heading label. The pinned range is registered in lib/scrollFreeze
 * so the background doesn't scroll during it. Smaller screens: regular reveals + a short label decode.
 * Reduced motion: nothing. All overlays are aria-hidden; the real content stays in the DOM.
 */
export function AboutIntro({ icons }: { icons: ReactNode[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const layer = root.current;
    const section = layer?.closest("section");
    if (!layer || !section) return;
    const mm = gsap.matchMedia();
    mm.add(FULL, () => fullIntro(section, layer));
    return () => mm.revert();
  });

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0 h-screen">
      <div data-intro-word className="absolute left-0 top-0 z-[4] flex whitespace-nowrap font-display text-[clamp(2rem,9vw,8rem)] uppercase leading-none text-beige">
        {WORD.map(({ ch, code }, i) => (
          <span key={i} data-intro-group className="relative inline-block">
            <span data-intro-letter className="inline-block">
              {ch === " " ? " " : ch}
            </span>
            <span data-intro-morse className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center">
              <MorseMarks code={code} />
            </span>
          </span>
        ))}
      </div>
      {icons.map((icon, i) => (
        <span
          key={i}
          data-intro-orb
          className="absolute left-0 top-0 grid h-14 w-14 place-items-center rounded-full border border-accent bg-accent text-[#fffce6] opacity-0 will-change-transform [&>svg]:h-6 [&>svg]:w-6"
        >
          {icon}
        </span>
      ))}
    </div>
  );
}
