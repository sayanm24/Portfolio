import * as THREE from "three";

/**
 * Procedural cherry tree: curved, tapering branches (parallel-transport tubes),
 * a short gnarled trunk that splits into wide limbs, an umbrella canopy.
 * Every vertex knows its distance from the root (aBirth) so the tree can grow.
 */

export interface Branch {
  pts: THREE.Vector3[];
  radii: number[];
  dist: number[];
  level: number;
}
export interface Anchor {
  p: THREE.Vector3;
  out: THREE.Vector3;
  birth: number;
  level: number;
  tip: boolean;
}
export interface TreeData {
  branches: Branch[];
  anchors: Anchor[];
  maxDist: number;
  box: THREE.Box3;
  /** Largest horizontal distance from the trunk axis. */
  rXZ: number;
}

const LEN = [2.0, 2.45, 1.5, 0.92, 0.52, 0.28];
const KIDS: [number, number][] = [[5, 6], [5, 6], [4, 5], [3, 4], [2, 3]];
const T_RANGE: [number, number][] = [[0.55, 1], [0.3, 1], [0.22, 1], [0.2, 1], [0.25, 1]];
const ANGLE: [number, number][] = [[0.7, 0.95], [0.5, 0.85], [0.45, 0.8], [0.4, 0.75], [0.4, 0.75]];
const WANDER = [0.06, 0.14, 0.2, 0.24, 0.26, 0.26];

export function generateTree(rand: () => number, maxLevel: number, avoidAngle = 99, size = 1, lowLimb?: THREE.Vector3): TreeData {
  const branches: Branch[] = [];
  const anchors: Anchor[] = [];
  const rv = () => new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);

  function radiusAt(b: Branch, t: number) {
    const f = t * (b.pts.length - 1);
    const i = Math.min(b.pts.length - 2, Math.floor(f));
    return THREE.MathUtils.lerp(b.radii[i], b.radii[i + 1], f - i);
  }
  function sample(b: Branch, t: number) {
    const f = t * (b.pts.length - 1);
    const i = Math.min(b.pts.length - 2, Math.floor(f));
    const k = f - i;
    return {
      p: b.pts[i].clone().lerp(b.pts[i + 1], k),
      d: b.pts[i + 1].clone().sub(b.pts[i]).normalize(),
      dist: THREE.MathUtils.lerp(b.dist[i], b.dist[i + 1], k),
    };
  }

  function grow(start: THREE.Vector3, dir: THREE.Vector3, len: number, r0: number, level: number, dist0: number) {
    const steps = Math.max(2, Math.round(len / (level === 0 ? 0.22 : 0.2) / Math.sqrt(size)));
    const seg = len / steps;
    const pts = [start.clone()];
    const radii = [r0];
    const dist = [dist0];
    const d = dir.clone();
    const rEnd = level === 0 ? r0 * 0.62 : Math.max(0.006, r0 * 0.32);
    for (let i = 1; i <= steps; i++) {
      d.addScaledVector(rv(), WANDER[level]);
      const p = pts[i - 1];
      if (level === 0) d.y += 0.16;
      else if (level === 1) d.y += 0.05;
      else d.y -= 0.012 * (level - 2) * (i / steps);
      if (level >= 2 && p.y < 1.9 * size) d.y += 0.18 * (1.9 * size - p.y) / size; // no limbs dragging on the ground
      if (level >= 2) {
        // Spread the canopy outward like an umbrella.
        const out = new THREE.Vector3(p.x, 0, p.z);
        if (out.lengthSq() > 1e-4) d.addScaledVector(out.normalize(), 0.05);
      }
      d.normalize();
      pts.push(p.clone().addScaledVector(d, seg));
      const t = i / steps;
      radii.push(THREE.MathUtils.lerp(r0, rEnd, Math.pow(t, 0.8)));
      dist.push(dist0 + seg * i);
    }
    if (level === 0) {
      // Root flare.
      radii[0] *= 1.45;
      if (radii.length > 2) radii[1] *= 1.12;
    }
    const b: Branch = { pts, radii, dist, level };
    branches.push(b);

    if (level >= 3) {
      for (let i = 1; i < pts.length; i++) {
        const out = pts[i].clone().sub(new THREE.Vector3(0, pts[i].y * 0.35 + 1.2, 0)).normalize();
        anchors.push({ p: pts[i], out, birth: dist[i], level, tip: i === pts.length - 1 });
      }
    }
    if (level >= maxLevel) return;

    const [kMin, kMax] = KIDS[level];
    const kids = kMin + Math.floor(rand() * (kMax - kMin + 1));
    const [t0, t1] = T_RANGE[level];
    let az = rand() * Math.PI * 2;
    for (let k = 0; k < kids; k++) {
      const t = level === 0 ? t0 + (t1 - t0) * (k / Math.max(1, kids - 1)) * 0.9 + rand() * 0.05 : t0 + (t1 - t0) * ((k + rand() * 0.8) / kids);
      const s = sample(b, Math.min(1, t));
      az += 2.39996 + (rand() - 0.5) * 0.6; // golden angle
      const [aMin, aMax] = ANGLE[level];
      const ang = aMin + rand() * (aMax - aMin);
      const ref = Math.abs(s.d.y) < 0.95 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const u = new THREE.Vector3().crossVectors(s.d, ref).normalize();
      const w = new THREE.Vector3().crossVectors(s.d, u).normalize();
      const nd = s.d.clone().multiplyScalar(Math.cos(ang))
        .addScaledVector(u, Math.cos(az) * Math.sin(ang))
        .addScaledVector(w, Math.sin(az) * Math.sin(ang))
        .normalize();
      const childLen = LEN[level + 1] * size * (0.8 + rand() * 0.4) * (level === 0 ? 1 : 1 - t * 0.35);
      const childR = radiusAt(b, Math.min(1, t)) * (level === 0 ? 0.68 : 0.62);
      grow(s.p, nd, childLen, childR, level + 1, s.dist);
    }
  }

  grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.05, 1, 0.02).normalize(), LEN[0] * size, 0.3 * size, 0, 0);

  // An extra low limb reaching out over where the guy sits (frames the close shot).
  if (lowLimb) {
    const s0 = new THREE.Vector3(0, 1.45 * size, 0).addScaledVector(lowLimb, 0.1 * size);
    grow(s0, lowLimb.clone().setY(-0.05).normalize(), LEN[1] * size * 1.05, 0.15 * size, 1, 1.45 * size);
  }

  // Surface roots spreading from the base (kept clear of where the guy sits).
  const rootCount = 6;
  for (let k = 0; k < rootCount; k++) {
    const th = (k / rootCount) * Math.PI * 2 + rand() * 0.5;
    const da = Math.atan2(Math.sin(th - avoidAngle), Math.cos(th - avoidAngle));
    if (Math.abs(da) < 0.55) continue;
    const len = (0.8 + rand() * 0.7) * size;
    const pts: THREE.Vector3[] = [], radii: number[] = [], dist: number[] = [];
    const steps = 7;
    let az = th;
    let acc = 0;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      az += (rand() - 0.5) * 0.18;
      const r = 0.12 * size + s * len;
      const pt = new THREE.Vector3(Math.sin(az) * r, 0.42 * size * Math.pow(1 - s, 2.2) - 0.02 * s, Math.cos(az) * r);
      if (i) acc += pt.distanceTo(pts[i - 1]);
      pts.push(pt);
      radii.push(0.15 * size * Math.pow(1 - s, 1.4) + 0.012);
      dist.push(acc * 0.6);
    }
    branches.push({ pts, radii, dist, level: 1 });
  }

  const maxDist = Math.max(...branches.map((b) => b.dist[b.dist.length - 1]));
  const box = new THREE.Box3();
  let rXZ = 0;
  for (const b of branches) for (const p of b.pts) {
    box.expandByPoint(p);
    rXZ = Math.max(rXZ, Math.hypot(p.x, p.z));
  }
  box.expandByScalar(0.3);
  return { branches, anchors, maxDist, box, rXZ: rXZ + 0.3 };
}

