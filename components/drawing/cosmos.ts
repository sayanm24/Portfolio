import * as THREE from "three";

/**
 * Anime night sky dome + lake. Above the horizon: violet Milky Way with bright
 * star knots, dense stars with glints, a crescent moon, aurora curtains, low
 * clouds and layered mountains. Below the horizon: a still lake that mirrors
 * all of it, broken up by slow ripples.
 */

const vert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww; // always at the far plane
  }
`;

const funcs = (lite: boolean) => /* glsl */ `
  #define OCT ${lite ? 4 : 5}
  uniform float uTime;
  uniform float uReveal;
  uniform float uWaterY;
  uniform vec3 uBandN;
  uniform vec3 uCore;
  uniform vec3 uMoon;
  uniform vec3 uAurora;
  float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float n3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < OCT; i++) { s += a * n3(p); p = p * 2.02 + 1.7; a *= 0.5; } return s; }
  float ridge(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * (1.0 - abs(n3(p) * 2.0 - 1.0)); p = p * 2.1 + 3.1; a *= 0.5; } return s; }

  vec3 starTint(float k) {
    vec3 c = mix(vec3(1.0, 0.72, 0.5), vec3(1.0, 0.96, 0.92), smoothstep(0.0, 0.4, k));
    return mix(c, vec3(0.7, 0.8, 1.0), smoothstep(0.55, 1.0, k));
  }

  // Stars: ~1px Gaussians; the brightest get a soft four-point glint.
  vec3 starLayer(vec3 d, float scale, float density, float gain, float glint) {
    vec3 p = d * scale;
    vec3 c = floor(p);
    float h = h31(c);
    if (h > density) return vec3(0.0);
    vec3 o = vec3(h31(c + 7.1), h31(c + 3.7), h31(c + 9.3)) * 0.7 + 0.15;
    vec3 dv = fract(p) - o;
    dv -= d * dot(dv, d);
    float px = max(length(fwidth(p)), 1e-4) * 0.75;
    float b = 0.12 + 5.0 * pow(h31(c + 2.2), 10.0);
    float tw = 0.8 + 0.2 * sin(uTime * (2.0 + h * 5.0) + h * 90.0);
    float s = exp(-dot(dv, dv) / (px * px));
    if (glint > 0.0 && b > 1.2) {
      vec3 e = normalize(cross(d, vec3(0.0, 1.0, 0.0)) + 1e-4);
      vec3 nn = cross(e, d);
      float x = abs(dot(dv, e)) / px, y = abs(dot(dv, nn)) / px;
      s += glint * (exp(-x * 0.35) * exp(-y * y * 2.0) + exp(-y * 0.35) * exp(-x * x * 2.0)) * 0.35;
    }
    return starTint(h31(c + 5.5)) * b * gain * tw * s;
  }

  float angTo(vec3 a, vec3 b) { return acos(clamp(dot(a, b), -1.0, 1.0)); }

  vec3 sky(vec3 d, float moonK) {
    float up = max(d.y, 0.0);
    // Base: deep navy overhead, violet-blue at the horizon.
    vec3 col = mix(vec3(0.045, 0.035, 0.12), vec3(0.006, 0.008, 0.035), smoothstep(0.0, 0.7, up));

    // Milky Way.
    float off = dot(d, uBandN);
    vec3 u1 = normalize(uCore - uBandN * dot(uCore, uBandN));
    vec3 u2 = cross(uBandN, u1);
    float along = atan(dot(d, u2), dot(d, u1));
    float core = exp(-along * along / 0.5);
    float width = 0.12 + 0.06 * core;
    float band = exp(-off * off / (width * width));
    float clouds = fbm(d * 4.5 + 4.0);
    float fine = fbm(d * 14.0 + 1.0);
    float lanes = smoothstep(0.5, 0.7, fbm(d * vec3(9.0, 11.0, 9.0) + 11.0));
    float mw = band * (0.25 + 1.2 * clouds * clouds) * (0.5 + 0.9 * core) * (0.7 + 0.6 * fine);
    mw *= 1.0 - 0.75 * lanes * band;
    vec3 mwCol = mix(vec3(0.42, 0.30, 0.95), vec3(0.85, 0.45, 0.95), smoothstep(0.4, 0.8, clouds));
    mwCol = mix(mwCol, vec3(1.0, 0.85, 0.75), core * 0.5 * smoothstep(0.55, 0.8, fine));
    col += mwCol * mw * 0.3;
    // Bright knots of stars inside the band.
    float knots = pow(smoothstep(0.62, 0.85, fbm(d * 30.0 + 7.0)), 2.0) * band;
    col += vec3(1.0, 0.9, 0.85) * knots * 0.35;

    // Stars, very dense along the band.
    float dens = 1.0 + 4.0 * band;
    col += starLayer(d, 600.0, 0.012 * dens, 0.55, 0.0);
    col += starLayer(d, 300.0, 0.014 * dens, 0.75, 0.0);
    col += starLayer(d, 130.0, 0.016, 1.0, 0.0);
    col += starLayer(d, 55.0, 0.016, 1.6, 1.0);

    // Aurora: curtains along the horizon, green at the hem fading to violet at the top.
    vec2 ah = normalize(uAurora.xz);
    vec2 dh = normalize(d.xz + 1e-5);
    float rel = atan(dh.x * ah.y - dh.y * ah.x, dot(dh, ah));
    float env = smoothstep(0.95, 0.2, abs(rel)) * smoothstep(0.25, 0.6, fbm(vec3(rel * 1.6, uTime * 0.04, 6.0)));
    float base = 0.07 + 0.06 * sin(rel * 3.4 + uTime * 0.12) + 0.04 * (fbm(vec3(rel * 3.0, uTime * 0.05, 1.0)) - 0.5);
    float hgt = d.y - base;
    if (hgt > -0.01 && env > 0.0) {
      float rays = fbm(vec3(rel * 70.0, hgt * 2.0, uTime * 0.25));
      rays = pow(rays, 2.5) * 2.5;
      float fold = 0.55 + 0.45 * sin(rel * 11.0 + uTime * 0.35 + fbm(vec3(rel * 4.0, uTime * 0.1, 3.0)) * 5.0);
      float vert = exp(-max(hgt, 0.0) / 0.13) * smoothstep(-0.01, 0.006, hgt);
      float hem = exp(-max(hgt, 0.0) / 0.018) * smoothstep(-0.01, 0.0, hgt);
      vec3 ac = mix(vec3(0.15, 1.0, 0.55), vec3(0.1, 0.85, 0.8), smoothstep(0.0, 0.08, hgt));
      ac = mix(ac, vec3(0.55, 0.25, 0.95), smoothstep(0.08, 0.26, hgt));
      col += ac * env * (vert * rays * fold * 0.4 + hem * fold * 0.35);
    }

    // Crescent moon with glow.
    float md = angTo(d, uMoon);
    float mr = 0.034;
    vec3 side = normalize(cross(uMoon, vec3(0.0, 1.0, 0.0)));
    vec3 shadowC = normalize(uMoon + side * mr * 0.62 + vec3(0.0, mr * 0.25, 0.0));
    float disk = smoothstep(mr, mr * 0.94, md);
    float lit = disk * smoothstep(mr * 0.88, mr * 1.0, angTo(d, shadowC));
    float maria = fbm(d * 400.0);
    col += vec3(1.0, 0.96, 0.88) * lit * (3.0 - 0.9 * smoothstep(0.45, 0.7, maria)) * moonK;
    col += vec3(0.6, 0.65, 0.95) * (0.09 * exp(-md / 0.05) + 0.03 * exp(-md / 0.3));

    // Low violet clouds hugging the mountains.
    float cl = smoothstep(0.5, 0.75, fbm(vec3(d.x * 4.0, d.y * 22.0, d.z * 4.0) + 2.0)) * smoothstep(0.16, 0.03, up) * smoothstep(0.0, 0.03, up);
    col = mix(col, vec3(0.16, 0.10, 0.30) + vec3(0.1, 0.25, 0.2) * env * 0.3, cl * 0.75);

    // Mountains: far hazy range, then a darker near range.
    float az = atan(d.x, d.z);
    vec3 ap = vec3(cos(az), sin(az), 0.0);
    // Only the most distant, hazy range lives in the sky; the real mountains are 3D.
    float far = 0.012 + 0.075 * pow(ridge(ap * 3.2 + 5.0), 2.6);
    float mFar = smoothstep(far + 0.002, far - 0.002, up);
    vec3 farCol = mix(vec3(0.07, 0.065, 0.17), vec3(0.11, 0.1, 0.24), smoothstep(far - 0.03, far, up));
    farCol += vec3(0.05, 0.25, 0.18) * env * smoothstep(far - 0.01, far, up) * 0.3; // aurora rim
    col = mix(col, farCol, mFar);
    return col;
  }

  vec3 water(vec3 d, vec3 cam, vec3 hitP) {
    // Mirror the sky, distorted by ripples; stronger reflection at grazing angles.
    float tHit = length(hitP - cam);
    vec2 wp = hitP.xz;
    vec2 rip = vec2(n3(vec3(wp * 0.7, uTime * 0.35)), n3(vec3(wp * 1.9 + 5.0, uTime * 0.5))) - 0.5;
    rip += (vec2(n3(vec3(wp * 5.0, uTime * 0.8)), n3(vec3(wp * 5.0 + 9.0, uTime * 0.8))) - 0.5) * 0.4;
    float k = 0.045 / (1.0 + tHit * 0.02);
    vec3 r = normalize(vec3(d.x + rip.x * k, max(-d.y, 0.0015), d.z + rip.y * k));
    float fres = 0.45 + 0.55 * pow(1.0 - min(1.0, -d.y * 4.0), 3.0);
    vec3 c = min(sky(r, 0.0), vec3(0.85)) * fres + vec3(0.004, 0.006, 0.02);
    // The moon's reflection: a glittering path towards the viewer, not a mirror image.
    vec2 mh = normalize(uMoon.xz), dh = normalize(d.xz);
    float mAz = atan(dh.x * mh.y - dh.y * mh.x, dot(dh, mh));
    float path = exp(-mAz * mAz / 0.0018) * smoothstep(0.35, 0.0, -d.y);
    float glit = pow(n3(vec3(wp * vec2(9.0, 2.5), uTime * 1.6)), 6.0) * 9.0;
    c += vec3(1.0, 0.95, 0.85) * path * (0.08 + glit);
    return c;
  }
