import * as THREE from "three";
import type { TreeData } from "./tree";

/**
 * Sakura blossoms, falling petals and the petal carpet. Petals are curved quads
 * with a painted, notched petal texture (alpha-to-coverage keeps edges smooth at
 * any distance); flower centres are small coloured meshes with filaments.
 */

type U = { value: number };

/** Petal texture: notched cherry petal, deep pink at the base to near-white at the tip, faint veins. */
function petalTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 160;
  const g = c.getContext("2d")!;
  const W = 128, H = 160;
  const path = () => {
    g.beginPath();
    g.moveTo(W / 2, H - 2);
    g.bezierCurveTo(W * 0.18, H * 0.78, -W * 0.02, H * 0.3, W * 0.2, H * 0.08);
    g.quadraticCurveTo(W * 0.34, -H * 0.01, W * 0.45, H * 0.06);
    g.lineTo(W / 2, H * 0.14); // the notch
    g.lineTo(W * 0.55, H * 0.06);
    g.quadraticCurveTo(W * 0.66, -H * 0.01, W * 0.8, H * 0.08);
    g.bezierCurveTo(W * 1.02, H * 0.3, W * 0.82, H * 0.78, W / 2, H - 2);
    g.closePath();
  };
  const grad = g.createLinearGradient(0, H, 0, 0);
  grad.addColorStop(0, "#d9557f");
  grad.addColorStop(0.22, "#f39bb7");
  grad.addColorStop(0.55, "#fcd3df");
  grad.addColorStop(1, "#fff4f7");
  path();
  g.fillStyle = grad;
  g.fill();
  // Soft radial sheen.
  const rg = g.createRadialGradient(W * 0.5, H * 0.45, 4, W * 0.5, H * 0.45, W * 0.6);
  rg.addColorStop(0, "rgba(255,255,255,0.25)");
  rg.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rg;
  g.fill();
  // Veins.
  g.save();
  path();
  g.clip();
  g.strokeStyle = "rgba(214,96,140,0.22)";
  g.lineWidth = 1.2;
  for (let i = -3; i <= 3; i++) {
    g.beginPath();
    g.moveTo(W / 2, H - 4);
    g.quadraticCurveTo(W / 2 + i * 9, H * 0.5, W / 2 + i * 16, H * 0.08);
    g.stroke();
  }
  g.restore();
  // Thin edge.
  path();
  g.strokeStyle = "rgba(230,140,170,0.6)";
  g.lineWidth = 1.5;
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A petal: curved 3×3 grid, base at the origin, tip at +y, cupped towards +z. */
function petalQuad(len = 1, width = 0.72) {
  const g = new THREE.PlaneGeometry(width, len, 3, 4);
  g.translate(0, len / 2, 0);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) / len;
    p.setZ(i, 0.24 * y * y * len - 0.18 * (x / width) * (x / width) * len * y);
  }
  g.computeVertexNormals();
  return g;
}

function flowerPetals() {
  const parts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 5; k++) {
    const g = petalQuad(0.92, 0.7);
    const m = new THREE.Matrix4().makeRotationZ((k / 5) * Math.PI * 2 + (k % 2) * 0.05)
      .multiply(new THREE.Matrix4().makeTranslation(0, 0.06, 0.01 * (k % 2)))
      .multiply(new THREE.Matrix4().makeRotationX(-0.4));
    g.applyMatrix4(m);
    parts.push(g);
  }
  // Merge by hand (keeps uv/normal).
  const out = new THREE.BufferGeometry();
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const g of parts) {
    const o = pos.length / 3;
    pos.push(...(g.getAttribute("position").array as Float32Array));
    nor.push(...(g.getAttribute("normal").array as Float32Array));
    uv.push(...(g.getAttribute("uv").array as Float32Array));
    Array.from(g.getIndex()!.array).forEach((i) => idx.push(i + o));
    g.dispose();
  }
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}

