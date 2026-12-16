"use client";

import { useEffect, useRef } from "react";
import { effectiveScroll, frozenTotal } from "@/lib/scrollFreeze";
import { intro } from "@/lib/intro";

/**
 * Site-wide 3D scroll background: twisting "silk" ribbons of thin lines (beige/gold, with a
 * fainter burgundy one behind) plus a field of drifting dust, modelled in real 3D and drawn
 * with a hand-rolled perspective camera on one fixed 2D canvas behind all content.
 *
 * - Page scroll drives the camera: it orbits (yaw/pitch/roll) and dollies in and out across
 *   the whole page, and the dust flies past, so scrolling feels like moving through the scene.
 * - Lines are split into chunks shaded by depth (nearer = brighter, thicker).
 * - Pauses when the tab is hidden; for prefers-reduced-motion it draws one still frame with a
 *   fixed camera.
 * - Capped at ~40fps and 1.5× pixel ratio; fewer lines on small screens.
 */
type Ribbon = {
  lines: number;
  color: [number, number, number];
  alpha: number;
  /** Ribbon thickness (world units) */
  width: number;
  amp: number;
  freq: number;
  speed: number;
  twist: number;
  /** Centre-line height at the left and right ends (world units, +y is down) */
  y0: number;
  y1: number;
  /** Base depth offset */
  z: number;
  phase: number;
};

const ribbons: Ribbon[] = [
  { lines: 22, color: [167, 53, 45], alpha: 0.2, width: 0.42, amp: 0.3, freq: 0.7, speed: 0.12, twist: 1.4, y0: -0.45, y1: 0.55, z: 0.7, phase: 2.1 },
  { lines: 46, color: [214, 176, 122], alpha: 0.5, width: 0.55, amp: 0.36, freq: 0.55, speed: 0.18, twist: 1.9, y0: 0.85, y1: -0.75, z: 0, phase: 0 },
];

