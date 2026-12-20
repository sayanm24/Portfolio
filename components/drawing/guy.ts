import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildSketch, strokeLengths } from "./sketch";

/**
 * Anime-style young man sitting against the trunk, sketchbook on his knees.
 * Smooth variable-radius tubes for limbs and torso, spiky hair, hoodie with hood
 * and drawstrings, hands holding the book and a pencil. His sketch draws itself
 * on the page, stroke by stroke, and the pencil follows the line.
 *
 * Local space, metres: he faces +z, the trunk is behind him (-z); his right side is -x.
 */

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------- variable-radius tube along a smooth curve ----------
type Radius = (t: number) => [number, number]; // [width, depth] radii
function makeTube(sides: number, rings: number) {
  const g = new THREE.BufferGeometry();
  const n = (rings + 1) * (sides + 1);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const idx: number[] = [];
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  g.setIndex(idx);
  return { g, sides, rings };
}
const _T = new THREE.Vector3(), _N = new THREE.Vector3(), _B = new THREE.Vector3(), _P = new THREE.Vector3(), _n = new THREE.Vector3();
function fillTube(tube: ReturnType<typeof makeTube>, pts: THREE.Vector3[], radius: Radius, widthAxis = v(1, 0, 0)) {
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const pos = tube.g.getAttribute("position") as THREE.BufferAttribute;
  const nor = tube.g.getAttribute("normal") as THREE.BufferAttribute;
  let k = 0;
  for (let i = 0; i <= tube.rings; i++) {
    const t = i / tube.rings;
    curve.getPointAt(t, _P);
    curve.getTangentAt(t, _T);
    // Width axis kept as close to the given direction as possible (no twisting).
    _N.copy(widthAxis).addScaledVector(_T, -widthAxis.dot(_T)).normalize();
    _B.crossVectors(_T, _N).normalize();
    const [rw, rd] = radius(t);
    for (let j = 0; j <= tube.sides; j++) {
      const a = (j / tube.sides) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      pos.setXYZ(k, _P.x + _N.x * c * rw + _B.x * s * rd, _P.y + _N.y * c * rw + _B.y * s * rd, _P.z + _N.z * c * rw + _B.z * s * rd);
      _n.copy(_N).multiplyScalar(c * rd).addScaledVector(_B, s * rw).normalize();
      nor.setXYZ(k, _n.x, _n.y, _n.z);
      k++;
    }
  }
  pos.needsUpdate = true;
  nor.needsUpdate = true;
  tube.g.computeBoundingSphere();
}

/** Two-bone IK: elbow/knee position. */
function solveJoint(s: THREE.Vector3, h: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3, out: THREE.Vector3) {
  const d = h.clone().sub(s);
  const L = Math.min(d.length(), l1 + l2 - 1e-3);
  const dir = d.normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const hgt = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const pp = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  return out.copy(s).addScaledVector(dir, a).addScaledVector(pp, hgt);
}