/** Tube mesh for all branches. sides[level] sets the ring resolution. */
export function buildTubes(tree: TreeData, sides: number[]) {
  let vCount = 0;
  let iCount = 0;
  for (const b of tree.branches) {
    const S = sides[b.level];
    vCount += b.pts.length * (S + 1);
    iCount += (b.pts.length - 1) * S * 6;
  }
  const pos = new Float32Array(vCount * 3);
  const nor = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const center = new Float32Array(vCount * 3);
  const birth = new Float32Array(vCount);
  const idx = new Uint32Array(iCount);
  let v = 0;
  let ii = 0;
  const T = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const b of tree.branches) {
    const S = sides[b.level];
    const m = b.pts.length;
    const base = v;
    for (let i = 0; i < m; i++) {
      const a = b.pts[Math.max(0, i - 1)];
      const c = b.pts[Math.min(m - 1, i + 1)];
      T.copy(c).sub(a).normalize();
      if (i === 0) {
        const ref = Math.abs(T.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        N.crossVectors(T, ref).normalize();
      } else {
        N.addScaledVector(T, -N.dot(T)).normalize();
      }
      B.crossVectors(T, N).normalize();
      const p = b.pts[i];
      const r = b.radii[i];
      const seed = (b.pts[0].x * 13.1 + b.pts[0].z * 7.7 + b.level) % 6.28;
      for (let j = 0; j <= S; j++) {
        const ang = (j / S) * Math.PI * 2;
        n.copy(N).multiplyScalar(Math.cos(ang)).addScaledVector(B, Math.sin(ang));
        // Gnarl: bulges along the limb, slightly oval sections, buttresses at the root.
        let rr = r;
        if (b.level <= 2) rr *= 1 + 0.09 * Math.sin(b.dist[i] * 4.3 + seed * 7) + 0.03 * Math.sin(ang * 2 + b.dist[i] * 1.7 + seed);
        if (b.level === 0) rr *= 1 + 0.5 * Math.pow(Math.max(0, Math.cos(ang * 4 + 0.7)), 3) * Math.exp(-p.y / 0.45);
        pos[v * 3] = p.x + n.x * rr;
        pos[v * 3 + 1] = p.y + n.y * rr;
        pos[v * 3 + 2] = p.z + n.z * rr;
        nor[v * 3] = n.x;
        nor[v * 3 + 1] = n.y;
        nor[v * 3 + 2] = n.z;
        uv[v * 2] = j / S;
        uv[v * 2 + 1] = b.dist[i];
        center[v * 3] = p.x;
        center[v * 3 + 1] = p.y;
        center[v * 3 + 2] = p.z;
        birth[v] = b.dist[i] / tree.maxDist;
        v++;
      }
    }
    for (let i = 0; i < m - 1; i++) {
      for (let j = 0; j < S; j++) {
        const a = base + i * (S + 1) + j;
        const c = a + S + 1;
        idx[ii++] = a; idx[ii++] = c; idx[ii++] = a + 1;
        idx[ii++] = a + 1; idx[ii++] = c; idx[ii++] = c + 1;
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("aCenter", new THREE.BufferAttribute(center, 3));
  g.setAttribute("aBirth", new THREE.BufferAttribute(birth, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}

export const NOISE_GLSL = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm2(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
  float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm3(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p * 2.03 + 1.7; a *= 0.5; } return s; }
`;

/** Bark: dark red-brown, vertical fissures, the horizontal lenticels cherry bark is known for. */
export function createBarkMaterial(uWoodGrow: { value: number }, seamColor: THREE.Color) {
  const mat = new THREE.MeshStandardMaterial({ color: "#4f3a35", roughness: 0.9, metalness: 0 });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uWoodGrow = uWoodGrow;
    s.uniforms.uSeam = { value: seamColor };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute vec3 aCenter; attribute float aBirth;
        uniform float uWoodGrow;
        varying float vBirth; varying vec2 vBark;`)
      .replace("#include <begin_vertex>", `
        float kGrow = smoothstep(aBirth, aBirth + 0.08, uWoodGrow);
        vec3 transformed = aCenter + (position - aCenter) * mix(0.3, 1.0, kGrow);
        vBirth = aBirth; vBark = uv;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uWoodGrow; uniform vec3 uSeam;
        varying float vBirth; varying vec2 vBark;
        ${NOISE_GLSL}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        if (vBirth > uWoodGrow) discard;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        // Seamless around the limb: sample noise on a circle.
        float bAng = vBark.x * 6.2831853;
        vec2 cp = vec2(cos(bAng), sin(bAng));
        float fiss = fbm3(vec3(cp * 6.0, vBark.y * 1.6));
        float crack = smoothstep(0.52, 0.64, fiss);
        float lent = smoothstep(0.74, 0.88, n3(vec3(cp * 5.0, vBark.y * 34.0))) * step(0.45, n3(vec3(cp * 4.0, vBark.y * 3.0)));
        float mottled = fbm3(vec3(cp * 9.0, vBark.y * 5.0));
        float lichen = smoothstep(0.58, 0.74, fbm3(vec3(cp * 3.5, vBark.y * 1.4 + 9.0)));
        float bH = (1.0 - crack) * 0.9 + mottled * 0.35 - lent * 0.4;
        vec3 bark = diffuseColor.rgb * (0.55 + 0.9 * mottled);
        bark = mix(bark, bark * 0.18, crack);
        bark = mix(bark, vec3(0.36, 0.28, 0.27), lent * 0.45);
        bark = mix(bark, vec3(0.24, 0.24, 0.26), lichen * 0.2);
        diffuseColor.rgb = bark;`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.8, 1.0, crack);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        {
          vec2 dH = vec2(dFdx(bH), dFdy(bH)) * 3.0;
          vec3 sx = normalize(dFdx(-vViewPosition)), sy = normalize(dFdy(-vViewPosition));
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
          float det = dot(sx, R1) * faceDirection;
          normal = normalize(abs(det) * normal - sign(det) * (dH.x * R1 + dH.y * R2));
        }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float seam = smoothstep(0.05, 0.0, uWoodGrow - vBirth) * (1.0 - step(0.999, uWoodGrow));
        totalEmissiveRadiance += uSeam * seam * 2.5;`);
  };
  return mat;
}
