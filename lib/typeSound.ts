/**
 * Typewriter key-strike one-shots cut from /sounds/typewriter.mp3 (a long recording of typing).
 * The file is decoded once, individual key hits are found by onset detection, and `playKey()` plays
 * a random hit (short, faded tail, slight pitch variation). Browsers keep audio locked until the
 * visitor's first click / tap / key press, so nothing loads or plays before that gesture.
 */
type Hit = { start: number; dur: number };

let ctx: AudioContext | null = null;
let buffer: AudioBuffer | null = null;
let hits: Hit[] = [];
let loading = false;
let armed = false;

function findHits(buf: AudioBuffer): Hit[] {
  const data = buf.getChannelData(0);
  const rate = buf.sampleRate;
  const win = Math.round(rate * 0.004); // 4 ms energy windows
  const n = Math.floor(data.length / win);
  const env = new Float32Array(n);
  let max = 0;
  for (let w = 0; w < n; w++) {
    let s = 0;
    for (let j = w * win; j < (w + 1) * win; j++) s += data[j] * data[j];
    env[w] = Math.sqrt(s / win);
    if (env[w] > max) max = env[w];
  }
  const out: Hit[] = [];
  const minGap = Math.round(0.07 / 0.004); // at least 70 ms between hits
  let lastOnset = -minGap;
  for (let w = 3; w < n && out.length < 60; w++) {
    const before = (env[w - 1] + env[w - 2] + env[w - 3]) / 3;
    if (env[w] > max * 0.22 && env[w] > before * 2.5 && w - lastOnset >= minGap) {
      lastOnset = w;
      out.push({ start: Math.max(0, (w - 1) * win) / rate, dur: 0.11 });
    }
  }
  return out;
}

function load() {
  if (loading || typeof window === "undefined") return;
  loading = true;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new Ctx();
  fetch("/sounds/typewriter.mp3")
    .then((r) => r.arrayBuffer())
    .then((b) => ctx!.decodeAudioData(b))
    .then((buf) => {
      buffer = buf;
      hits = findHits(buf);
      if (!hits.length) {
        // No clear onsets: fall back to evenly spaced short slices.
        for (let t = 0.05; t < Math.min(buf.duration, 20) && hits.length < 40; t += 0.4) hits.push({ start: t, dur: 0.1 });
      }
    })
    .catch(() => {});
}

/** Call once from any component that wants key sounds; loads the sound after the first user gesture. */
export function armTypeSound() {
  if (armed || typeof window === "undefined") return;
  armed = true;
  const unlock = () => {
    load();
    ctx?.resume().catch(() => {});
  };
  const evs = ["pointerdown", "keydown", "touchend"] as const;
  evs.forEach((e) => window.addEventListener(e, unlock, { capture: true, passive: true }));
}

let lastPlay = 0;

/** Plays one typewriter key strike (throttled so bursts don't turn into noise). */
export function playKey(volume = 0.35) {
  if (!ctx || !buffer || !hits.length || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (now - lastPlay < 0.045) return;
  lastPlay = now;
  const hit = hits[(Math.random() * hits.length) | 0];
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = 0.94 + Math.random() * 0.14;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.setValueAtTime(volume, now + hit.dur * 0.6);
  gain.gain.linearRampToValueAtTime(0, now + hit.dur);
  src.connect(gain).connect(ctx.destination);
  src.start(now, hit.start, hit.dur + 0.01);
}