const POINTS = 140; // samples along each line
const CHUNKS = 10; // depth-shaded pieces per line
const DUST = 110;
const DUST_DEPTH = 7;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export function WaveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let time = 0;
    // Scroll is "effective" scroll: pinned (frozen) ranges registered in lib/scrollFreeze don't move the camera.
    let scroll = effectiveScroll(window.scrollY);
    let smoothScroll = scroll;
    let rawMaxScroll = 1;
    let maxScroll = 1;

    const px = new Float32Array(POINTS);
    const py = new Float32Array(POINTS);
    const pz = new Float32Array(POINTS);

    const dust = Array.from({ length: DUST }, () => ({
      x: (Math.random() * 2 - 1) * 3.2,
      y: (Math.random() * 2 - 1) * 2,
      z: Math.random() * DUST_DEPTH,
      s: 0.6 + Math.random() * 1.2,
    }));

    // Camera state, rebuilt each frame
    let cy = 1, sy = 0, cp = 1, sp = 0, cr = 1, sr = 0, dist = 2.4, focal = 1;
    let ox = 0, oy = 0, oz = 0; // projected output of `project`

    const project = (x: number, y: number, z: number) => {
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      oz = z2 + dist;
      const k = focal / oz;
      ox = w / 2 + (x1 * cr - y2 * sr) * k;
      oy = h / 2 + (x1 * sr + y2 * cr) * k;
    };

    const measure = () => {
      rawMaxScroll = document.documentElement.scrollHeight - window.innerHeight;
      maxScroll = Math.max(1, rawMaxScroll - frozenTotal());
    };
    // Frozen ranges are (re)registered on ScrollTrigger refresh, which may not change the page height.
    const sync = () => {
      scroll = effectiveScroll(window.scrollY);
      maxScroll = Math.max(1, rawMaxScroll - frozenTotal());
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measure();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // Intro reveal: ribbons sweep in line by line from the left (1 = fully drawn).
      const reveal = intro.ribbon;
      if (reveal <= 0) return;

      // --- Camera, driven by scroll progress through the whole page ---
      const p = reduce.matches ? 0 : clamp(smoothScroll / maxScroll, 0, 1);
      const breathe = reduce.matches ? 0 : Math.sin(time * 0.25) * 0.03;
      const yaw = Math.sin(p * Math.PI * 2) * 0.6 + (p - 0.5) * 0.5 + breathe;
      const pitch = Math.sin(p * Math.PI * 3) * 0.28;
      const roll = (p - 0.5) * 0.35 + Math.sin(p * Math.PI * 4) * 0.05;
      dist = 2.4 - Math.sin(p * Math.PI) * 0.5;
      cy = Math.cos(yaw); sy = Math.sin(yaw);
      cp = Math.cos(pitch); sp = Math.sin(pitch);
      cr = Math.cos(roll); sr = Math.sin(roll);
      focal = 2.4 * h * 0.5; // at rest, y ∈ [-1, 1] spans the viewport height

      const span = (w / h) * 1.35 + 0.9; // ribbon overflows the sides even when rotated
      const lineScale = w < 640 ? 0.6 : 1;
      const scrollPhase = smoothScroll * 0.0008;

      // --- Ribbons ---
      for (const r of ribbons) {
        const t = time * r.speed + r.phase + scrollPhase;
        const lines = Math.max(8, Math.round(r.lines * lineScale));
        for (let i = 0; i < lines; i++) {
          const k = i / (lines - 1) - 0.5; // -0.5 … 0.5 across the ribbon
          const edge = 0.35 + Math.abs(k) * 1.3; // edges catch the light, like folded silk

          for (let j = 0; j < POINTS; j++) {
            const u = (j / (POINTS - 1)) * 2 - 1; // -1 … 1 along the ribbon
            const X = u * span;
            const cY =
              r.y0 + (r.y1 - r.y0) * (u + 1) * 0.5 +
              Math.sin(u * Math.PI * r.freq * 2 + t) * r.amp +
              Math.sin(u * Math.PI * 1.6 - t * 0.7) * r.amp * 0.35;
            const cZ = r.z + Math.cos(u * Math.PI * r.freq * 1.3 + t * 0.8) * 0.5;
            // True 3D twist: each line's offset rotates around the ribbon's length
            const th = u * Math.PI * r.twist + t * 1.3 + k * 0.6;
            const off = k * r.width;
            project(X, cY + off * Math.cos(th), cZ + off * Math.sin(th));
            px[j] = ox;
            py[j] = oy;
            pz[j] = oz;
          }

          const lineReveal = reveal >= 1 ? 1 : clamp(reveal * 1.7 - (i / lines) * 0.7, 0, 1);
          const drawTo = Math.round((POINTS - 1) * (1 - Math.pow(1 - lineReveal, 3)));
          const per = Math.ceil((POINTS - 1) / CHUNKS);
          for (let c = 0; c < drawTo; c += per) {
            const end = Math.min(drawTo, c + per);
            let zSum = 0;
            let started = false;
            ctx.beginPath();
            for (let j = c; j <= end; j++) {
              if (pz[j] < 0.25) {
                started = false; // behind the camera: break the line
                continue;
              }
              zSum += pz[j];
              if (!started) {
                ctx.moveTo(px[j], py[j]);
                started = true;
              } else ctx.lineTo(px[j], py[j]);
            }
            const zAvg = zSum / (end - c + 1) || dist;
            const near = clamp(dist / zAvg, 0.35, 1.8);
            ctx.strokeStyle = `rgba(${r.color[0]},${r.color[1]},${r.color[2]},${clamp(r.alpha * edge * near, 0, 0.9).toFixed(3)})`;
            ctx.lineWidth = clamp(0.8 * near, 0.4, 1.6);
            ctx.stroke();
          }
        }
      }

      // --- Dust: flies toward the camera as you scroll ---
      const travel = p * 14 + time * 0.08;
      ctx.fillStyle = "rgb(214,176,122)";
      for (const d of dust) {
        const rel = (((d.z - travel) % DUST_DEPTH) + DUST_DEPTH) % DUST_DEPTH; // 0 … depth
        project(d.x, d.y, rel - 1.6);
        if (oz < 0.3) continue;
        // Fade in at the far end and out near the camera so wrapping never pops
        const fade = Math.min(rel / 1.2, (DUST_DEPTH - rel) / 1.5, 1);
        const near = dist / oz;
        const size = clamp(d.s * near, 0.4, 3.2);
        ctx.globalAlpha = clamp(0.5 * fade * Math.min(near, 1.4), 0, 0.7) * reveal;
        ctx.fillRect(ox - size / 2, oy - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 25) return; // ~40fps cap
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;
      sync();
      smoothScroll += (scroll - smoothScroll) * 0.08;
      draw();
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) {
        sync();
        smoothScroll = scroll;
        draw();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onScroll = () => {
      sync();
      if (reduce.matches) {
        smoothScroll = scroll;
        draw();
      }
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    const onResize = () => {
      resize();
      draw();
    };

    // Page height changes as images/fonts load and sections expand
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    resize();
    start();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
