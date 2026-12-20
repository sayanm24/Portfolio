"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { intro, isIntroActive } from "@/lib/intro";
import { registerFrozenRange, unregisterFrozenRange } from "@/lib/scrollFreeze";
import { SIL_ANCHORS, SIL_H, SIL_PATH, SIL_W } from "./silhouettePath";

/**
 * Scroll-driven landing intro (desktop, motion allowed). Draws on one fixed canvas above the
 * pinned hero, then hands over to the real hero:
 *   load    morse "HELLO" types itself (bright red), its bars fold into the word HELLO
 *   scroll  HELLO lifts away → morse "MYSELF / SAYAN MAHATA" types → bars fold into the words
 *           → pen tool traces the portrait outline → black fill → MYSELF breaks into 24 blocks
 *           → the light canvas leaves in 6 columns, uncovering the hero → ribbons sweep in
 *           → disc + photo replace the silhouette → the name slides into the hero layout
 *           → the hero's own entrance plays (scrubbed) → header and rail return.
 * Scrolling back up reverses everything.
 */

const RED = "#ee1d12";
const PEN = "#d1412f";
const BEIGE: [number, number, number] = [220, 196, 163];
const LIGHT_T = "#eeebe7";
const LIGHT_B = "#dad6d0";

const CODE: Record<string, string> = { A: ".-", E: ".", F: "..-.", H: "....", L: ".-..", M: "--", N: "-.", O: "---", S: "...", T: "-", Y: "-.--" };

/** Intro progress (0 → 1 over the pinned scroll) at which each beat happens. */
const P = {
  helloOut: [0, 0.055],
  m2: [0.05, 0.25],
  m2Word: [0.255, 0.355],
  trace: [0.37, 0.5],
  fill: [0.5, 0.525],
  shatter: [0.545, 0.6],
  cols: [0.6, 0.69],
  ribbon: [0.665, 0.77],
  // The name settles into the hero layout first, over the black silhouette; only then
  // do the disc and photo reveal.
  name: [0.72, 0.83],
  disc: [0.83, 0.89],
  photo: [0.85, 0.93],
  hero: [0.84, 0.985],
  chrome: [0.94, 1],
} as const;

/** Seconds after load for the autoplayed opening. */
/** Sprite slots in /sounds/typewriter-keys.mp3, and how far ahead (s) HELLO strikes are scheduled. */
const KEY_SLOTS = 12;
const LOOK = 0.05;

const A = { m1: 0.45, step: 0.1, lgap: 0.13, word: 2.35, wordStag: 0.11, wordDur: 0.62, dot: 3.2, hint: 3.5 };

// ── easing ───────────────────────────────────────────────────────
const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eOutCubic = (k: number) => 1 - Math.pow(1 - k, 3);
const eInCubic = (k: number) => k * k * k;
const eInOutCubic = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eInOutExpo = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? Math.pow(2, 20 * k - 10) / 2 : (2 - Math.pow(2, -20 * k + 10)) / 2);
const eInOutSine = (k: number) => -(Math.cos(Math.PI * k) - 1) / 2;
const eOutBack = (k: number) => 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2);
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** First and last SIL_PATH points inside the photo (the path continues below it, y > SIL_H). */
const SIL_INSIDE: [number, number] = (() => {
  const n = SIL_PATH.length / 2;
  let a = 0;
  let b = n - 1;
  while (a < n - 1 && SIL_PATH[a * 2 + 1] > SIL_H) a++;
  while (b > a && SIL_PATH[b * 2 + 1] > SIL_H) b--;
  return [a, b];
})();

type Sym = { x: number; w: number; y: number; g: number; t: number };
type Group = { x0: number; x1: number; y: number; line: number };
type Morse = { syms: Sym[]; groups: Group[]; mu: number };
type Letter = { x: number; w: number };
type Word = { text: string; x: number; base: number; cap: number; size: number; letters: Letter[]; width: number };
type Box = { x: number; base: number; w: number; cap: number };

function morseLayout(lines: { text: string; y: number }[], cx: number, mu: number): Morse {
  const syms: Sym[] = [];
  const groups: Group[] = [];
  lines.forEach((line, li) => {
    const row: Sym[] = [];
    let x = 0;
    for (const ch of line.text) {
      if (ch === " ") {
        x += 4 * mu; // 3u letter gap already added → 7u word gap
        continue;
      }
      const g = groups.length;
      groups.push({ x0: 0, x1: 0, y: line.y, line: li });
      for (const s of CODE[ch]) {
        const w = (s === "." ? 1 : 3) * mu;
        row.push({ x, w, y: line.y, g, t: 0 });
        x += w + mu;
      }
      x += 2 * mu;
    }
    const off = Math.round(cx - (x - 3 * mu) / 2);
    row.forEach((s) => syms.push({ ...s, x: s.x + off }));
  });
  for (const g of groups) {
    g.x0 = Infinity;
    g.x1 = -Infinity;
  }
  for (const s of syms) {
    const g = groups[s.g];
    g.x0 = Math.min(g.x0, s.x);
    g.x1 = Math.max(g.x1, s.x + s.w);
  }
  return { syms, groups, mu };
}