function hairGeometry(rand: () => number) {
  const parts: THREE.BufferGeometry[] = [];
  // Scalp: the top stops above the brows; the back half comes down to the nape.
  const cap = new THREE.SphereGeometry(0.106, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.38);
  cap.scale(1.02, 1.0, 1.08);
  cap.translate(0, 0.012, -0.008);
  parts.push(cap);
  const back = new THREE.SphereGeometry(0.108, 20, 16, Math.PI * 1.05, Math.PI * 0.9, 0, Math.PI * 0.66);
  back.scale(1.02, 1.0, 1.08);
  back.translate(0, 0.012, -0.01);
  parts.push(back);
  // Each lock is a flat, tapering ribbon that follows the scalp, then lifts and curls at the tip.
  const add = (dir: THREE.Vector3, flow: THREE.Vector3, len: number, w: number, curl = 0.3) => {
    const root = v(dir.x * 0.097, dir.y * 0.097 + 0.012, dir.z * 0.103);
    const f = flow.clone().normalize();
    const side = new THREE.Vector3().crossVectors(dir, f).normalize();
    const lift = dir.clone();
    const pts = [
      root.clone().addScaledVector(lift, -0.004),
      root.clone().addScaledVector(f, len * 0.35).addScaledVector(lift, 0.004),
      root.clone().addScaledVector(f, len * 0.7).addScaledVector(lift, 0.006 + curl * 0.006),
      root.clone().addScaledVector(f, len).addScaledVector(lift, 0.008 + curl * 0.018).addScaledVector(side, (rand() - 0.5) * 0.015),
    ];
    const tube = makeTube(6, 8);
    fillTube(tube, pts, (t) => {
      const k = Math.pow(1 - t, 0.85);
      return [w * (0.3 + 0.7 * k) * (t > 0.9 ? (1 - t) / 0.1 : 1), w * 0.4 * k + 0.003];
    }, side);
    parts.push(tube.g);
  };
  // Crown and back.
  for (let i = 0; i < 64; i++) {
    const az = rand() * Math.PI * 2;
    const el = 0.05 + rand() * 1.3;
    const dir = v(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    if (dir.z > 0.25 && dir.y < 0.6) continue; // keep the face and temples clear
    const down = v(0, -1, 0).addScaledVector(dir, dir.y).normalize();
    // Only the top locks fall forward; the sides sweep back past the ears.
    const front = dir.z > 0.2 && dir.y > 0.6 ? v(0, -0.2, 0.6) : v(0, 0, -0.35);
    const flow = down.clone().multiplyScalar(0.8).add(front).add(v((rand() - 0.5) * 0.35, 0, (rand() - 0.5) * 0.2));
    add(dir, flow, 0.065 + rand() * 0.05, 0.032 + rand() * 0.014, rand());
  }
  // Fringe: parted bangs sweeping across the forehead, stopping above the eyes.
  for (let i = 0; i < 7; i++) {
    const x = -0.045 + (i / 6) * 0.1 + (rand() - 0.5) * 0.01;
    const dir = v(x / 0.1, 0.78, 0.6).normalize();
    // Swept towards his left, so the face stays open on the camera side.
    const flow = v(0.35 + x * 0.8 + (rand() - 0.5) * 0.1, -1, 0.4);
    add(dir, flow, 0.035 + rand() * 0.012, 0.026 + rand() * 0.006, 0.5);
  }
  // Side locks over the ears, and the nape.
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) add(v(sx * 0.9, 0.3 - i * 0.08, -0.22 - i * 0.12).normalize(), v(sx * 0.2, -1, -0.15 - 0.05 * i), 0.065 + rand() * 0.03, 0.02, 0.2);
  for (let i = 0; i < 7; i++) add(v(-0.6 + i * 0.2, -0.1, -0.9).normalize(), v((i - 3) * 0.05, -1, -0.35), 0.07 + rand() * 0.04, 0.024, 0.5);
  parts.forEach((p) => p.deleteAttribute("uv"));
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
  g.computeVertexNormals();
  return g;
}