`;

const domeFrag = (lite: boolean) => funcs(lite) + /* glsl */ `
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    vec3 col;
    if (d.y >= 0.0) col = sky(d, 1.0);
    else {
      float tHit = (cameraPosition.y - uWaterY) / max(-d.y, 1e-4);
      // Nearer than the lake mesh's rim it is hidden anyway: skip the work.
      col = tHit < 80.0 ? vec3(0.004, 0.006, 0.02) : water(d, cameraPosition, cameraPosition + d * tHit);
    }
    gl_FragColor = vec4(col * uReveal, 1.0);
  }
`;

const waterVert = /* glsl */ `
  uniform mat4 uTexM;
  varying vec3 vW;
  varying vec4 vRP;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vRP = uTexM * w;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const waterFrag = (lite: boolean) => funcs(lite) + /* glsl */ `
  uniform sampler2D tRefl;
  uniform float uRefl;
  varying vec3 vW;
  varying vec4 vRP;
  void main() {
    vec3 d = normalize(vW - cameraPosition);
    vec3 c = water(d, cameraPosition, vW);
    if (uRefl > 0.0) {
      // Mirrored geometry (mountains, the tree, the island) from the reflection pass, rippled.
      vec2 wp = vW.xz;
      vec2 rip = vec2(n3(vec3(wp * 0.7, uTime * 0.35)), n3(vec3(wp * 1.9 + 5.0, uTime * 0.5))) - 0.5;
      rip += (vec2(n3(vec3(wp * 5.0, uTime * 0.8)), n3(vec3(wp * 5.0 + 9.0, uTime * 0.8))) - 0.5) * 0.4;
      float dist = length(vW - cameraPosition);
      vec2 uv = vRP.xy / vRP.w + rip * 0.03 / (1.0 + dist * 0.04);
      vec4 g = texture2D(tRefl, uv);
      float fres = 0.5 + 0.5 * pow(1.0 - min(1.0, -d.y * 4.0), 3.0);
      c = mix(c, g.rgb * fres * 0.85 + vec3(0.004, 0.006, 0.02), clamp(g.a, 0.0, 1.0) * uRefl);
    }
    gl_FragColor = vec4(c * uReveal, 1.0);
  }
`;