/** Flower centre: deep pink disc, filaments, pale-yellow anthers (vertex coloured). */
function flowerCentre() {
  const P: number[] = [], C: number[] = [], I: number[] = [];
  const cc = new THREE.Color("#b83d68");
  const SEG = 10;
  P.push(0, 0, 0.06);
  C.push(cc.r, cc.g, cc.b);
  for (let k = 0; k < SEG; k++) {
    const a = (k / SEG) * Math.PI * 2;
    P.push(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.035);
    C.push(cc.r, cc.g, cc.b);
  }
  for (let k = 0; k < SEG; k++) I.push(0, 1 + k, 1 + ((k + 1) % SEG));
  const fil = new THREE.Color("#f6d0dc");
  const anth = new THREE.Color("#f4d47e");
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * Math.PI * 2;
    const len = 0.2 + (k % 3) * 0.03;
    const ca = Math.cos(a), sa = Math.sin(a);
    const px = -sa * 0.006, py = ca * 0.006;
    const tx = ca * len, ty = sa * len, tz = 0.2 + (k % 2) * 0.03;
    const o = P.length / 3;
    P.push(ca * 0.04 + px, sa * 0.04 + py, 0.06, ca * 0.04 - px, sa * 0.04 - py, 0.06, tx - px, ty - py, tz, tx + px, ty + py, tz);
    C.push(fil.r, fil.g, fil.b, fil.r, fil.g, fil.b, fil.r, fil.g, fil.b, fil.r, fil.g, fil.b);
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
    const q = P.length / 3;
    const w = 0.02;
    P.push(tx - sa * w, ty + ca * w, tz, tx + ca * w, ty + sa * w, tz + 0.012, tx + sa * w, ty - ca * w, tz, tx - ca * w * 0.5, ty - sa * w * 0.5, tz - 0.01);
    C.push(anth.r, anth.g, anth.b, anth.r, anth.g, anth.b, anth.r, anth.g, anth.b, anth.r, anth.g, anth.b);
    I.push(q, q + 1, q + 2, q, q + 2, q + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

/** Bud-to-bloom scaling + a gentle sway, shared by petals and centres. */
function bloomShader(mat: THREE.MeshStandardMaterial, u: { bloom: U; time: U; glow: U }, emissiveFromMap: boolean) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uBloom = u.bloom;
    s.uniforms.uTime = u.time;
    s.uniforms.uGlow = u.glow;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float aDelay; uniform float uBloom; uniform float uTime;`)
      .replace("#include <begin_vertex>", `
        float g = smoothstep(aDelay, aDelay + 0.16, uBloom);
        vec3 transformed = position * vec3(g, g, mix(2.2, 1.0, g) * g);
        transformed.xy += vec2(sin(uTime * 1.3 + aDelay * 40.0), cos(uTime * 1.1 + aDelay * 31.0)) * 0.08 * g;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uGlow;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uGlow * ${emissiveFromMap ? "1.0" : "0.6"};`);
  };
}

export function createBlossoms(tree: TreeData, count: number, rand: () => number, u: { bloom: U; time: U; glow: U }, size = 1) {
  const tex = petalTexture();
  const petalGeo = flowerPetals();
  const centreGeo = flowerCentre();
  const petalMat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.55, alphaTest: 0.4, alphaToCoverage: true });
  const centreMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.6 });
  bloomShader(petalMat, u, true);
  bloomShader(centreMat, u, false);
  const mesh = new THREE.InstancedMesh(petalGeo, petalMat, count);
  const centres = new THREE.InstancedMesh(centreGeo, centreMat, count);
  const delay = new Float32Array(count);
  const positions = new Float32Array(count * 3);

  // Pedicels: thin stalks from the spur on the twig to each flower; they grow with the bud.
  const stalkGeo = new THREE.CylinderGeometry(1, 0.7, 1, 5, 1, true).translate(0, 0.5, 0);
  const stalkMat = new THREE.MeshStandardMaterial({ color: "#8a5f52", roughness: 0.8 });
  stalkMat.onBeforeCompile = (s) => {
    s.uniforms.uBloom = u.bloom;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float aDelay; uniform float uBloom;`)
      .replace("#include <begin_vertex>", `
        float g = smoothstep(aDelay - 0.06, aDelay + 0.1, uBloom);
        vec3 transformed = position * vec3(step(0.001, g), g, step(0.001, g));`);
  };
  const stalks = new THREE.InstancedMesh(stalkGeo, stalkMat, count);

  const anchors = tree.anchors;
  const weights = anchors.map((a) => (a.tip ? 4 : 1) * (a.level >= 4 ? 1.3 : 0.5));
  const total = weights.reduce((x, y) => x + y, 0);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1);
  const Y = new THREE.Vector3(0, 1, 0);
  const spur = new THREE.Vector3();
  const base = new THREE.Vector3();
  const sd = new THREE.Vector3();
  const col = new THREE.Color();
  let i = 0;
  let ai = 0;
  let acc = 0;
  for (const a of anchors) {
    acc += weights[ai++] / total;
    while (i < count && i / count < acc) {
      // Clusters hang from a spur: stalk goes out and a little down, flower faces outward.
      spur.copy(a.p).addScaledVector(a.out, 0.015).add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.05));
      sd.copy(a.out).add(new THREE.Vector3(rand() - 0.5, rand() - 0.75, rand() - 0.5).multiplyScalar(1.3)).normalize();
      p.copy(spur).addScaledVector(sd, (0.07 + rand() * 0.11) * size);
      n.copy(sd).multiplyScalar(0.6).add(a.out).add(new THREE.Vector3(rand() - 0.5, rand() * 0.6, rand() - 0.5)).normalize();
      q.setFromUnitVectors(Z, n);
      q2.setFromAxisAngle(Z, rand() * Math.PI * 2);
      q.multiply(q2);
      const s = (0.065 + rand() * 0.04) * size;
      sc.set(s, s, s);
      m.compose(p, q, sc);
      mesh.setMatrixAt(i, m);
      centres.setMatrixAt(i, m);
      positions.set([p.x, p.y, p.z], i * 3);
      base.copy(p).addScaledVector(n, -0.02);
      q2.setFromUnitVectors(Y, base.clone().sub(spur).normalize());
      sc.set(0.0025, spur.distanceTo(base), 0.0025);
      m.compose(spur, q2, sc);
      stalks.setMatrixAt(i, m);
      // Bloom ripples outward from the inner branches.
      delay[i] = Math.min(0.85, Math.max(0, (a.birth / tree.maxDist - 0.45) * 1.3) + rand() * 0.15);
      col.setRGB(1, 1, 1).lerp(new THREE.Color("#ffd6e2"), rand() * 0.5);
      if (rand() < 0.12) col.lerp(new THREE.Color("#ff9cbc"), 0.45);
      mesh.setColorAt(i, col);
      i++;
    }
  }
  for (const im of [mesh, centres, stalks]) {
    im.count = i;
    im.geometry.setAttribute("aDelay", new THREE.InstancedBufferAttribute(delay, 1));
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.add(centres, stalks);
  return {
    mesh,
    positions: positions.subarray(0, i * 3),
    count: i,
    dispose: () => { tex.dispose(); [petalGeo, centreGeo, stalkGeo].forEach((g) => g.dispose()); [petalMat, centreMat, stalkMat].forEach((x) => x.dispose()); },
  };
}