/** Painted face on the skull's sphere UVs (front = u 0.25): lowered eyes, brows, nose, soft smile, blush. */
function faceTexture(closed: boolean) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e6b394";
  g.fillRect(0, 0, 1024, 512);
  const U = (u: number) => u * 1024;
  const V = (v: number) => (1 - v) * 512;
  for (const sx of [-1, 1]) {
    const cx = U(0.25 + sx * 0.062);
    const cy = V(0.47);
    if (!closed) {
    // Iris peeking under the lowered lid.
    g.fillStyle = "#24203f";
    g.beginPath();
    g.ellipse(cx + sx * 2, cy + 6, 13, 10, 0, 0, Math.PI);
    g.fill();
    g.fillStyle = "rgba(120,160,255,0.55)";
    g.beginPath();
    g.ellipse(cx + sx * 2, cy + 9, 5, 3, 0, 0, Math.PI * 2);
    g.fill();
    }
    // Upper lid line, thick with a flick at the outer corner.
    g.strokeStyle = "#1c1214";
    g.lineCap = "round";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx - sx * 20, cy + (closed ? 9 : 2));
    g.quadraticCurveTo(cx, closed ? cy + 15 : cy - 4, cx + sx * 22, cy + (closed ? 9 : 3));
    g.lineTo(cx + sx * 27, cy - 1);
    g.stroke();
    // Lower lash hint.
    g.lineWidth = 1.5;
    g.strokeStyle = "rgba(60,30,30,0.6)";
    g.beginPath();
    g.moveTo(cx - sx * 10, cy + 17);
    g.lineTo(cx + sx * 14, cy + 15);
    g.stroke();
    // Brow.
    g.strokeStyle = "#1f1a26";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx - sx * 18, V(0.555));
    g.quadraticCurveTo(cx, V(0.57), cx + sx * 22, V(0.545));
    g.stroke();
    // Blush.
    const bg = g.createRadialGradient(cx + sx * 6, V(0.395), 2, cx + sx * 6, V(0.395), 26);
    bg.addColorStop(0, "rgba(240,120,140,0.35)");
    bg.addColorStop(1, "rgba(240,120,140,0)");
    g.fillStyle = bg;
    g.fillRect(cx - 40, V(0.395) - 30, 80, 60);
  }
  // Nose shadow and a small calm smile.
  g.strokeStyle = "rgba(150,90,70,0.6)";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(U(0.25) + 3, V(0.43));
  g.lineTo(U(0.25) - 2, V(0.405));
  g.stroke();
  g.strokeStyle = "#8a4a44";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(U(0.25) - 12, V(0.33));
  g.quadraticCurveTo(U(0.25), V(0.322), U(0.25) + 13, V(0.334));
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Soft fabric creases: bump-mapped noise stretched along the limbs (no extra geometry). */
function addFolds(mat: THREE.MeshStandardMaterial, strength: number) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFoldP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFoldP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vFoldP;
        float fh(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float fn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(fh(i), fh(i + vec3(1,0,0)), f.x), mix(fh(i + vec3(0,1,0)), fh(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(fh(i + vec3(0,0,1)), fh(i + vec3(1,0,1)), f.x), mix(fh(i + vec3(0,1,1)), fh(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        {
          float h = fn(vFoldP * vec3(22.0, 60.0, 22.0)) * 0.6 + fn(vFoldP * vec3(50.0, 120.0, 50.0)) * 0.25;
          vec2 dH = vec2(dFdx(h), dFdy(h)) * ${strength.toFixed(2)};
          vec3 sx = normalize(dFdx(-vViewPosition)), sy = normalize(dFdy(-vViewPosition));
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx);
          float det = dot(sx, R1) * faceDirection;
          normal = normalize(abs(det) * normal - sign(det) * (dH.x * R1 + dH.y * R2));
        }`);
  };
}

export function createGuy() {
  let seed = 4242;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const group = new THREE.Group();
  const mats: Record<string, THREE.MeshStandardMaterial> = {
    hoodie: new THREE.MeshStandardMaterial({ color: "#232850", roughness: 0.88 }),
    hoodieDark: new THREE.MeshStandardMaterial({ color: "#191c3a", roughness: 0.9 }),
    pants: new THREE.MeshStandardMaterial({ color: "#16151d", roughness: 0.9 }),
    skin: new THREE.MeshStandardMaterial({ color: "#e3b090", roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: "#1b1a2e", roughness: 0.45, metalness: 0.05 }),
    face: new THREE.MeshStandardMaterial({ color: "#3a2420", roughness: 0.8 }),
    shoe: new THREE.MeshStandardMaterial({ color: "#2a2d45", roughness: 0.7 }),
    sole: new THREE.MeshStandardMaterial({ color: "#e8e4e0", roughness: 0.8 }),
    string: new THREE.MeshStandardMaterial({ color: "#d9d6e6", roughness: 0.8 }),
    cover: new THREE.MeshStandardMaterial({ color: "#1f3c8a", roughness: 0.6 }),
    page: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, emissive: "#2c2630" }),
    ring: new THREE.MeshStandardMaterial({ color: "#c8c8d4", roughness: 0.35, metalness: 0.8 }),
    pencil: new THREE.MeshStandardMaterial({ color: "#e2a83a", roughness: 0.5 }),
    lead: new THREE.MeshStandardMaterial({ color: "#2a2a2a", roughness: 0.4 }),
    wood: new THREE.MeshStandardMaterial({ color: "#e8c9a0", roughness: 0.7 }),
    eraser: new THREE.MeshStandardMaterial({ color: "#e88aa0", roughness: 0.7 }),
  };
  addFolds(mats.hoodie, 1.6);
  addFolds(mats.pants, 1.3);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const o = new THREE.Mesh(g, m);
    parent.add(o);
    return o;
  };
  const sph = (r: number, ws = 20, hs = 16) => new THREE.SphereGeometry(r, ws, hs);

  // ---------- legs: baggy trousers, knees up ----------
  const legs = [
    { hip: v(-0.1, 0.13, 0.03), knee: v(-0.14, 0.47, 0.37), ankle: v(-0.13, 0.08, 0.58) },
    { hip: v(0.1, 0.13, 0.03), knee: v(0.15, 0.44, 0.4), ankle: v(0.16, 0.08, 0.6) },
  ];
  for (const l of legs) {
    const tube = makeTube(14, 26);
    const thighMid = l.hip.clone().lerp(l.knee, 0.5).add(v(0, 0.02, 0));
    const shinMid = l.knee.clone().lerp(l.ankle, 0.5).add(v(0, 0, 0.015));
    fillTube(tube, [l.hip, thighMid, l.knee, shinMid, l.ankle], (t) => {
      const r = t < 0.5 ? THREE.MathUtils.lerp(0.088, 0.064, t * 2) : THREE.MathUtils.lerp(0.064, 0.06, (t - 0.5) * 2) + 0.012 * Math.max(0, (t - 0.85) / 0.15);
      return [r, r * 0.95];
    });
    mesh(tube.g, mats.pants);
    // Sneaker: rounded upper + white sole.
    const shoe = new THREE.Group();
    shoe.position.copy(l.ankle).add(v(0, -0.04, 0.06));
    group.add(shoe);
    const upper = mesh(sph(1, 20, 14), mats.shoe, shoe);
    upper.scale.set(0.048, 0.045, 0.12);
    const sole = mesh(new THREE.BoxGeometry(0.1, 0.022, 0.25), mats.sole, shoe);
    sole.position.set(0, -0.035, 0.0);
    const cuff = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), mats.pants, shoe);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.04, -0.06);
  }
  const seat = mesh(sph(1), mats.pants);
  seat.scale.set(0.19, 0.11, 0.17);
  seat.position.set(0, 0.12, -0.01);

  // ---------- torso: hoodie leaning back on the trunk ----------
  const torso = makeTube(20, 24);
  const spine = [v(0, 0.12, -0.02), v(0, 0.28, -0.06), v(0, 0.44, -0.1), v(0, 0.56, -0.12)];
  fillTube(torso, spine, (t) => {
    const w = t < 0.4 ? THREE.MathUtils.lerp(0.175, 0.16, t / 0.4) : THREE.MathUtils.lerp(0.16, 0.2, Math.min(1, (t - 0.4) / 0.45));
    const d = t < 0.4 ? 0.125 : THREE.MathUtils.lerp(0.12, 0.13, (t - 0.4) / 0.6);
    return [w * (t > 0.92 ? 1 - (t - 0.92) * 3 : 1), d];
  });
  const torsoMesh = mesh(torso.g, mats.hoodie);
  const shoulderTop = mesh(sph(1), mats.hoodie);
  shoulderTop.scale.set(0.2, 0.06, 0.12);
  shoulderTop.position.set(0, 0.56, -0.12);
  // Kangaroo pocket band.
  const pocket = mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 24, Math.PI * 0.8), mats.hoodieDark);
  pocket.position.set(0, 0.26, 0.03);
  pocket.rotation.set(-1.35, 0, Math.PI * 1.1);
  // Hood resting behind the neck.
  const hood = mesh(sph(1, 20, 14), mats.hoodieDark);
  hood.scale.set(0.15, 0.1, 0.1);
  hood.position.set(0, 0.6, -0.19);
  const hoodRim = mesh(new THREE.TorusGeometry(0.09, 0.028, 10, 24, Math.PI * 1.25), mats.hoodie);
  hoodRim.position.set(0, 0.6, -0.09);
  hoodRim.rotation.set(Math.PI / 2 - 0.3, 0, -Math.PI * 0.12);
  // Drawstrings.
  for (const sx of [-0.035, 0.035]) {
    const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), mats.string);
    s.position.set(sx, 0.5, -0.01);
    s.rotation.x = 0.25;
    const tip = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.018, 6), mats.string);
    tip.position.set(sx, 0.43, 0.006);
  }

  // ---------- neck + head ----------
  const neck = mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 14), mats.skin);
  neck.position.set(0, 0.62, -0.06);
  neck.rotation.x = 0.3;
  const head = new THREE.Group();
  head.position.set(0, 0.67, -0.04);
  head.scale.setScalar(0.93);
  group.add(head);
  // Skull with an anime V-chin, painted face (eyes lowered to the page).
  const skullGeo = sph(0.1, 40, 32);
  {
    const p = skullGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const low = Math.max(0, -y / 0.1);
      const front = Math.max(0, z / 0.1);
      p.setXYZ(i, x * (1 - 0.32 * low * low), y * (1 + 0.18 * low * front), z + 0.022 * low * front);
    }
    skullGeo.computeVertexNormals();
  }
  const faceOpen = faceTexture(false);
  const faceClosed = faceTexture(true);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceOpen, roughness: 0.6 });
  mats.faceSkin = faceMat;
  const skull = mesh(skullGeo, faceMat, head);
  skull.scale.set(0.9, 1.04, 0.98);
  skull.position.set(0, 0.095, 0.01);
  const nose = mesh(new THREE.ConeGeometry(0.009, 0.024, 8), mats.skin, head);
  nose.position.set(0, 0.075, 0.106);
  nose.rotation.x = Math.PI / 2 + 0.5;
  for (const sx of [-1, 1]) {
    const ear = mesh(sph(0.022, 12, 10), mats.skin, head);
    ear.scale.set(0.45, 1, 0.75);
    ear.position.set(sx * 0.09, 0.09, -0.005);
  }
  const hair = mesh(hairGeometry(rand), mats.hair, head);
  hair.position.set(0, 0.095, 0.005);
  head.rotation.set(0.34, -0.2, 0);

  // ---------- sketchbook ----------
  const book = new THREE.Group();
  book.position.set(-0.04, 0.52, 0.36);
  book.rotation.set(-0.62, 0, 0.6);
  group.add(book);
  const PW = 0.33, PH = 0.235;
  mesh(new THREE.BoxGeometry(PW + 0.02, 0.008, PH + 0.02), mats.cover, book);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 364;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  mats.page.map = tex;
  const page = mesh(new THREE.PlaneGeometry(PW, PH), mats.page, book);
  page.rotation.x = -Math.PI / 2;
  page.position.y = 0.0055;
  // Spiral binding along the far edge.
  for (let i = 0; i < 14; i++) {
    const r = mesh(new THREE.TorusGeometry(0.008, 0.0016, 6, 12), mats.ring, book);
    r.position.set(-PW / 2 + 0.02 + (i / 13) * (PW - 0.04), 0.004, PH / 2 + 0.006);
    r.rotation.y = Math.PI / 2;
  }
  function clearPage() {
    ctx.fillStyle = "#f3eee6";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Paper tooth.
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = `rgba(120,110,100,${0.03 + Math.random() * 0.04})`;
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1);
    }
    tex.needsUpdate = true;
  }
  clearPage();

  // Page space (s,t) → book-local point.
  const pageToLocal = (s: number, t: number, out: THREE.Vector3) => out.set((0.5 - s) * PW, 0.006, (t - 0.5) * PH);
  const toCanvas = (s: number, t: number): [number, number] => [(1 - s) * canvas.width, t * canvas.height];

  const strokes = buildSketch();
  const lens = strokeLengths(strokes);
  // Human pace: ~6 cm/s on the page, easing in and out of each line, lifting
  // between lines. Most of the sketch is already there; he finishes it live.
  const SPEED = 0.06 / PW; // page units per second
  const LIVE = 9.5; // seconds of live drawing we want to see
  const LOOK_AT = 6.8; // seconds into the live part: he glances up at the lake
  const LOOK_FOR = 1.7;
  const dur = lens.map((l) => Math.max(0.3, l / SPEED));
  const gap = lens.map((_, i) => 0.3 + ((i * 7919) % 100) / 100 * 0.35);
  let k0 = strokes.length;
  for (let acc = 0; k0 > 0 && acc + dur[k0 - 1] + gap[k0 - 1] < LIVE - LOOK_FOR; k0--) acc += dur[k0 - 1] + gap[k0 - 1];
  const start: number[] = [];
  {
    let tt = 0;
    let looked = false;
    for (let i = k0; i < strokes.length; i++) {
      start[i] = tt;
      tt += dur[i] + gap[i];
      if (!looked && tt > LOOK_AT) { gap[i] += LOOK_FOR; tt += LOOK_FOR; looked = true; }
    }
  }
  let drawnStroke = 0;
  let drawnPos = 0; // length drawn within drawnStroke
  function pointOn(si: number, at: number): [number, number] {
    const pts = strokes[si].pts;
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + l >= at) {
        const k = l > 0 ? (at - acc) / l : 0;
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
      }
      acc += l;
    }
    return pts[pts.length - 1];
  }
  function drawSegment(si: number, from: number, to: number) {
    if (to <= from) return;
    const s = strokes[si];
    ctx.strokeStyle = "rgba(48,46,58,0.82)";
    ctx.lineWidth = 1.3 * s.w;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    const steps = Math.max(2, Math.ceil((to - from) / 0.004));
    for (let i = 0; i <= steps; i++) {
      const [x, y] = toCanvas(...pointOn(si, from + ((to - from) * i) / steps));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    tex.needsUpdate = true;
  }

  // Where the pencil is at a given live time, and whether it's on the paper.
  const ease = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
  function locate(tt: number) {
    if (k0 >= strokes.length) { const e = pointOn(strokes.length - 1, lens[strokes.length - 1]); return { si: strokes.length - 1, at: lens[strokes.length - 1], down: false, air: e, k: 1, look: 0 }; }
    if (tt < 0) return { si: k0, at: 0, down: false, air: strokes[k0].pts[0], k: 0.5, look: 0 };
    for (let i = k0; i < strokes.length; i++) {
      const a0 = start[i];
      if (tt < a0 + dur[i]) return { si: i, at: lens[i] * ease((tt - a0) / dur[i]), down: true, look: 0 };
      if (tt < a0 + dur[i] + gap[i]) {
        const g = (tt - a0 - dur[i]) / gap[i];
        const a = pointOn(i, lens[i]);
        const b = i + 1 < strokes.length ? strokes[i + 1].pts[0] : a;
        const longGap = gap[i] > 1;
        // During the long pause he looks up: the pencil hovers, then moves on.
        const m = longGap ? Math.max(0, (g * gap[i] - (gap[i] - 0.45)) / 0.45) : ease(g);
        const look = longGap ? Math.sin(Math.min(1, g * gap[i] / (gap[i] - 0.3)) * Math.PI) : 0;
        return { si: i, at: lens[i], down: false, air: [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m] as [number, number], k: longGap ? 0.5 : g, look };
      }
    }
    const last = strokes.length - 1;
    return { si: last, at: lens[last], down: false, air: pointOn(last, lens[last]), k: 0.5, look: 0 };
  }

  // ---------- arms + hands ----------
  const shoulders = [v(-0.2, 0.52, -0.1), v(0.2, 0.52, -0.1)]; // [right, left]
  const UPPER = 0.28, FORE = 0.26;
  const arms = shoulders.map(() => {
    const tube = makeTube(14, 22);
    mesh(tube.g, mats.hoodie);
    const elbow = mesh(sph(0.05), mats.hoodie);
    elbow.visible = false;
    const cuff = mesh(new THREE.TorusGeometry(0.04, 0.009, 8, 18), mats.hoodie);
    return { tube, elbow, cuff };
  });
  shoulders.forEach((s) => { const m = mesh(sph(0.068), mats.hoodie); m.position.copy(s); m.scale.set(1, 0.85, 1); });

  function makeHand(drawing: boolean) {
    const h = new THREE.Group();
    group.add(h);
    const palm = mesh(sph(1, 16, 12), mats.skin, h);
    palm.scale.set(0.04, 0.02, 0.048);
    palm.position.z = 0.03;
    // Fingers: curled round the pencil (drawing) or gripping the book edge.
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group();
      f.position.set(-0.027 + i * 0.018, -0.002, 0.068);
      h.add(f);
      const len = [0.045, 0.05, 0.048, 0.04][i];
      const seg1 = mesh(new THREE.CapsuleGeometry(0.0085, len * 0.5, 4, 8), mats.skin, f);
      seg1.rotation.x = Math.PI / 2 + (drawing ? 0.9 : 0.6);
      seg1.position.set(0, -len * 0.2, len * 0.2);
      const seg2 = mesh(new THREE.CapsuleGeometry(0.008, len * 0.4, 4, 8), mats.skin, f);
      seg2.rotation.x = Math.PI / 2 + (drawing ? 1.9 : 1.5);
      seg2.position.set(0, -len * 0.55, len * 0.32);
    }
    const thumb = mesh(new THREE.CapsuleGeometry(0.01, 0.04, 4, 8), mats.skin, h);
    thumb.position.set(drawing ? 0.03 : -0.035, 0.004, 0.05);
    thumb.rotation.set(Math.PI / 2 - 0.3, 0, drawing ? -0.7 : 0.7);
    return h;
  }
  const handR = makeHand(true);
  const handL = makeHand(false);

  // Pencil.
  const pencil = new THREE.Group();
  group.add(pencil);
  const body = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 6), mats.pencil, pencil);
  body.position.y = 0.095;
  const cone = mesh(new THREE.ConeGeometry(0.0045, 0.018, 6), mats.wood, pencil);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.011;
  const lead = mesh(new THREE.ConeGeometry(0.0016, 0.006, 6), mats.lead, pencil);
  lead.rotation.x = Math.PI;
  lead.position.y = 0.002;
  const eraser = mesh(new THREE.CylinderGeometry(0.0047, 0.0047, 0.012, 6), mats.eraser, pencil);
  eraser.position.y = 0.176;

  book.updateMatrixWorld();
  const bookQ = book.quaternion.clone();
  const bN = v(0, 1, 0).applyQuaternion(bookQ);
  const bU = v(1, 0, 0).applyQuaternion(bookQ); // his left
  const bW = v(0, 0, 1).applyQuaternion(bookQ); // away from him on the page
  const local = new THREE.Vector3();
  const tip = new THREE.Vector3();
  const grip = new THREE.Vector3();
  const wrist = new THREE.Vector3();
  const elbowP = new THREE.Vector3();
  const pencilDir = bN.clone().multiplyScalar(0.95).addScaledVector(bU, -0.45).addScaledVector(bW, -0.4).normalize();
  const leftWrist = book.position.clone().addScaledVector(bU, PW / 2 + 0.01).addScaledVector(bN, -0.03).addScaledVector(bW, 0.02);
  const poles = [v(-1, -0.6, -0.2), v(1, -0.7, -0.1)];
  const Y = v(0, 1, 0);
  const tmpQ = new THREE.Quaternion();

  function setArm(i: number, wristPos: THREE.Vector3, handDir: THREE.Vector3) {
    const s = shoulders[i];
    const e = solveJoint(s, wristPos, UPPER, FORE, poles[i], elbowP);
    const a = arms[i];
    const m1 = s.clone().lerp(e, 0.5).add(v(0, -0.01, 0));
    const m2 = e.clone().lerp(wristPos, 0.5);
    fillTube(a.tube, [s, m1, e, m2, wristPos], (t) => {
      const r = t < 0.5 ? THREE.MathUtils.lerp(0.066, 0.056, t * 2) : THREE.MathUtils.lerp(0.056, 0.046, (t - 0.5) * 2);
      return [r, r];
    }, v(0, 1, 0));
    a.elbow.position.copy(e);
    a.cuff.position.copy(wristPos);
    tmpQ.setFromUnitVectors(v(0, 0, 1), wristPos.clone().sub(e).normalize());
    a.cuff.quaternion.copy(tmpQ);
    const hand = i === 0 ? handR : handL;
    hand.position.copy(wristPos);
    // Back of the hand faces away from the page, fingers along handDir.
    const z = handDir.clone().normalize();
    const y = bN.clone().addScaledVector(z, -bN.dot(z)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z);
    hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }

  // Pre-drawn part of the sketch.
  for (let i = 0; i < k0; i++) drawSegment(i, 0, lens[i]);
  drawnStroke = Math.min(k0, strokes.length - 1);
  drawnPos = k0 >= strokes.length ? lens[strokes.length - 1] : 0;

  let lookS = 0;
  let nextBlink = 2.5;
  function update(time: number, drawT: number) {
    // Paint everything the pencil has passed since the last frame.
    const loc = locate(drawT);
    const tgtAt = loc.down ? loc.at : drawT < 0 ? 0 : lens[loc.si];
    while (drawnStroke < loc.si || (drawnStroke === loc.si && drawnPos < tgtAt - 1e-6)) {
      const end = drawnStroke < loc.si ? lens[drawnStroke] : tgtAt;
      drawSegment(drawnStroke, drawnPos, end);
      if (drawnStroke < loc.si) { drawnStroke++; drawnPos = 0; } else drawnPos = end;
    }
    const st = loc.down ? pointOn(loc.si, loc.at) : loc.air!;
    pageToLocal(st[0], st[1], local);
    const lift = loc.down ? 0 : Math.sin((loc.k ?? 0) * Math.PI) * 0.022 + 0.005;
    tip.copy(local).applyQuaternion(bookQ).add(book.position).addScaledVector(bN, lift);
    // Hand micro-motion: a slow drift plus a faint tremor while the lead touches the paper.
    tip.addScaledVector(bU, Math.sin(time * 1.7) * 0.0015 + (loc.down ? Math.sin(time * 19) * 0.0005 : 0));
    grip.copy(tip).addScaledVector(pencilDir, 0.06);
    wrist.copy(tip).addScaledVector(pencilDir, 0.1).addScaledVector(bU, -0.03).addScaledVector(bN, 0.01);
    setArm(0, wrist, tip.clone().sub(wrist).normalize());
    setArm(1, leftWrist, bW.clone().multiplyScalar(-0.3).addScaledVector(bU, -1).normalize());
    pencil.position.copy(tip);
    pencil.quaternion.setFromUnitVectors(Y, pencilDir);
    // Head: follows the pencil, or lifts to look out over the lake during the pause.
    lookS += ((loc.look ?? 0) - lookS) * 0.08;
    head.rotation.x = THREE.MathUtils.lerp(0.3 + Math.sin(time * 0.6) * 0.015, -0.1, lookS);
    head.rotation.y = THREE.MathUtils.lerp(-0.34 + (st[0] - 0.5) * -0.2, 0.18, lookS);
    // Blink every few seconds (eyes stay shut a touch longer when he looks back down).
    if (time > nextBlink + 0.13) nextBlink = time + 2.6 + ((time * 9301) % 1) * 2.2;
    faceMat.map = time > nextBlink && time < nextBlink + 0.13 ? faceClosed : faceOpen;
    const br = 1 + Math.sin(time * 1.6) * 0.012;
    torsoMesh.scale.set(br, 1, br);
  }
  update(0, -1);

  return { group, update, materials: Object.values(mats), texture: tex, dispose: () => { faceOpen.dispose(); faceClosed.dispose(); } };
}
