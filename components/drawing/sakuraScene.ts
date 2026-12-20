import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { createGuy } from "./guy";
import { buildTubes, createBarkMaterial, generateTree } from "./tree";
import { createBlossoms, createFallingPetals, createPetalCarpet } from "./flowers";
import { createCosmos } from "./cosmos";
import { createMountains } from "./mountains";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

/**
 * Auto-playing anime night scene: a green code skeleton grows into a big cherry
 * tree on a small island in a lake, under the Milky Way, a crescent moon and an
 * aurora. It blossoms while a guy sketches under it; the camera moves in beside
 * him, then dives into one flower.
 */

export type SakuraPhase = "skeleton" | "wood" | "blossoms" | "petals" | "zoom";

export interface SakuraOptions {
  onPhase?: (p: SakuraPhase) => void;
  /** 0..1 while the camera dives into the blossom. */
  onZoom?: (t: number) => void;
  onDone?: () => void;
  lite?: boolean;
  /** Tests: no animation loop; call renderAt(). */
  manual?: boolean;
}

/** Timeline in seconds. */
const T = {
  skel: [0.4, 4.6],
  wood: [4.2, 6.6],
  bloom: [6.2, 9.4],
  petals: 8.6,
  carpet: [8.6, 15.5],
  heroIn: [9.6, 12.4],
  zoom: [15.0, 17.0],
  done: 17.02,
};
/** Wide-shot orbit: start angle and speed (rad, rad/s). */
const A0 = 0.3;
const A_SPEED = 0.028;
/** Tree scale and lake level. */
const SIZE = 1.4;
const WATER_Y = -0.18;

const sstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const skelVert = /* glsl */ `
  uniform float uGrow;
  attribute vec3 aCenter; attribute float aBirth;
  varying float vB;
  void main() {
    float k = smoothstep(aBirth, aBirth + 0.06, uGrow);
    vec3 p = aCenter + (position - aCenter) * mix(0.3, 1.0, k);
    vB = aBirth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const skelFrag = /* glsl */ `
  uniform float uGrow; uniform float uOpacity; uniform vec3 uColor;
  varying float vB;
  void main() {
    if (vB > uGrow) discard;
    float front = smoothstep(0.04, 0.0, uGrow - vB) * (1.0 - 0.6 * smoothstep(0.4, 0.9, vB));
    gl_FragColor = vec4(uColor * (0.16 + 1.1 * front), uOpacity * (0.3 + front));
  }
`;

const pointVert = /* glsl */ `
  uniform float uScale; uniform float uMax; uniform float uTime; uniform float uBloom;
  attribute float aSize; attribute float aSeed; attribute float aDelay;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float g = smoothstep(aDelay, aDelay + 0.2, uBloom);
    vA = (0.6 + 0.4 * sin(uTime * 2.0 + aSeed * 30.0)) * g * smoothstep(1.5, 4.5, -mv.z); // no blobs right in front of the lens
    gl_PointSize = min(aSize * uScale / max(-mv.z, 0.01), uMax);
    gl_Position = projectionMatrix * mv;
  }