let sharedPetalTex: THREE.CanvasTexture | null = null;
function loosePetal() {
  const g = petalQuad(1, 0.72);
  g.translate(0, -0.5, 0); // tumble around its middle
  return g;
}
function looseMaterial(glow: number) {
  if (!sharedPetalTex) sharedPetalTex = petalTexture();
  const mat = new THREE.MeshStandardMaterial({ map: sharedPetalTex, side: THREE.DoubleSide, roughness: 0.6, alphaTest: 0.4, alphaToCoverage: true, emissive: "#ff9ec0", emissiveIntensity: glow });
  mat.emissiveMap = sharedPetalTex;
  return mat;
}

export function createFallingPetals(tree: TreeData, count: number, rand: () => number, u: { time: U; petals: U }) {
  const geo = loosePetal();
  const mat = looseMaterial(0.18);
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = u.time;
    s.uniforms.uPetals = u.petals;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float aSeed; attribute float aSpeed; attribute float aFall;
        uniform float uTime; uniform float uPetals;`)
      .replace("#include <beginnormal_vertex>", `
        float pt = uTime * aSpeed + aSeed * 10.0;
        float pf = fract(pt);
        float a1 = pt * 5.0 + aSeed * 6.28, a2 = pt * 3.7 + aSeed * 3.1;
        mat3 R = mat3(cos(a1), sin(a1), 0.0, -sin(a1), cos(a1), 0.0, 0.0, 0.0, 1.0)
               * mat3(1.0, 0.0, 0.0, 0.0, cos(a2), sin(a2), 0.0, -sin(a2), cos(a2));
        vec3 objectNormal = R * normal;`)
      .replace("#include <begin_vertex>", `
        float vis = uPetals * smoothstep(0.0, 0.05, pf) * (1.0 - smoothstep(0.9, 1.0, pf));
        vec3 transformed = R * position * 0.06 * vis;
        transformed += vec3(sin(pt * 8.17 + aSeed * 7.0) * 0.35 * pf + pf * 1.5, -pf * aFall, cos(pt * 5.65 + aSeed * 3.0) * 0.3 * pf);`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const seed = new Float32Array(count), speed = new Float32Array(count), fall = new Float32Array(count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const a = tree.anchors[(rand() * tree.anchors.length) | 0];
    m.makeTranslation(a.p.x + (rand() - 0.5) * 0.5, a.p.y, a.p.z + (rand() - 0.5) * 0.5);
    mesh.setMatrixAt(i, m);
    seed[i] = rand();
    speed[i] = 1 / (6 + rand() * 6);
    fall[i] = a.p.y;
  }
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 1));
  geo.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(speed, 1));
  geo.setAttribute("aFall", new THREE.InstancedBufferAttribute(fall, 1));
  mesh.frustumCulled = false;
  return { mesh, dispose: () => { geo.dispose(); mat.dispose(); } };
}

/** Petals lying on the ground and floating on the lake, appearing over time. */
export function createPetalCarpet(tree: TreeData, count: number, rand: () => number, u: { carpet: U }, avoid: THREE.Vector3, heightAt: (x: number, z: number) => number, maxR: number) {
  const geo = loosePetal();
  const mat = looseMaterial(0.08);
  mat.onBeforeCompile = (s) => {
    s.uniforms.uCarpet = u.carpet;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float aDelay; uniform float uCarpet;`)
      .replace("#include <begin_vertex>", `vec3 transformed = position * smoothstep(aDelay, aDelay + 0.1, uCarpet);`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const delay = new Float32Array(count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const col = new THREE.Color();
  let i = 0;
  while (i < count) {
    // Mostly under the crown; a scatter drifts out onto the water.
    const r = rand() < 0.78 ? Math.pow(rand(), 0.7) * tree.rXZ * 1.05 : tree.rXZ + rand() * (maxR - tree.rXZ);
    const th = rand() * Math.PI * 2;
    p.set(Math.cos(th) * r + 0.6, 0, Math.sin(th) * r);
    if (p.distanceTo(avoid) < 0.45) continue;
    p.y = heightAt(p.x, p.z) + 0.008 + rand() * 0.004;
    e.set(-Math.PI / 2 + (rand() - 0.5) * 0.3, 0, rand() * Math.PI * 2);
    q.setFromEuler(e);
    const k = 0.055 + rand() * 0.03;
    s.set(k, k, k);
    m.compose(p, q, s);
    mesh.setMatrixAt(i, m);
    delay[i] = rand() * 0.9;
    col.setRGB(1, 1, 1).lerp(new THREE.Color("#c98a9c"), rand() * 0.5);
    mesh.setColorAt(i, col);
    i++;
  }
  geo.setAttribute("aDelay", new THREE.InstancedBufferAttribute(delay, 1));
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, dispose: () => { geo.dispose(); mat.dispose(); } };
}
