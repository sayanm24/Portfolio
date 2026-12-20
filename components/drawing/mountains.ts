import * as THREE from "three";

/**
 * A ring of real 3D mountains around the lake: ridged-noise peaks, moonlit faces,
 * snow on the high flats, aurora tint, and mist at their feet that blends into
 * the horizon. Lower in the moon's direction so it rises over a valley.
 */

function hash2(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function ridged(x: number, y: number) {
  let s = 0, a = 0.5, f = 1, prev = 1;
  for (let i = 0; i < 6; i++) {
    let n = 1 - Math.abs(vnoise(x * f + i * 17.3, y * f - i * 9.1) * 2 - 1);
    n *= n;
    s += n * a * prev;
    prev = n;
    f *= 2.07;
    a *= 0.5;
  }
  return s;
}

const vert = /* glsl */ `
  varying vec3 vW;
  varying vec3 vN;
  #include <clipping_planes_pars_vertex>
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 mvPosition = viewMatrix * w;
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`;

const frag = /* glsl */ `
  uniform vec3 uMoonL;
  uniform vec3 uAuroraL;
  uniform vec3 uHaze;
  uniform float uWaterY;
  uniform float uReveal;
  varying vec3 vW;
  varying vec3 vN;
  #include <clipping_planes_pars_fragment>

  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p *= 2.1; a *= 0.5; } return s; }

  void main() {
    #include <clipping_planes_fragment>
    vec3 n = normalize(vN);
    float lit = max(dot(n, uMoonL), 0.0);
    float wrap = max(dot(n, uMoonL) * 0.5 + 0.5, 0.0);
    float slope = 1.0 - n.y;
    float h = vW.y - uWaterY;
    // Rock: deep navy in shadow, cool blue-violet where the moon hits.
    float grain = fbm(vW.xz * 0.35 + vW.y * 0.2);
    vec3 shadowC = vec3(0.012, 0.015, 0.045);
    vec3 litC = vec3(0.11, 0.12, 0.28);
    vec3 col = mix(shadowC, litC, pow(lit, 0.8)) * (0.8 + 0.4 * grain);
    col += vec3(0.03, 0.03, 0.07) * wrap;
    // Snow on high, gentle ground.
    float snowLine = 11.0 + 2.5 * fbm(vW.xz * 0.08);
    float snow = smoothstep(snowLine, snowLine + 1.2, h) * smoothstep(0.75, 0.4, slope) * (0.6 + 0.4 * grain);
    col = mix(col, vec3(0.45, 0.5, 0.75) * (0.2 + 0.8 * lit), snow * 0.8);
    // Aurora glow on faces turned towards it.
    col += vec3(0.04, 0.22, 0.16) * max(dot(n, uAuroraL), 0.0) * smoothstep(1.0, 6.0, h) * 0.6;
    // Atmospheric perspective + mist at the feet.
    float dist = length(vW.xz - cameraPosition.xz);
    float haze = smoothstep(50.0, 150.0, dist) * 0.6;
    float mist = smoothstep(2.5, 0.0, h) * 0.6;
    col = mix(col, uHaze, clamp(haze + mist * (1.0 - haze), 0.0, 0.92));
    gl_FragColor = vec4(col * uReveal, 1.0);
  }
`;

export function createMountains(opts: { moonL: THREE.Vector3; auroraL: THREE.Vector3; moonDir: THREE.Vector3; waterY: number; lite?: boolean }) {
  const nT = opts.lite ? 360 : 720;
  const nR = opts.lite ? 36 : 64;
  const r0 = 55, r1 = 125;
  const moonAz = Math.atan2(opts.moonDir.z, opts.moonDir.x);
  const pos = new Float32Array((nT + 1) * (nR + 1) * 3);
  let k = 0;
  for (let j = 0; j <= nR; j++) {
    const r = r0 + (r1 - r0) * Math.pow(j / nR, 1.15);
    for (let i = 0; i <= nT; i++) {
      const th = (i / nT) * Math.PI * 2;
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const ring = THREE.MathUtils.smoothstep(r, r0 + 1, r0 + 14) * (1 - THREE.MathUtils.smoothstep(r, r1 - 8, r1));
      let dA = Math.atan2(Math.sin(th - moonAz), Math.cos(th - moonAz));
      const valley = 1 - 0.65 * Math.exp(-(dA * dA) / 0.12);
      const amp = THREE.MathUtils.lerp(0.45, 1.0, THREE.MathUtils.smoothstep(r, r0 + 8, r0 + 30));
      const peaks = Math.pow(ridged(x * 0.024, z * 0.024), 1.7) * 17 + Math.pow(ridged(x * 0.1, z * 0.1), 1.5) * 3.2 + ridged(x * 0.3, z * 0.3) * 0.7;
      const y = opts.waterY - 0.6 + ring * valley * amp * peaks;
      pos[k++] = x;
      pos[k++] = y;
      pos[k++] = z;
    }
  }
  const idx: number[] = [];
  for (let j = 0; j < nR; j++)
    for (let i = 0; i < nT; i++) {
      const a = j * (nT + 1) + i;
      const b = a + nT + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const uniforms = {
    uMoonL: { value: opts.moonL.clone().normalize() },
    uAuroraL: { value: opts.auroraL.clone().normalize() },
    uHaze: { value: new THREE.Color().setRGB(0.05, 0.045, 0.13) },
    uWaterY: { value: opts.waterY },
    uReveal: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, clipping: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms, dispose: () => { geo.dispose(); mat.dispose(); } };
}