`;
const pointFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uOpacity;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    a *= a * vA * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

export function createSakuraScene(canvas: HTMLCanvasElement, opts: SakuraOptions = {}) {
  const lite = !!opts.lite;
  const rand = mulberry32(20261221);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x020108, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color().setRGB(0.012, 0.012, 0.035), 0.018);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 300);

  const gl = renderer.getContext();
  const maxPoint = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] || 256;
  const disposables: { dispose(): void }[] = [];
  const keep = <D extends { dispose(): void }>(x: D) => (disposables.push(x), x);

  const C = (hex: string) => new THREE.Color(hex);
  const green = C("#4dff8a");
  const UP = new THREE.Vector3(0, 1, 0);
  const scaleU = { value: 1 };
  const timeU = { value: 0 };
  const maxU = { value: maxPoint };
  const growU = { value: 0 };
  const woodGrowU = { value: 0 };
  const bloomU = { value: 0 };
  const glowU = { value: 0 };
  const petalsU = { value: 0 };
  const carpetU = { value: 0 };
  const grassU = { value: 0 };

  // ---- Layout. The wide shots look along `heroFwd`; the guy sits on the trunk's right
  // side from there, so the hero shot (him on the left, lake + aurora on the right)
  // and the wide shots share the same sky.
  const heroA = A0 + T.heroIn[0] * A_SPEED;
  const heroFwd = new THREE.Vector3(-Math.sin(heroA), 0, -Math.cos(heroA));
  const heroRight = new THREE.Vector3(Math.cos(heroA), 0, -Math.sin(heroA));
  const guyAngle = Math.atan2(heroRight.x, heroRight.z);
  const guyDir = heroRight.clone();
  const skyDir = (az: number, el: number) =>
    heroFwd.clone().multiplyScalar(Math.cos(az)).addScaledVector(heroRight, Math.sin(az)).multiplyScalar(Math.cos(el)).addScaledVector(UP, Math.sin(el)).normalize();

  const cosmos = createCosmos({
    bandN: new THREE.Vector3().crossVectors(skyDir(-0.5, 0.02), skyDir(0.55, 0.95)).normalize(),
    core: skyDir(-0.15, 0.25),
    moon: skyDir(-0.33, 0.2),
    aurora: skyDir(0.35, 0),
    waterY: WATER_Y,
    lite,
  });
  disposables.push(cosmos);
  scene.add(cosmos.mesh, cosmos.water);

  // Real 3D mountains around the lake, side-lit so every ridge reads.
  const mountains = createMountains({ moonL: skyDir(1.35, 0.35), auroraL: skyDir(0.35, 0.1), moonDir: skyDir(-0.33, 0.2), waterY: WATER_Y, lite });
  disposables.push(mountains);
  scene.add(mountains.mesh);

  // ---- Tree.
  const tree = generateTree(rand, lite ? 4 : 5, guyAngle, SIZE, guyDir.clone().multiplyScalar(0.75).addScaledVector(heroFwd, 0.45).normalize());
  const woodGeo = keep(buildTubes(tree, [18, 12, 9, 7, 5, 4]));
  const skelGeo = keep(buildTubes(tree, [7, 6, 5, 4, 3, 3]));
  const barkMat = keep(createBarkMaterial(woodGrowU, green));
  const wood = new THREE.Mesh(woodGeo, barkMat);
  wood.receiveShadow = true;
  scene.add(wood);
  const skelMat = keep(new THREE.ShaderMaterial({
    vertexShader: skelVert, fragmentShader: skelFrag, wireframe: true, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uGrow: growU, uOpacity: { value: 1 }, uColor: { value: green } },
  }));
  const skel = new THREE.Mesh(skelGeo, skelMat);
  skel.renderOrder = 2;
  scene.add(skel);
  const top = tree.box.max.y;
  const R = tree.rXZ;

  // ---- Island: a low grassy mound with an irregular shore sloping into the lake.
  const islandR = R * 1.05 + 1.2;
  const shoreR = (th: number) => islandR * (1 + 0.12 * Math.sin(3 * th + 1.3) + 0.06 * Math.sin(7 * th + 0.4) + 0.03 * Math.sin(13 * th));
  const heightAt = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    const e = shoreR(Math.atan2(z, x));
    const k = r / e;
    const mound = 0.12 * (1 - Math.min(1, k * k));
    const drop = THREE.MathUtils.smoothstep(k, 0.82, 1.08);
    return THREE.MathUtils.lerp(mound, WATER_Y - 0.25, drop);
  };
  const islandGeo = keep(new THREE.RingGeometry(0.001, islandR * 1.35, 160, 40));
  {
    const p = islandGeo.getAttribute("position") as THREE.BufferAttribute;
    const cols: number[] = [];
    const grassC = C("#1b2b2a"), soilC = C("#2a2028"), shoreC = C("#3a3340");
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i); // ring lies in XY before rotation: world z = -y
      const h = heightAt(x, -y);
      p.setZ(i, h);
      const r = Math.hypot(x, y);
      const k = r / shoreR(Math.atan2(-y, x));
      c.copy(soilC).lerp(grassC, THREE.MathUtils.smoothstep(r, 0.6 * SIZE, 1.6 * SIZE)).lerp(shoreC, THREE.MathUtils.smoothstep(k, 0.78, 0.95));
      c.multiplyScalar(0.85 + rand() * 0.3);
      cols.push(c.r, c.g, c.b);
    }
    islandGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    islandGeo.computeVertexNormals();
  }
  const islandMat = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  const island = new THREE.Mesh(islandGeo, islandMat);
  island.rotation.x = -Math.PI / 2;
  island.receiveShadow = true;
  scene.add(island);

  // Grass blades, swaying.
  const grass = (() => {
    const bladeH = 0.16;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-0.008, 0, 0, 0.008, 0, 0, -0.005, bladeH * 0.5, 0.004, 0.005, bladeH * 0.5, 0.004, 0, bladeH, 0.012], 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute([0.06, 0.1, 0.09, 0.06, 0.1, 0.09, 0.1, 0.17, 0.15, 0.1, 0.17, 0.15, 0.2, 0.3, 0.26], 3));
    g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    g.computeVertexNormals();
    keep(g);
    const mat = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = timeU;
      s.uniforms.uGrass = grassU;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime; uniform float uGrass;")
        .replace("#include <begin_vertex>", `
          vec3 transformed = position;
          transformed.y *= uGrass;
          float sway = sin(uTime * 1.4 + instanceMatrix[3].x * 0.8 + instanceMatrix[3].z * 0.6) * 0.035 + sin(uTime * 3.1 + instanceMatrix[3].x * 3.0) * 0.01;
          transformed.x += sway * (position.y / 0.16) * (position.y / 0.16);`);
    };
    const count = lite ? 3500 : 11000;
    const blades = new THREE.InstancedMesh(g, mat, count);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
    const guyP = guyDir.clone().multiplyScalar(0.68 * SIZE / 1.4 + 0.3);
    let n = 0;
    while (n < count) {
      const th = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * shoreR(th) * 0.86;
      pos.set(Math.cos(th) * r, 0, Math.sin(th) * r);
      if (r < 0.55 * SIZE) continue;
      if (pos.distanceTo(guyP) < 0.5) continue;
      pos.y = heightAt(pos.x, pos.z) - 0.01;
      q.setFromAxisAngle(UP, rand() * Math.PI * 2);
      const s = 0.6 + rand() * 0.9;
      sc.set(1, s, 1);
      m.compose(pos, q, sc);
      blades.setMatrixAt(n++, m);
    }
    blades.receiveShadow = true;
    scene.add(blades);
    return blades;
  })();

  // ---- Blossoms + soft glow around them.
  const blossoms = createBlossoms(tree, lite ? 4000 : 10500, rand, { bloom: bloomU, time: timeU, glow: glowU }, 1.12);
  disposables.push(blossoms);
  scene.add(blossoms.mesh);

  const hz = blossoms.positions;
  const hPos: number[] = [], hSize: number[] = [], hSeed: number[] = [], hDelay: number[] = [];
  const delays = (blossoms.mesh.geometry.getAttribute("aDelay") as THREE.BufferAttribute).array as Float32Array;
  for (let i = 0; i < blossoms.count; i += 3) {
    hPos.push(hz[i * 3], hz[i * 3 + 1], hz[i * 3 + 2]);
    hSize.push(0.4 + rand() * 0.4);
    hSeed.push(rand());
    hDelay.push(delays[i]);
  }
  const hazeGeo = keep(new THREE.BufferGeometry());
  hazeGeo.setAttribute("position", new THREE.Float32BufferAttribute(hPos, 3));
  hazeGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(hSize, 1));
  hazeGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(hSeed, 1));
  hazeGeo.setAttribute("aDelay", new THREE.Float32BufferAttribute(hDelay, 1));
  const hazeMat = keep(new THREE.ShaderMaterial({
    vertexShader: pointVert, fragmentShader: pointFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uScale: scaleU, uMax: maxU, uTime: timeU, uBloom: bloomU, uColor: { value: C("#ff8fc0") }, uOpacity: { value: 0.08 } },
  }));
  const haze = new THREE.Points(hazeGeo, hazeMat);
  haze.renderOrder = 3;
  scene.add(haze);

  // ---- The guy, sitting against the trunk.
  const guy = createGuy();
  const guyPos = guyDir.clone().multiplyScalar(0.3 * SIZE + 0.26);
  guyPos.y = heightAt(guyPos.x, guyPos.z);
  guy.group.position.copy(guyPos);
  guy.group.rotation.y = guyAngle;
  guy.group.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = !lite; o.receiveShadow = !lite; } });
  scene.add(guy.group);
  disposables.push(guy.texture, guy);
  const guyWireMat = keep(new THREE.MeshBasicMaterial({ color: green, wireframe: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  const guyWire = guy.group.clone(true);
  guyWire.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = guyWireMat; });
  scene.add(guyWire);
  guy.materials.forEach((m) => { m.transparent = true; m.opacity = 0; disposables.push(m); });

  // ---- Petals.
  const falling = createFallingPetals(tree, lite ? 350 : 900, rand, { time: timeU, petals: petalsU });
  disposables.push(falling);
  scene.add(falling.mesh);
  const carpet = createPetalCarpet(tree, lite ? 1400 : 3400, rand, { carpet: carpetU }, guyPos.clone().addScaledVector(guyDir, 0.3), (x, z) => Math.max(heightAt(x, z), WATER_Y), islandR * 1.5);
  disposables.push(carpet);
  scene.add(carpet.mesh);

  // ---- Skeleton-phase ground: code ring + green sparks.
  const ringMat = keep(new THREE.MeshBasicMaterial({ color: green, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const ringR = Math.max(2.4, R * 0.7);
  const ring = new THREE.Mesh(keep(new THREE.RingGeometry(ringR, ringR + 0.06, 200)), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.15;
  scene.add(ring);
  const gPos: number[] = [], gSize: number[] = [], gSeed: number[] = [], gDelay: number[] = [];
  for (let i = 0; i < (lite ? 350 : 800); i++) {
    const r = Math.sqrt(rand()) * ringR * 0.92;
    const th = rand() * Math.PI * 2;
    const x = Math.cos(th) * r, z = Math.sin(th) * r;
    gPos.push(x, heightAt(x, z) + rand() * 0.25, z);
    gSize.push(0.05 + rand() * 0.12);
    gSeed.push(rand());
    gDelay.push(0);
  }
  const sparkGeo = keep(new THREE.BufferGeometry());
  sparkGeo.setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3));
  sparkGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(gSize, 1));
  sparkGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(gSeed, 1));
  sparkGeo.setAttribute("aDelay", new THREE.Float32BufferAttribute(gDelay, 1));
  const sparkOpacity = { value: 0 };
  const sparkMat = keep(new THREE.ShaderMaterial({
    vertexShader: pointVert, fragmentShader: pointFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uScale: scaleU, uMax: maxU, uTime: timeU, uBloom: { value: 1 }, uColor: { value: green }, uOpacity: sparkOpacity },
  }));
  scene.add(new THREE.Points(sparkGeo, sparkMat));

  // ---- Mossy rocks around the roots.
  const rockMat = keep(new THREE.MeshStandardMaterial({ color: "#5d5868", roughness: 0.95, flatShading: true, transparent: true, opacity: 0 }));
  for (let i = 0; i < 26; i++) {
    const th = rand() * Math.PI * 2;
    const r = (0.75 + rand() * 1.4) * SIZE;
    const p = new THREE.Vector3(Math.cos(th) * r, 0, Math.sin(th) * r);
    if (p.distanceTo(guyPos.clone().addScaledVector(guyDir, 0.35)) < 0.8) continue;
    const s = (0.07 + rand() * 0.16) * (r < 1.4 * SIZE ? 1.3 : 1);
    const g = keep(new THREE.DodecahedronGeometry(s, 1));
    const pa = g.getAttribute("position") as THREE.BufferAttribute;
    for (let k = 0; k < pa.count; k++) pa.setXYZ(k, pa.getX(k) * (0.85 + rand() * 0.3), pa.getY(k) * (0.5 + rand() * 0.2), pa.getZ(k) * (0.85 + rand() * 0.3));
    g.computeVertexNormals();
    const rock = new THREE.Mesh(g, rockMat);
    rock.position.set(p.x, heightAt(p.x, p.z) + s * 0.15, p.z);
    rock.rotation.y = rand() * 6;
    rock.castShadow = rock.receiveShadow = !lite;
    scene.add(rock);
  }

  // ---- Lights: moonlight (shadows), aurora rim, violet sky fill, pink glow from the crown.
  const moon = new THREE.DirectionalLight(0xd4dcff, 1.45);
  moon.position.copy(skyDir(0.5, 0.75)).multiplyScalar(25);
  moon.castShadow = !lite;
  if (!lite) {
    moon.shadow.mapSize.set(2048, 2048);
    const sc = moon.shadow.camera;
    sc.left = sc.bottom = -(R + 2);
    sc.right = sc.top = R + 2;
    sc.near = 1;
    sc.far = 60;
    moon.shadow.bias = -0.0005;
    moon.shadow.normalBias = 0.02;
  }
  const auroraLight = new THREE.DirectionalLight(0x3fe8c4, 0.2);
  auroraLight.position.copy(skyDir(0.35, 0.15)).multiplyScalar(20);
  const hemi = new THREE.HemisphereLight(0x5c55a8, 0x1a1020, 0.75);
  const canopyLight = new THREE.PointLight(0xffc2d6, 0, R * 3, 1.2);
  canopyLight.position.set(0, top * 0.62, 0);
  const fill = new THREE.DirectionalLight(0xb9b0ff, 0.55);
  fill.position.copy(heroFwd).multiplyScalar(-10).add(new THREE.Vector3(0, 6, 0));
  // Soft key on the guy for the close shot (fades in with the move).
  const faceLight = new THREE.PointLight(0xffd6e4, 0, 3.5, 1.6);
  scene.add(moon, auroraLight, hemi, canopyLight, fill, faceLight);

  // ---- Post.
  // ---- Lake reflection pass: mirrors the mountains, the tree and the island into the water.
  const reflScale = lite ? 0.35 : 0.5;
  const reflector = new Reflector(new THREE.PlaneGeometry(400, 400), {
    textureWidth: 512, textureHeight: 512, clipBias: 0.003, multisample: lite ? 0 : 4,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = WATER_Y;
  reflector.renderOrder = -20;
  reflector.frustumCulled = false;
  const rMat = reflector.material as THREE.ShaderMaterial;
  rMat.colorWrite = false;
  rMat.depthWrite = false;
  const reflectorRender = reflector.onBeforeRender;
  const hideInReflection: THREE.Object3D[] = [cosmos.mesh, cosmos.water, haze, falling.mesh, carpet.mesh, grass, ring];
  const clearC = new THREE.Color();
  reflector.onBeforeRender = (r, sc, cam, geo, mat, group) => {
    const vis = hideInReflection.map((o) => o.visible);
    hideInReflection.forEach((o) => (o.visible = false));
    r.getClearColor(clearC);
    const a = r.getClearAlpha();
    r.setClearColor(0x000000, 0);
    reflectorRender.call(reflector, r, sc, cam, geo, mat, group);
    r.setClearColor(clearC, a);
    hideInReflection.forEach((o, i) => (o.visible = vis[i]));
  };
  scene.add(reflector);
  cosmos.waterUniforms.tRefl.value = reflector.getRenderTarget().texture;
  cosmos.waterUniforms.uTexM.value = rMat.uniforms.textureMatrix.value;
  cosmos.waterUniforms.uRefl.value = 1;
  disposables.push(reflector);

  const composer = new EffectComposer(renderer);
  composer.renderTarget1.samples = lite ? 0 : 4;
  composer.renderTarget2.samples = lite ? 0 : 4;
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.55, 0.6);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w * (lite ? 0.35 : 0.5), h * (lite ? 0.35 : 0.5));
    reflector.getRenderTarget().setSize(Math.round(w * dpr * reflScale), Math.round(h * dpr * reflScale));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // ---- Wide-shot framing: the whole tree fits between the caption and the step bar.
  const hull: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0)];
  for (const b of tree.branches) if (b.level >= 2) hull.push(b.pts[b.pts.length - 1]);
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * Math.PI * 2;
    hull.push(new THREE.Vector3(Math.cos(th) * 0.6 * SIZE, 0, Math.sin(th) * 0.6 * SIZE));
  }
  const crown = tree.box.getCenter(new THREE.Vector3());
  const fitTarget = new THREE.Vector3(crown.x * 0.8, top * 0.5, crown.z * 0.8);
  const tmp = new THREE.Vector3();
  const fF = new THREE.Vector3(), fR = new THREE.Vector3(), fU = new THREE.Vector3();
  function poseAt(angle: number, elev: number, d: number, tgt: THREE.Vector3, out: THREE.Vector3) {
    return out.set(Math.sin(angle) * Math.cos(elev), Math.sin(elev), Math.cos(angle) * Math.cos(elev)).multiplyScalar(d).add(tgt);
  }
  function fits(angle: number, elev: number, d: number, tgt: THREE.Vector3) {
    const pos = poseAt(angle, elev, d, tgt, tmp);
    fF.copy(tgt).sub(pos).normalize();
    fR.crossVectors(fF, UP).normalize();
    fU.crossVectors(fR, fF);
    const tanV = Math.tan(THREE.MathUtils.degToRad(40 / 2));
    const tanH = tanV * camera.aspect;
    for (const p of hull) {
      const vx = p.x - pos.x, vy = p.y - pos.y, vz = p.z - pos.z;
      const z = vx * fF.x + vy * fF.y + vz * fF.z;
      if (z <= 0.1) return false;
      const x = (vx * fR.x + vy * fR.y + vz * fR.z) / (z * tanH);
      const y = (vx * fU.x + vy * fU.y + vz * fU.z) / (z * tanV);
      if (Math.abs(x) > 0.92 || y > 0.8 || y < -0.8) return false;
    }
    return true;
  }
  function fitDistance(angle: number, elev: number, tgt: THREE.Vector3) {
    let lo = 2, hi = 100;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (fits(angle, elev, mid, tgt)) hi = mid; else lo = mid;
    }
    return hi;
  }

  // Pointer parallax.
  const mouse = new THREE.Vector2();
  const mouseS = new THREE.Vector2();
  const onMove = (e: PointerEvent) => mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  window.addEventListener("pointermove", onMove);

  const wideTarget = new THREE.Vector3();
  const widePos = new THREE.Vector3();
  function wide(t: number) {
    const angle = A0 + t * A_SPEED;
    const elev = 0.15;
    wideTarget.copy(fitTarget);
    const d = fitDistance(angle, elev, wideTarget);
    poseAt(angle, elev, d, wideTarget, widePos);
  }
  // Hero shot: low, at his right side, looking past him to the lake and the aurora.
  const heroPos = new THREE.Vector3();
  const heroTarget = new THREE.Vector3();
  function hero(t: number) {
    const push = sstep(T.heroIn[1], T.zoom[0], t);
    heroPos.copy(guyPos).addScaledVector(heroFwd, -1.75 + push * 0.25).addScaledVector(guyDir, 1.35).add(new THREE.Vector3(0, 0.78 - push * 0.04, 0));
    // Landscape: him on the left third, lake + aurora on the right. Portrait: centred on him.
    const wideK = THREE.MathUtils.clamp((camera.aspect - 0.6) / 0.9, 0, 1);
    heroTarget.copy(guyPos)
      .addScaledVector(heroFwd, THREE.MathUtils.lerp(0.7, 2.6, wideK))
      .addScaledVector(guyDir, THREE.MathUtils.lerp(-0.3, 0.25, wideK))
      .add(new THREE.Vector3(0, THREE.MathUtils.lerp(1.2, 1.55, wideK), 0));
  }

  const camPos = new THREE.Vector3();
  const target = new THREE.Vector3();
  let zoomFrom: { pos: THREE.Vector3; tgt: THREE.Vector3; flower: THREE.Vector3 } | null = null;

  // Thick limbs (trunk + first two orders) as sample points, to keep the dive path clear of wood.
  const limbPts: { p: THREE.Vector3; r: number }[] = [];
  for (const b of tree.branches) if (b.level <= 3) b.pts.forEach((p, i) => limbPts.push({ p, r: b.radii[i] }));
  const segDist = (a: THREE.Vector3, b: THREE.Vector3, p: THREE.Vector3) => {
    const ab = tmp.copy(b).sub(a);
    const k = THREE.MathUtils.clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
    return a.clone().addScaledVector(ab, k).distanceTo(p);
  };
  function pathClear(from: THREE.Vector3, to: THREE.Vector3) {
    for (const l of limbPts) if (l.p.distanceTo(to) > 0.25 && segDist(from, to, l.p) < l.r + 0.12) return false;
    return true;
  }

  function pickFlower(): THREE.Vector3 {
    const p = new THREE.Vector3();
    const ndc = new THREE.Vector3();
    let best = new THREE.Vector3(0, top * 0.8, 0);
    let bestScore = Infinity;
    const pos = blossoms.positions;
    for (let i = 0; i < blossoms.count; i += 2) {
      p.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      ndc.copy(p).project(camera);
      if (ndc.z > 1 || Math.abs(ndc.x) > 0.55 || ndc.y < 0.25 || ndc.y > 0.85) continue;
      const score = Math.hypot(ndc.x - 0.05, ndc.y - 0.55) * 2 + p.distanceTo(camera.position) * 0.35;
      if (score < bestScore && pathClear(camera.position, p)) { bestScore = score; best = p.clone(); }
    }
    return best;
  }

  let testCam: { pos: [number, number, number]; target: [number, number, number] } | null = null;
  let t = 0;
  let last = performance.now();
  let raf = 0;
  let phase: SakuraPhase | null = null;
  let finished = false;

  function step(dt: number) {
    timeU.value = t;
    cosmos.uniforms.uTime.value = t;
    cosmos.uniforms.uReveal.value = 0.3 + 0.7 * sstep(0, 3, t);
    mountains.uniforms.uReveal.value = cosmos.uniforms.uReveal.value;

    growU.value = sstep(T.skel[0], T.skel[1], t) * 1.001;
    woodGrowU.value = sstep(T.wood[0], T.wood[1], t) * 1.001;
    const woodDone = sstep(T.wood[1] - 0.6, T.wood[1] + 0.4, t);
    bloomU.value = sstep(T.bloom[0], T.bloom[1], t) * 1.2;
    glowU.value = 0.07 + 0.12 * sstep(T.bloom[0], T.bloom[1], t);
    petalsU.value = sstep(T.petals, T.petals + 1.2, t);
    carpetU.value = sstep(T.carpet[0], T.carpet[1], t);
    grassU.value = sstep(T.wood[0], T.wood[1] + 0.5, t);

    skelMat.uniforms.uOpacity.value = (1 - woodDone) * sstep(0, 0.4, t);
    skel.visible = skelMat.uniforms.uOpacity.value > 0.005;
    wood.castShadow = !lite && woodGrowU.value > 0.999;
    blossoms.mesh.castShadow = !lite && bloomU.value > 0.9;
    ringMat.opacity = (1 - woodDone) * sstep(0.1, 0.8, t) * 0.9;
    sparkOpacity.value = (1 - woodDone) * sstep(0.3, 1.5, t) * 0.9;
    rockMat.opacity = sstep(T.wood[0], T.wood[0] + 1.2, t);
    rockMat.transparent = rockMat.opacity < 1;
    const guyIn = sstep(T.skel[0] + 1.2, T.skel[1], t);
    guyWireMat.opacity = guyIn * (1 - woodDone) * 0.12;
    guyWire.visible = guyWireMat.opacity > 0.005;
    const guySolid = sstep(T.wood[0] + 0.6, T.wood[1], t);
    guy.materials.forEach((m) => {
      m.opacity = guySolid;
      m.transparent = guySolid < 1;
      m.depthWrite = guySolid > 0.5;
    });
    guy.update(t, t - (T.wood[1] - 0.6));
    canopyLight.intensity = sstep(T.bloom[0], T.bloom[1], t) * 1.3;
    faceLight.position.copy(guyPos).addScaledVector(heroFwd, -0.9).addScaledVector(guyDir, 0.9).add(new THREE.Vector3(0, 1.1, 0));
    faceLight.intensity = sstep(T.heroIn[0], T.heroIn[1], t) * 2.2;
    bloom.strength = THREE.MathUtils.lerp(0.5, 0.6, woodDone);

    const p: SakuraPhase = t < T.wood[0] ? "skeleton" : t < T.bloom[0] ? "wood" : t < T.petals ? "blossoms" : t < T.zoom[0] ? "petals" : "zoom";
    if (p !== phase) { phase = p; opts.onPhase?.(p); }

    mouseS.lerp(mouse, Math.min(1, dt * 3));
    if (t < T.zoom[0]) {
      wide(Math.min(t, T.heroIn[1]));
      hero(t);
      const k = easeInOut(Math.min(1, Math.max(0, (t - T.heroIn[0]) / (T.heroIn[1] - T.heroIn[0]))));
      camPos.copy(widePos).lerp(heroPos, k);
      // Arc over the move so it doesn't dip through the canopy.
      camPos.y += Math.sin(k * Math.PI) * 1.2;
      target.copy(wideTarget).lerp(heroTarget, k);
      const par = THREE.MathUtils.lerp(camPos.distanceTo(target) * 0.04, 0.12, k);
      camPos.addScaledVector(heroRight, mouseS.x * par);
      camPos.y -= mouseS.y * par * 0.5;
      camera.position.copy(camPos);
      camera.lookAt(target);
      camera.fov = THREE.MathUtils.lerp(40, 50, k);
    } else {
      if (!zoomFrom) {
        hero(T.zoom[0]);
        camera.position.copy(heroPos);
        camera.lookAt(heroTarget);
        camera.fov = 50;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        zoomFrom = { pos: heroPos.clone(), tgt: heroTarget.clone(), flower: pickFlower() };
      }
      const z = Math.min(1, (t - T.zoom[0]) / (T.zoom[1] - T.zoom[0]));
      // Gentle start, then accelerating into the flower: no lingering at the end.
      const e = Math.pow(z, 1.7);
      const tg = zoomFrom.tgt.clone().lerp(zoomFrom.flower, sstep(0, 0.4, z));
      const away = zoomFrom.pos.clone().sub(zoomFrom.flower);
      const d0 = away.length();
      const d = d0 * Math.pow(0.12 / d0, e); // log-space dolly into the flower
      camera.position.copy(zoomFrom.flower).addScaledVector(away.normalize(), d);
      camera.lookAt(tg);
      camera.fov = THREE.MathUtils.lerp(50, 34, e);
      opts.onZoom?.(z);
      if (t >= T.done && !finished) { finished = true; opts.onDone?.(); }
    }
    if (testCam) {
      camera.position.set(...testCam.pos);
      camera.lookAt(...testCam.target);
    }
    camera.updateProjectionMatrix();
    scaleU.value = renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    composer.render(dt);
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    step(dt);
  }
  if (!opts.manual) raf = requestAnimationFrame(frame);

  return {
    /** Jump to the hero shot, just before the dive into the blossom. */
    skip() {
      if (t < T.zoom[0] - 1.2) t = T.zoom[0] - 1.2;
    },
    /** Tests: render one frame at a fixed time (optionally from a given camera). */
    renderAt(time: number, cam?: { pos: [number, number, number]; target: [number, number, number] }) {
      testCam = cam ?? null;
      if (time < T.zoom[0]) zoomFrom = null;
      if (zoomFrom === null && time > T.zoom[0]) { t = T.zoom[0]; step(0); }
      t = time;
      step(1 / 60);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      disposables.forEach((d) => d.dispose());
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type SakuraScene = ReturnType<typeof createSakuraScene>;