/** Assign each symbol a time (or progress) with letter and word/line pauses, scaled into [a, b]. */
function schedule(m: Morse, texts: string[], a: number, b: number, lgap: number, wgap: number) {
  const breaks = new Set<number>(); // group index after which a word or line ends
  let gi = -1;
  texts.forEach((txt) => {
    for (let i = 0; i < txt.length; i++) {
      if (txt[i] === " ") continue;
      gi++;
      if (i === txt.length - 1 || txt[i + 1] === " ") breaks.add(gi);
    }
  });
  let t = 0;
  m.syms.forEach((s, i) => {
    if (i > 0 && m.syms[i - 1].g !== s.g) t += breaks.has(m.syms[i - 1].g) ? wgap : lgap;
    s.t = t;
    t += 1;
  });
  const span = Math.max(1e-6, t - 1);
  m.syms.forEach((s) => (s.t = a + (s.t / span) * (b - a)));
}

export function IntroOverlay() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const soundOn = useRef(true);
  const audio = useRef<{ ctx: AudioContext; bufs: AudioBuffer[] } | null>(null);
  const [sound, setSound] = useState(true);

  // Measure the intro length before MotionProvider builds its ScrollTriggers.
  useLayoutEffect(() => {
    if (!isIntroActive()) return;
    intro.active = true;
    const pin = rootRef.current?.closest(".intro-pin") as HTMLElement | null;
    const home = document.getElementById("home");
    const measure = () => {
      if (pin && home) {
        // Below xl the hero is taller than one screen, so size the pin from its real height
        // (the CSS fallback assumes the desktop hero: min(100svh, 1040px)).
        pin.style.height = `calc(var(--intro-screens, 6.5) * 100svh + ${home.offsetHeight}px)`;
        intro.len = Math.max(0, pin.offsetHeight - home.offsetHeight);
      }
      // The background camera holds still while the intro scrubs (see lib/scrollFreeze).
      registerFrozenRange("landing-intro", 0, intro.len);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      unregisterFrozenRange("landing-intro");
    };
  }, []);

  useEffect(() => {
    if (!isIntroActive()) return;
    const root = rootRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const html = document.documentElement;
    const home = document.getElementById("home")!;
    const disc = home.querySelector<HTMLElement>("[data-hero-in='circle']");
    const portraitEl = home.querySelector<HTMLElement>("[data-hero-in='portrait']");
    const h1 = document.getElementById("hero-name");
    if (!portraitEl || !h1) return;

    // "Home" / back-to-top links land on the hero, not on the start of the intro.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#home"]');
      if (!a) return;
      e.preventDefault();
      window.scrollTo({ top: intro.len, behavior: "smooth" });
    };
    document.addEventListener("click", onClick, true);

    // ── offscreen canvases ──
    const silC = document.createElement("canvas");
    const EXT = 260; // silhouette continues below the photo's bottom edge
    const myC = document.createElement("canvas");
    const myX = myC.getContext("2d")!;
    const portrait = new Image();
    portrait.src = "/images/sayan-portrait.png";

    let anton = "Anton, Impact, sans-serif";
    let inter = "Inter, system-ui, sans-serif";
    let serif = "serif";
    let serifWeight = "600";
    let ready = false;
    let destroyed = false;
    let raf = 0;
    let t0 = 0;
    let lastNow = 0;
    let p = 0;
    let prevP = 0;
    let prevTa = 0;
    let dpr = 1;
    let vw = 0;
    let vh = 0;
    let S = 1;
    // geometry
    let R = { x: 0, y: 0, w: 0, h: 0 };
    let M1: Morse, M2: Morse;
    let hello: Word, myself: Word, name: Word;
    let dot = { x: 0, y: 0, r: 0 };
    let heroLines: Box[] = [];
    const NAME_LETTERS = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11];
    // Desktop: the photo stands on the screen's bottom edge, so the silhouette (and its traced
    // outline) runs on below it. Stacked phone/tablet hero: the name and text sit under the
    // photo, so both stop at the photo's bottom edge.
    const silToEdge = () => R.y + R.h >= vh - 24;

    const word = (text: string, size: number, x: number, base: number, family = anton): Word => {
      ctx.font = `${size}px ${family}`;
      const width = ctx.measureText(text).width;
      const cap = ctx.measureText("H").actualBoundingBoxAscent;
      const letters = [...text].map((_, i) => {
        const a = ctx.measureText(text.slice(0, i)).width;
        return { x: x + a, w: ctx.measureText(text[i]).width };
      });
      return { text, x, base, cap, size, letters, width };
    };

    const layout = () => {
      // The overlay's real box: innerWidth includes the scrollbar, which would stretch the
      // canvas and shift everything drawn on it off the DOM (the silhouette vs the photo).
      vw = root.clientWidth || document.documentElement.clientWidth;
      vh = root.clientHeight || document.documentElement.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      // Portrait screens (phones) scale from a narrower reference so type and morse stay legible.
      S = vw < vh ? Math.min(vh / 1080, vw / 1000) : Math.min(vh / 1080, vw / 1920);

      // Portrait box (sticky, so it's fixed on screen during the intro). Ignore transforms.
      const r = portraitEl.getBoundingClientRect();
      R = { x: r.left, y: r.top, w: r.width, h: r.height };

      // HELLO
      let hs = 330 * S;
      let probe = word("HELLO", hs, 0, 0);
      const dotR = 24 * S;
      const fitW = probe.width + 16 * S + dotR * 2;
      if (fitW > vw * 0.86) {
        hs *= (vw * 0.86) / fitW;
        probe = word("HELLO", hs, 0, 0);
      }
      const blockW = probe.width + 16 * S + dotR * 2;
      const hx = vw / 2 - blockW / 2;
      const hcy = vh / 2 + 10 * S;
      hello = word("HELLO", hs, hx, hcy + probe.cap / 2);
      dot = { x: hx + probe.width + 16 * S + dotR, y: hello.base - dotR, r: dotR };
      const mu = 13 * S;
      M1 = morseLayout([{ text: "HELLO", y: hcy }], vw / 2, mu);
      schedule(M1, ["HELLO"], A.m1, A.m1 + 15 * A.step + 4 * A.lgap, A.lgap / A.step, A.lgap / A.step);

      // Name sits across the silhouette's shoulders, sized from the portrait.
      let ns = 0.316 * R.h;
      ctx.font = `${ns}px ${anton}`;
      const nw = ctx.measureText("SAYAN MAHATA").width;
      if (nw > vw * 0.9) ns *= (vw * 0.9) / nw;
      const nProbe = word("SAYAN MAHATA", ns, 0, 0);
      const nBase = R.y + 0.772 * R.h;
      name = word("SAYAN MAHATA", ns, R.x + R.w / 2 - nProbe.width / 2, nBase);
      const ms = (ns * 96) / 250;
      const mProbe = word("MYSELF", ms, 0, 0);
      myself = word("MYSELF", ms, name.x + ns * 0.024, nBase - name.cap - (26 / 250) * ns);
      const l2 = myself.base - mProbe.cap - 100 * S;
      // "SAYAN MAHATA" is 99 units of morse wide. When that doesn't fit (phones), break it
      // into three rows (MYSELF / SAYAN / MAHATA; MYSELF is the widest at 59 units).
      if (99 * mu <= vw * 0.9) {
        M2 = morseLayout(
          [
            { text: "MYSELF", y: l2 - 60 * S },
            { text: "SAYAN MAHATA", y: l2 },
          ],
          vw / 2,
          mu,
        );
      } else {
        const mu2 = Math.min((vw * 0.86) / 59, Math.max(mu, 9));
        const gap = mu2 * 4.2;
        M2 = morseLayout(
          [
            { text: "MYSELF", y: l2 - 2 * gap },
            { text: "SAYAN", y: l2 - gap },
            { text: "MAHATA", y: l2 },
          ],
          vw / 2,
          mu2,
        );
      }
      schedule(M2, ["MYSELF", "SAYAN MAHATA"], P.m2[0], P.m2[1], 1.4, 3);

      // Where the hero's serif name lines sit (cap box per line).
      const cs = getComputedStyle(h1);
      serif = cs.fontFamily;
      serifWeight = cs.fontWeight;
      ctx.font = `${serifWeight} ${cs.fontSize} ${serif}`;
      const serifCap = ctx.measureText("S").actualBoundingBoxAscent;
      heroLines = [...h1.querySelectorAll<HTMLElement>(":scope > span.block")].map((line) => {
        const chars = line.querySelectorAll<HTMLElement>("[data-hero-char]");
        const a = (chars[0] ?? line).getBoundingClientRect();
        const b = (chars[chars.length - 1] ?? line).getBoundingClientRect();
        const probeEl = document.createElement("span");
        probeEl.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
        line.appendChild(probeEl);
        const base = probeEl.getBoundingClientRect().top;
        probeEl.remove();
        return { x: a.left, w: b.right - a.left, base, cap: serifCap };
      });

      // MYSELF pre-rendered for the shatter
      myC.width = Math.round(vw * dpr);
      myC.height = Math.round(vh * dpr);
      myX.setTransform(dpr, 0, 0, dpr, 0, 0);
      myX.clearRect(0, 0, vw, vh);
      myX.font = `${myself.size}px ${anton}`;
      myX.fillStyle = "#151211";
      myX.fillText("MYSELF", myself.x, myself.base);
    };

    const buildSilhouette = () => {
      silC.width = SIL_W;
      silC.height = SIL_H + EXT;
      const s = silC.getContext("2d")!;
      // Drawn at small offsets so the black shape is ~2px larger than the photo all round:
      // no soft edge of the photo can peek out around it.
      for (const [dx, dy] of [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2], [-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]])
        s.drawImage(portrait, dx, dy, SIL_W, SIL_H);
      s.drawImage(silC, 0, SIL_H - 2, SIL_W, 1, 0, SIL_H - 1, SIL_W, EXT + 1); // stretch the last row down
      s.globalCompositeOperation = "source-in";
      s.fillStyle = "#0d0c0c";
      s.fillRect(0, 0, silC.width, silC.height);
    };

    // ── sound ──
    /** One key strike. `delay` (s) schedules it on the audio clock so it lands on the frame its bar appears. */
    const playKey = (heavy = false, delay = 0) => {
      const a = audio.current;
      if (!soundOn.current || !a || a.bufs.length < KEY_SLOTS || a.ctx.state !== "running") return;
      const src = a.ctx.createBufferSource();
      src.buffer = a.bufs[heavy ? KEY_SLOTS - 1 - ((Math.random() * 2) | 0) : (Math.random() * (KEY_SLOTS - 2)) | 0];
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      const g = a.ctx.createGain();
      g.gain.value = heavy ? 0.85 : 0.5 + Math.random() * 0.15;
      src.connect(g).connect(a.ctx.destination);
      // Compensate the output latency so the click is heard, not just started, when the bar shows.
      const lat = a.ctx.outputLatency || a.ctx.baseLatency || 0;
      src.start(Math.max(a.ctx.currentTime, a.ctx.currentTime + delay - lat));
    };

    // ── drawing helpers ──
    const light = (x: number, w: number, dy: number) => {
      const g = ctx.createLinearGradient(0, dy, 0, dy + vh);
      g.addColorStop(0, LIGHT_T);
      g.addColorStop(1, LIGHT_B);
      ctx.fillStyle = g;
      ctx.fillRect(x, dy, w, vh);
    };
    /** Blood red with a black fade over the bottom ~18% of the caps; `toBeige` blends to the hero colour. */
    const bloodFill = (base: number, cap: number, toBeige = 0) => {
      const g = ctx.createLinearGradient(0, base - cap, 0, base);
      const mix = (c: [number, number, number]) =>
        `rgb(${Math.round(lerp(c[0], BEIGE[0], toBeige))},${Math.round(lerp(c[1], BEIGE[1], toBeige))},${Math.round(lerp(c[2], BEIGE[2], toBeige))})`;
      g.addColorStop(0, mix([150, 8, 8]));
      g.addColorStop(0.5, mix([138, 3, 3]));
      g.addColorStop(0.81, mix([122, 2, 2]));
      g.addColorStop(1, mix([8, 0, 0]));
      return g;
    };
    const lerpColor = (a: [number, number, number], b: [number, number, number], k: number) =>
      `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;

    /** Morse bars of group g fold into letter box L (k: 0 bars → 1 letter). Returns letter alpha. */
    const morph = (m: Morse, g: number, L: Letter, w: Word, k: number, shown: (s: Sym) => boolean) => {
      const grp = m.groups[g];
      const km = eInOutCubic(clamp(k / 0.68));
      const barA = 1 - prog(k, 0.58, 1);
      if (barA > 0) {
        ctx.fillStyle = lerpColor([238, 29, 18], [138, 3, 3], km);
        ctx.globalAlpha = barA;
        const gw = Math.max(1, grp.x1 - grp.x0);
        for (const s of m.syms) {
          if (s.g !== g || !shown(s)) continue;
          const f0 = (s.x - grp.x0) / gw;
          const f1 = (s.x + s.w - grp.x0) / gw;
          const x = lerp(s.x, L.x + f0 * L.w, km);
          const x1 = lerp(s.x + s.w, L.x + f1 * L.w, km);
          const top = lerp(s.y - m.mu / 2, w.base - w.cap, km);
          const bot = lerp(s.y + m.mu / 2, w.base, km);
          ctx.fillRect(x, top, x1 - x, bot - top);
        }
        ctx.globalAlpha = 1;
      }
      return prog(k, 0.5, 0.92);
    };

    const drawMorseRaw = (m: Morse, shown: (s: Sym) => boolean, skipGroup: (g: number) => boolean, caretOn: boolean) => {
      ctx.fillStyle = RED;
      let last: Sym | null = null;
      for (const s of m.syms) {
        if (!shown(s)) continue;
        last = s;
        if (skipGroup(s.g)) continue;
        ctx.fillRect(s.x, s.y - m.mu / 2, s.w, m.mu);
      }
      if (caretOn) {
        const ref = last ?? m.syms[0];
        const x = last ? last.x + last.w + m.mu : ref.x - m.mu;
        ctx.fillRect(x, ref.y - m.mu * 1.3, Math.max(2, 3 * S), m.mu * 2.6);
      }
    };

    const tracePath = (k: number, alpha: number) => {
      const sx = R.w / SIL_W;
      const sy = R.h / SIL_H;
      // Stacked hero: the photo doesn't reach the screen edge, so trace only the part inside it.
      const [i0, i1] = silToEdge() ? [0, SIL_PATH.length / 2 - 1] : SIL_INSIDE;
      const upto = i0 + k * (i1 - i0);
      const iMax = Math.floor(upto);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = PEN;
      ctx.lineWidth = Math.max(1.5, 2.2 * S);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(R.x + SIL_PATH[i0 * 2] * sx, R.y + SIL_PATH[i0 * 2 + 1] * sy);
      for (let i = i0 + 1; i <= iMax; i++) ctx.lineTo(R.x + SIL_PATH[i * 2] * sx, R.y + SIL_PATH[i * 2 + 1] * sy);
      let tip: [number, number] = [R.x + SIL_PATH[iMax * 2] * sx, R.y + SIL_PATH[iMax * 2 + 1] * sy];
      if (iMax < i1) {
        const f = upto - iMax;
        tip = [
          R.x + lerp(SIL_PATH[iMax * 2], SIL_PATH[iMax * 2 + 2], f) * sx,
          R.y + lerp(SIL_PATH[iMax * 2 + 1], SIL_PATH[iMax * 2 + 3], f) * sy,
        ];
        ctx.lineTo(tip[0], tip[1]);
      }
      ctx.stroke();
      const sq = Math.max(5, 7 * S);
      let count = 0;
      ctx.lineWidth = 1.3;
      for (const ai of SIL_ANCHORS) {
        if (ai < i0) continue;
        if (ai > upto) break;
        count++;
        const x = R.x + SIL_PATH[ai * 2] * sx;
        const y = R.y + SIL_PATH[ai * 2 + 1] * sy;
        ctx.fillStyle = "#fff";
        ctx.fillRect(x - sq / 2, y - sq / 2, sq, sq);
        ctx.strokeRect(x - sq / 2, y - sq / 2, sq, sq);
      }
      ctx.restore();
      return { tip, count };
    };

    const pill = (x: number, y: number, text: string, bg: string, fg: string) => {
      ctx.font = `600 ${Math.max(10, 12 * S)}px ${inter}`;
      const w = ctx.measureText(text).width + 14 * S;
      const h = 21 * S;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textBaseline = "middle";
      ctx.fillText(text, x + 7 * S, y + h / 2 + 0.5);
      ctx.textBaseline = "alphabetic";
    };

    const penIcon = (x: number, y: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(S * 1.1, S * 1.1);
      ctx.rotate(-0.7);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-7, -15);
      ctx.lineTo(-4.5, -24);
      ctx.lineTo(4.5, -24);
      ctx.lineTo(7, -15);
      ctx.closePath();
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = "#111";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -11);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -13, 2.2, 0, 7);
      ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.fillRect(-5.5, -32, 11, 7);
      ctx.restore();
      pill(x + 16 * S, y + 8 * S, "Pen  P", "#111", "#fff");
    };

    const drawSilhouette = (fromY: number, alpha: number) => {
      if (alpha <= 0) return;
      const h = (R.h * (SIL_H + EXT)) / SIL_H;
      ctx.save();
      ctx.globalAlpha = alpha;
      const toEdge = silToEdge();
      const clipB = toEdge ? vh : R.y + R.h;
      ctx.beginPath();
      ctx.rect(0, fromY, vw, Math.max(0, clipB - fromY));
      ctx.clip();
      ctx.drawImage(silC, R.x, R.y, R.w, h);
      const bottom = R.y + h;
      if (toEdge && bottom < vh) ctx.drawImage(silC, 0, silC.height - 1, silC.width, 1, R.x, bottom - 1, R.w, vh - bottom + 1);
      ctx.restore();
    };

    // ── DOM handover ──
    let lastChrome = -1;
    const setDom = (q: number) => {
      intro.ribbon = eInOutSine(prog(q, P.ribbon[0], P.ribbon[1]));
      const dk = prog(q, P.disc[0], P.disc[1]);
      if (disc) {
        disc.style.opacity = String(clamp(dk * 2.2));
        disc.style.scale = String(lerp(0.55, 1, Math.max(0, eOutBack(dk))));
      }
      portraitEl.style.opacity = q >= P.photo[0] ? "1" : "0";
      h1.style.opacity = String(eInOutSine(prog(q, P.name[1] - 0.025, P.name[1] + 0.01)));
      const tl = intro.heroTl;
      if (tl) tl.progress(eInOutSine(prog(q, P.hero[0], P.hero[1])));
      const ch = Math.round(prog(q, P.chrome[0], P.chrome[1]) * 100) / 100;
      if (ch !== lastChrome) {
        html.style.setProperty("--intro-chrome", String(ch));
        html.dataset.introChrome = ch >= 1 ? "on" : "off";
        lastChrome = ch;
      }
      root.classList.toggle("is-done", q >= 0.999);
    };

    // ── frame ──
    const draw = (ta: number, q: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // 1 · light canvas, leaving in 6 columns (even columns up, odd down)
      const cw = vw / 6;
      for (let i = 0; i < 6; i++) {
        const k = eInOutExpo(prog(q, P.cols[0] + i * 0.012, P.cols[0] + i * 0.012 + 0.03));
        if (k >= 1) continue;
        const dir = i % 2 === 0 ? -1 : 1;
        const dy = dir * k * vh * 1.02;
        light(Math.floor(i * cw), Math.ceil(cw) + 1, dy);
        if (k > 0) {
          ctx.fillStyle = RED;
          ctx.globalAlpha = Math.sin(Math.PI * k);
          ctx.fillRect(Math.floor(i * cw), dir < 0 ? dy + vh - 2 : dy, Math.ceil(cw), 2);
          ctx.globalAlpha = 1;
        }
      }

      // 2 · HELLO (autoplay) — exits on the first bit of scroll
      if (q < P.helloOut[1] + 0.001) {
        const typed = (s: Sym) => ta >= s.t;
        const groupK = (g: number) => prog(ta, A.word + g * A.wordStag, A.word + g * A.wordStag + A.wordDur);
        const exitK = (i: number) => eInCubic(prog(q, P.helloOut[0] + i * 0.005, P.helloOut[0] + i * 0.005 + 0.03));
        const typing = ta >= A.m1 - 0.35 && ta < A.word;
        const blink = Math.floor(ta * 2.6) % 2 === 0;
        drawMorseRaw(M1, typed, (g) => groupK(g) > 0, typing && (ta < M1.syms[M1.syms.length - 1].t + 0.1 || blink));
        for (let g = 0; g < 5; g++) {
          const k = groupK(g);
          if (k <= 0) continue;
          const ek = exitK(g);
          ctx.save();
          ctx.globalAlpha = 1 - ek;
          ctx.translate(0, -ek * 220 * S);
          if (ek > 0) ctx.filter = `blur(${(ek * 14).toFixed(1)}px)`;
          const la = morph(M1, g, hello.letters[g], hello, k, typed);
          if (la > 0) {
            ctx.globalAlpha = la * (1 - ek);
            ctx.font = `${hello.size}px ${anton}`;
            ctx.fillStyle = bloodFill(hello.base, hello.cap);
            ctx.fillText("HELLO"[g], hello.letters[g].x, hello.base);
          }
          ctx.restore();
        }
        const dk = prog(ta, A.dot, A.dot + 0.32);
        if (dk > 0) {
          const ek = exitK(5);
          ctx.save();
          ctx.globalAlpha = 1 - ek;
          ctx.fillStyle = RED;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y - ek * 220 * S, dot.r * Math.max(0, eOutBack(dk)), 0, 7);
          ctx.fill();
          ctx.restore();
        }
      }

      // 3 · black silhouette (fill, then fades out over the photo, no scan line)
      const fill = eOutCubic(prog(q, P.fill[0], P.fill[1]));
      const reveal = eInOutSine(prog(q, P.photo[0], P.photo[1]));
      drawSilhouette(0, fill * (1 - reveal));

      // 4 · morse MYSELF / SAYAN MAHATA → words
      if (q >= P.m2[0] && q < P.name[1] + 0.02) {
        const shown = (s: Sym) => q >= s.t;
        const groups = M2.groups.length;
        const span = P.m2Word[1] - P.m2Word[0];
        const dur = span * 0.45;
        const stag = (span - dur) / (groups - 1);
        const gk = (g: number) => prog(q, P.m2Word[0] + g * stag, P.m2Word[0] + g * stag + dur);
        const typing = q < P.m2Word[0];
        drawMorseRaw(M2, shown, (g) => gk(g) > 0, typing);

        // name move into the hero layout (MAHATA first, SAYAN rises above it)
        const nk = prog(q, P.name[0], P.name[1]);
        const fadeOut = 1 - prog(q, P.name[1] - 0.025, P.name[1] + 0.01);
        for (let g = 0; g < groups; g++) {
          const k = gk(g);
          if (k <= 0) continue;
          if (g < 6) {
            // MYSELF — ink, until it shatters
            if (q >= P.shatter[0]) continue;
            const la = morph(M2, g, myself.letters[g], myself, k, shown);
            if (la > 0) {
              ctx.globalAlpha = la;
              ctx.font = `${myself.size}px ${anton}`;
              ctx.fillStyle = "#151211";
              ctx.fillText("MYSELF"[g], myself.letters[g].x, myself.base);
              ctx.globalAlpha = 1;
            }
            continue;
          }
          const li = NAME_LETTERS[g - 6];
          if (nk > 0) continue; // drawn as moving words below
          const la = morph(M2, g, name.letters[li], name, k, shown);
          if (la > 0) {
            ctx.globalAlpha = la;
            ctx.font = `${name.size}px ${anton}`;
            ctx.fillStyle = bloodFill(name.base, name.cap);
            ctx.fillText("SAYAN MAHATA"[li], name.letters[li].x, name.base);
            ctx.globalAlpha = 1;
          }
        }
        if (nk > 0 && fadeOut > 0 && heroLines.length === 2) {
          const words: [string, number, number, Box, [number, number]][] = [
            ["SAYAN", name.letters[0].x, name.letters[4].x + name.letters[4].w - name.letters[0].x, heroLines[0], [0.28, 1]],
            ["MAHATA", name.letters[6].x, name.letters[11].x + name.letters[11].w - name.letters[6].x, heroLines[1], [0, 0.66]],
          ];
          for (const [txt, x, w, to, win] of words) {
            const kr = prog(nk, win[0], win[1]);
            const ky = eOutCubic(kr);
            const kx = eInOutCubic(kr);
            const sx = lerp(1, to.w / w, ky);
            const sy = lerp(1, to.cap / name.cap, ky);
            const px = lerp(x, to.x, kx);
            const pb = lerp(name.base, to.base, ky);
            ctx.save();
            ctx.globalAlpha = fadeOut;
            ctx.translate(px, pb);
            ctx.scale(sx, sy);
            ctx.font = `${name.size}px ${anton}`;
            ctx.fillStyle = bloodFill(0, name.cap, eInOutSine(prog(nk, 0.15, 0.85)));
            ctx.fillText(txt, 0, 0);
            ctx.restore();
          }
        }
      }

      // 5 · MYSELF breaks into 24 blocks
      if (q >= P.shatter[0] && q < P.shatter[1] + 0.01) {
        const k0 = prog(q, P.shatter[0], P.shatter[1]);
        const bx = myself.x - 4 * S;
        const by = myself.base - myself.cap - 8 * S;
        const bw = myself.width + 12 * S;
        const bh = myself.cap + 16 * S;
        for (let r = 0; r < 4; r++)
          for (let c = 0; c < 6; c++) {
            const i = r * 6 + c;
            const delay = hash(i + 7) * 0.3;
            const k = eInCubic(prog(k0, delay, delay + 0.7));
            if (k >= 1) continue;
            const w = bw / 6;
            const h = bh / 4;
            const x = bx + c * w;
            const y = by + r * h;
            const ang = Math.atan2(y + h / 2 - (by + bh / 2), x + w / 2 - (bx + bw * 0.35)) + (hash(i) - 0.5) * 0.9;
            const dist = (260 + hash(i + 3) * 520) * S;
            ctx.save();
            ctx.globalAlpha = 1 - prog(k, 0.35, 1);
            ctx.translate(x + w / 2 + Math.cos(ang) * dist * k, y + h / 2 + Math.sin(ang) * dist * k + 140 * S * k * k);
            ctx.rotate((hash(i + 11) - 0.5) * 4 * k);
            ctx.scale(1 - 0.4 * k, 1 - 0.4 * k);
            ctx.drawImage(myC, x * dpr, y * dpr, w * dpr, h * dpr, -w / 2, -h / 2, w, h);
            ctx.restore();
          }
      }

      // 6 · pen trace (on top)
      const trk = eInOutSine(prog(q, P.trace[0], P.trace[1]));
      const pathA = 1 - prog(q, P.fill[1] + 0.01, P.fill[1] + 0.03);
      if (trk > 0 && pathA > 0) {
        const { tip } = tracePath(trk, pathA);
        ctx.globalAlpha = pathA;
        if (trk < 1) penIcon(tip[0], tip[1]);
        ctx.globalAlpha = 1;
      }
    };

    // ── loop ──
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!ready) return;
      if (!t0) t0 = now;
      const dt = Math.min(0.1, (now - (lastNow || now)) / 1000);
      lastNow = now;
      const ta = (now - t0) / 1000;
      const target = intro.len > 0 ? clamp(window.scrollY / intro.len) : 1;
      p += (target - p) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - p) < 0.0004) p = target;

      // typewriter keys as morse symbols appear
      // HELLO runs on a clock, so each strike is scheduled ahead on the audio clock for the exact
      // moment its bar is painted (next frame). MYSELF follows the scroll, so it plays at once.
      if (soundOn.current) {
        let n = 0;
        const fr = 1 / 60;
        const from = prevTa ? prevTa + LOOK : -1;
        for (const s of M1.syms) if (s.t > from && s.t <= ta + LOOK && n++ < 4) playKey(false, s.t - ta + fr);
        if (A.word > from && A.word <= ta + LOOK) playKey(true, A.word - ta + fr);
        if (p > prevP) for (const s of M2.syms) if (s.t > prevP && s.t <= p && n++ < 4) playKey();
      }
      prevTa = ta;
      prevP = p;

      if (hintRef.current) hintRef.current.style.opacity = String(ta > A.hint ? 1 - prog(p, 0, 0.02) : 0);
      // Track the photo's live on-screen box so the silhouette always sits exactly on it.
      const r = portraitEl.getBoundingClientRect();
      R = { x: r.left, y: r.top, w: r.width, h: r.height };
      setDom(p);
      if (p < 0.999) draw(ta, p);
    };

    const start = async () => {
      const cs = getComputedStyle(html);
      anton = `${cs.getPropertyValue("--font-anton").trim() || "Anton"}, Impact, sans-serif`;
      inter = `${cs.getPropertyValue("--font-inter").trim() || "Inter"}, system-ui, sans-serif`;
      try {
        await Promise.all([document.fonts.load(`100px ${anton}`), document.fonts.load(`600 20px ${inter}`), document.fonts.ready]);
      } catch {}
      if (!portrait.complete) await new Promise((r) => (portrait.onload = r));
      if (destroyed) return;
      buildSilhouette();
      layout();
      // Landing mid-intro (e.g. reload) skips the autoplayed opening.
      if (window.scrollY > 4) t0 = performance.now() - 6000;
      p = intro.len > 0 ? clamp(window.scrollY / intro.len) : 1;
      prevP = p;
      ready = true;
      root.classList.add("is-live");
    };

    const onResize = () => ready && layout();
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(frame);
    start();

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick, true);
      intro.ribbon = 1;
    };
  }, []);

  const loadAudio = () => {
    if (audio.current) return audio.current;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new Ctx();
    const a = { ctx: ac, bufs: [] as AudioBuffer[] };
    audio.current = a;
    // Key strikes cut from the user's typewriter recording: 10 light keys + 2 heavy, one per 0.5 s slot.
    // Each slot is trimmed to its first loud sample here, so decoder padding never delays the click.
    fetch("/sounds/typewriter-keys.mp3")
      .then((r) => r.arrayBuffer())
      .then((b) => ac.decodeAudioData(b))
      .then((buf) => {
        const d = buf.getChannelData(0);
        const sr = buf.sampleRate;
        const slot = Math.round(sr * 0.5);
        for (let k = 0; k < KEY_SLOTS; k++) {
          const s0 = k * slot;
          let on = s0;
          while (on < s0 + slot && Math.abs(d[on]) < 0.12) on++;
          on = Math.max(s0, on - Math.round(sr * 0.001));
          const len = Math.min(Math.round(sr * (k >= KEY_SLOTS - 2 ? 0.4 : 0.15)), buf.length - on);
          const hit = ac.createBuffer(1, len, sr);
          hit.copyToChannel(d.slice(on, on + len), 0);
          a.bufs.push(hit);
        }
      })
      .catch(() => {});
    return a;
  };

  // Sound is on by default. Browsers keep audio muted until the visitor's first click, tap or
  // key press, so the context is resumed on that first gesture.
  useEffect(() => {
    if (!isIntroActive()) return;
    const a = loadAudio();
    a.ctx.resume().catch(() => {});
    const unlock = () => {
      if (soundOn.current) a.ctx.resume().catch(() => {});
    };
    const evs = ["pointerdown", "keydown", "touchend"] as const;
    evs.forEach((e) => window.addEventListener(e, unlock, { capture: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, unlock, { capture: true }));
  }, []);

  const toggleSound = () => {
    const next = !soundOn.current;
    soundOn.current = next;
    setSound(next);
    if (next) loadAudio().ctx.resume().catch(() => {});
  };

  return (
    <div ref={rootRef} className="intro-overlay" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div ref={hintRef} className="intro-hint">
        <span className="intro-hint__mouse" />
        <span>Scroll</span>
      </div>
      <button type="button" className="intro-sound" aria-pressed={sound} aria-label="Typewriter sound" onClick={toggleSound} tabIndex={-1}>
        <span className="intro-sound__bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        Sound {sound ? "on" : "off"}
      </button>
    </div>
  );
}
