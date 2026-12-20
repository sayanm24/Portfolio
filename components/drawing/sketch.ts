/**
 * The drawing on the guy's sketchbook: a pencil sketch of a cherry tree by a
 * lake with mountains and a crescent moon, stored as strokes in page space
 * (s: left→right, t: bottom→top, both 0..1) so it can be drawn stroke by stroke.
 */

export type Stroke = { pts: [number, number][]; w: number };

function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSketch(): Stroke[] {
  const r = mulberry(77);
  const strokes: Stroke[] = [];
  const line = (pts: [number, number][], w = 1) => strokes.push({ pts, w });
  const jitter = (a: [number, number], b: [number, number], n = 6, amp = 0.004): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n;
      return [a[0] + (b[0] - a[0]) * k + (r() - 0.5) * amp, a[1] + (b[1] - a[1]) * k + (r() - 0.5) * amp];
    });

  // Ground / shore line.
  line(jitter([0.06, 0.22], [0.94, 0.2], 10), 1.2);
  // Mountains on the right.
  const mt: [number, number][] = [[0.48, 0.24]];
  let x = 0.48;
  while (x < 0.95) {
    x += 0.03 + r() * 0.05;
    mt.push([x, 0.25 + r() * 0.14 * (x < 0.8 ? 1 : 0.7)]);
  }
  line(mt, 0.9);
  // Lake ripples.
  for (let i = 0; i < 7; i++) {
    const y = 0.17 - i * 0.018;
    const s = 0.5 + r() * 0.2;
    line(jitter([s, y], [s + 0.12 + r() * 0.15, y], 3, 0.002), 0.6);
  }
  // Moon.
  const moon: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const a = -1.2 + (i / 12) * 2.6;
    moon.push([0.82 + Math.cos(a) * 0.045, 0.8 + Math.sin(a) * 0.06]);
  }
  line(moon, 1);
  // Trunk.
  line(jitter([0.26, 0.21], [0.3, 0.5], 8, 0.006), 1.6);
  line(jitter([0.33, 0.21], [0.33, 0.5], 8, 0.006), 1.6);
  // Branches, recursive.
  function branch(x0: number, y0: number, ang: number, len: number, depth: number) {
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    line(jitter([x0, y0], [x1, y1], 4, 0.004), Math.max(0.5, 1.4 - depth * 0.3));
    if (depth >= 3) return;
    const n = 2 + (r() < 0.4 ? 1 : 0);
    for (let k = 0; k < n; k++) branch(x1, y1, ang + (k - (n - 1) / 2) * 0.55 + (r() - 0.5) * 0.3, len * 0.66, depth + 1);
  }
  branch(0.31, 0.5, 1.57 - 0.55, 0.14, 0);
  branch(0.31, 0.5, 1.57 + 0.5, 0.13, 0);
  branch(0.31, 0.5, 1.57, 0.12, 1);
  // Blossom canopy: little scribble loops.
  for (let i = 0; i < 34; i++) {
    const a = r() * Math.PI;
    const rr = 0.1 + r() * 0.16;
    const cx = 0.31 + Math.cos(a) * rr * 1.25;
    const cy = 0.58 + Math.sin(a) * rr * 0.9;
    const loop: [number, number][] = [];
    const s = 0.018 + r() * 0.02;
    for (let k = 0; k <= 9; k++) {
      const b = (k / 9) * Math.PI * 2.2;
      loop.push([cx + Math.cos(b) * s, cy + Math.sin(b) * s * 0.8]);
    }
    line(loop, 0.7);
  }
  // Falling petals.
  for (let i = 0; i < 6; i++) {
    const px = 0.45 + r() * 0.3;
    const py = 0.35 + r() * 0.3;
    line([[px, py], [px + 0.01, py - 0.008], [px + 0.002, py - 0.014]], 0.6);
  }
  return strokes;
}

export function strokeLengths(strokes: Stroke[]) {
  return strokes.map((s) => {
    let L = 0;
    for (let i = 1; i < s.pts.length; i++) L += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]);
    return L;
  });
}