export function createCosmos(opts: { bandN: THREE.Vector3; core: THREE.Vector3; moon: THREE.Vector3; aurora: THREE.Vector3; waterY: number; lite?: boolean }) {
  const uniforms = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uWaterY: { value: opts.waterY },
    uBandN: { value: opts.bandN },
    uCore: { value: opts.core },
    uMoon: { value: opts.moon },
    uAurora: { value: opts.aurora },
  };
  const geo = new THREE.SphereGeometry(90, 64, 40);
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: domeFrag(!!opts.lite), uniforms, side: THREE.BackSide, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  // The dome follows the camera so the horizon and the lake reflection stay correct.
  mesh.onBeforeRender = (_r, _s, cam) => { mesh.position.copy(cam.position); mesh.updateMatrixWorld(); };
  // Lake surface near the island (beyond it the dome's lower half carries on seamlessly).
  const wGeo = new THREE.CircleGeometry(85, 96);
  const wUniforms = { ...uniforms, tRefl: { value: null as THREE.Texture | null }, uTexM: { value: new THREE.Matrix4() }, uRefl: { value: 0 } };
  const wMat = new THREE.ShaderMaterial({ vertexShader: waterVert, fragmentShader: waterFrag(!!opts.lite), uniforms: wUniforms });
  const water = new THREE.Mesh(wGeo, wMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = opts.waterY;
  water.frustumCulled = false;
  return { mesh, water, uniforms, waterUniforms: wUniforms, dispose: () => { geo.dispose(); mat.dispose(); wGeo.dispose(); wMat.dispose(); } };
}
