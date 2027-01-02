// Rendering foundations: shared uniforms, layered height fog, the material factory, and a mesh builder.
import * as THREE from 'three';
import { TAU } from './math.js';
export { THREE };

// What is hidden needs no places worked out: hundreds of the dead keep their bones while nobody sees them. force (a parent has moved, or somebody asks) still does it.
{ const O = THREE.Object3D.prototype, all = O.updateMatrixWorld; O.updateMatrixWorld = function (force) { if (this.visible || force) all.call(this, force); }; }

const u = value => ({ value });
/** Uniforms shared by every material. Changing one here changes the whole scene. */
/** How far anybody can see, in metres. The same on every device, so that nobody sees further than another. */
export const VIEW = 165;
export const U = {
  uTime: u(0), uWind: u(0.35), uWet: u(0), uRain: u(0), uFine: u(1) /* 0 on low quality: no running water, no rings, no gleam */, uMist: u(0.2), uNoise: u(null), 
  uSun: u(new THREE.Vector3(0.4, 0.5, 0.6).normalize()), uSunCol: u(new THREE.Color(1, 0.9, 0.7)),
  uZenith: u(new THREE.Color(0.2, 0.4, 0.7)), uHorizon: u(new THREE.Color(0.8, 0.8, 0.8)), uCloud: u(0.4),
  uFog: u(new THREE.Color(0.7, 0.75, 0.75)), uGlow: u(new THREE.Color(0.8, 0.5, 0.2)), uFogK: u(new THREE.Vector3(0.002, 100, 0.03)), // density, base height, falloff
  uArc: u(new THREE.Vector4()), // the blue light of a bounty: position and strength
  uPop: u(new THREE.Vector4()), uPopCol: u(new THREE.Color(1, 0.6, 0.3)), // a flash of fire: position and strength
  uRoom: u(Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, 0, 0))), // roofed places, where little sky light comes in: middle and half size
  uTop: u([3.5, 3.5, 3.5]), uView: u(VIEW), uSight: u(0), // how high the roofs are, where the fog closes, and the sight of the demon
  uHaze: u(new THREE.Color(0.7, 0.75, 0.75)), uBank: u(null), uDrift: u(new THREE.Vector2()), uLand: u(null), uHalf: u(500), // the colour of the air far away, the banks of fog and how far they have drifted, and how high the land is
  uSeen: u([0, 0, 0, 0, 0, 0]), // how much of each lamp the viewer can see
  uBounce: u(Array.from({ length: 6 }, () => new THREE.Vector4())), uBounceCol: u(new THREE.Color(0, 0, 0)), uDoorCol: u(new THREE.Color(0, 0, 0)), // for the three rooms: where the sun lights the floor and how much of it, then where the sky looks in (bounce.js)
  uNight: u(0), uLamp: u(Array.from({ length: 6 }, () => new THREE.Vector4(0, -999, 0, 0))), // how dark it is, and the six nearest lamps: position and power
};

/** Exponential fog that is thicker in the valleys, drifts in banks, glows towards the sun, and grows paler with the distance. airlight: what the air looks like far away; near by it is darker. */
export const FOG = /* glsl */`
uniform vec3 uFog, uHaze, uGlow, uSun, uFogK; uniform float uView, uSight; uniform sampler2D uBank; uniform vec2 uDrift;
vec3 inAir(vec3 dir, float far){ float m = max(dot(dir, uSun), 0.), m2 = m*m, m4 = m2*m2; return mix(uFog, uHaze, far) + uGlow * (.30*m2 + .70*m4*m4*m); }
vec3 airlight(vec3 dir){ return inAir(dir, 1.); }
vec3 fogLight(vec3 wp){ vec3 d = wp - cameraPosition; float L = length(d); return inAir(d/L, smoothstep(12., 120., L)); }
float fogAmount(vec3 wp){
  vec3 d = wp - cameraPosition; float L = length(d), k = uFogK.z, dy = d.y;
  float start = exp(-clamp(k*(cameraPosition.y - uFogK.y), -2.5, 9.));
  float t = clamp(k*dy, -7., 9.), avg = abs(t) < .01 ? 1. : (1. - exp(-t))/t;
  float bank = texture2D(uBank, wp.xz*.0052 + uDrift).r; bank = 1. + (bank - .5)*1.5*smoothstep(12., 45., L);
  return max(1. - exp(-uFogK.x * L * (.28 + start*avg) * clamp(bank, .45, 1.6)), smoothstep(uView*.62, uView*.98, length(d.xz)));
}
/** With the sight of the demon the world turns grey and dim. */
vec3 inSight(vec3 c){ return mix(c, dot(c, vec3(.3,.6,.1))*vec3(.42,.52,.66), uSight*.94); }
vec3 withFog(vec3 c, vec3 wp){ return inSight(mix(c, fogLight(wp), clamp(fogAmount(wp), 0., 1.))); }`;

// every solid surface: the flash of fire close by, and lamps at night
const NEAR = /* glsl */`
for (int i = 0; i < 3; i++) { vec2 e = uRoom[i].zw - abs(vW.xz - uRoom[i].xy); float k = smoothstep(-.02, .5, min(e.x, e.y))*step(vW.y, uTop[i]); reflectedLight.indirectDiffuse *= 1. - k*.72; reflectedLight.indirectSpecular *= 1. - k*.8;
  if (k > 0. && uBounce[i].w + uBounce[i + 3].w > .01) { vec3 a = uBounce[i].xyz - vW, b = uBounce[i + 3].xyz - vW; float a2 = dot(a, a), b2 = dot(b, b); mat3 vm = mat3(viewMatrix); reflectedLight.indirectDiffuse += diffuseColor.rgb*k*(uBounceCol*uBounce[i].w*(max(dot(normal, vm*a)/sqrt(a2 + .01), 0.)*.8 + .2)/(2.5 + a2) + uDoorCol*uBounce[i + 3].w*(max(dot(normal, vm*b)/sqrt(b2 + .01), 0.)*.8 + .2)/(3. + b2)); } }
if (uPop.w > .002) { vec3 pl = uPop.xyz - vW; float d2 = dot(pl, pl); if (d2 < 300.) reflectedLight.directDiffuse += diffuseColor.rgb*uPopCol*uPop.w*(max(dot(normal, (viewMatrix*vec4(pl, 0.)).xyz)/sqrt(d2 + .01), 0.)*.8 + .2)/(3. + d2*.8); }
if (uArc.w > .002) { vec3 pl = uArc.xyz - vW; float d2 = dot(pl, pl); if (d2 < 120.) { float k = 1. - d2/120.; reflectedLight.directDiffuse += diffuseColor.rgb*vec3(.22, .55, 1.6)*uArc.w*k*k*(max(dot(normal, (viewMatrix*vec4(pl, 0.)).xyz)/sqrt(d2 + .01), 0.)*.8 + .2)/(.6 + d2); } }
if (uNight > .01) for (int i = 0; i < 6; i++) { if (uLamp[i].w <= 0.) continue; vec3 pl = uLamp[i].xyz - vW; float d2 = dot(pl, pl); if (d2 > 576.) continue; float k = 1. - d2/576.; reflectedLight.directDiffuse += diffuseColor.rgb*vec3(1., .69, .38)*uLamp[i].w*k*k*(max(dot(normal, (viewMatrix*vec4(pl, 0.)).xyz)/sqrt(d2 + .01), 0.)*.85 + .15)/(6. + d2)*.32;
  if (sdWet > .02) { vec3 L = (viewMatrix*vec4(pl, 0.)).xyz/sqrt(d2 + .01), E = normalize(vViewPosition); reflectedLight.directSpecular += vec3(1., .69, .38)*uLamp[i].w*k*k*sdWet*pow(max(dot(normal, normalize(L + E)), 0.), 90.)*(.04 + pow(1. - max(dot(E, normal), 0.), 4.)*.5)*1.6/(1. + d2*.12); } }`;
// rain on everything that lies open: darker, smoother, and standing water where the ground is flat
const WET = /* glsl */`
if (uWet > .01) { float open = 1.; for (int i = 0; i < 3; i++) { vec2 e = uRoom[i].zw - abs(vW.xz - uRoom[i].xy); open *= 1. - smoothstep(-.1, .3, min(e.x, e.y))*step(vW.y, uTop[i]); }
  float flatness = smoothstep(.55, .97, abs(normalize(cross(dFdx(vW), dFdy(vW))).y)), n = texture2D(uNoise, vW.xz*.19).r*.7 + texture2D(uNoise, vW.xz*.83).g*.3, pool = flatness*smoothstep(.5, .62, n), w = uWet*open*(.55 + .45*flatness);
  diffuseColor.rgb *= 1. - w*(.34 + pool*.22); roughnessFactor = mix(roughnessFactor, mix(.46, .09, pool), w*.85); if (uFine > .5) { sdWet = w*(.25 + pool*.75);
  float far = length(vW - cameraPosition);
#ifdef SD_RUNS
  /* water runs down whatever stands upright: thin threads that wander, with fuller drops sliding in them */
  if (flatness < .9 && open > .01 && far > 1.1 && far < 26.) { float a = vW.x*.83 + vW.z*.71, lod = max(0., log2(far*.3)), line = min(abs(textureLod(uNoise, vec2(a*.9, vW.y*.075 + uTime*.011), lod).r - .5), abs(textureLod(uNoise, vec2(a*1.7 + .37, vW.y*.06 + uTime*.017), lod).b - .5)*1.3), bead = textureLod(uNoise, vec2(a*2.3, vW.y*.34 + uTime*.21), lod).g, run = smoothstep(.055, .0, line)*(.45 + .65*smoothstep(.42, .62, bead))*(1. - flatness)*open*uWet*smoothstep(26., 12., far); diffuseColor.rgb *= 1. - run*.42; roughnessFactor = mix(roughnessFactor, .08, run); sdWet = max(sdWet, run*1.3); }
#endif
  /* rings where the drops land in standing water */
  if (pool > .05 && uRain > .05 && far < 15.) for (int i = 0; i < 2; i++) { vec2 p = vW.xz*(i == 0 ? 2.6 : 3.7) + float(i)*7.3, c = floor(p); vec3 h = fract(vec3(c.xyx)*vec3(.1031, .1030, .0973)); h += dot(h, h.yzx + 33.33); h = fract((h.xxy + h.yzz)*h.zyx); float t = uTime*1.25 + h.x*9., k = fract(t), s = fract(h.y*57. + floor(t)*.618); vec2 o = fract(p) - vec2(.36 + .28*s, .36 + .28*fract(s*7.7 + h.z)); float r = length(o), wave = sin((r - k*.34)*58.)*smoothstep(.09, .0, abs(r - k*.34))*(1. - k); sdRing += o/max(r, .01)*wave*pool*uRain*open*smoothstep(15., 7., far)*.5; } }
}`;
let nextId = 0;
/** Standard material with small GLSL hooks. key must be unique per hook set, so programs are shared correctly. */
export function mat(params = {}, h = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, ...params }), id = 'sd-' + (h.key || nextId++);
  m.fog = false; m.customProgramCacheKey = () => id;
  m.onBeforeCompile = s => {
    for (const k in U) s.uniforms[k] = U[k];
    for (const k in h.uniforms || {}) s.uniforms[k] = h.uniforms[k];
    const shared = 'uniform float uTime, uWind, uWet, uRain, uFine, uMist; uniform vec3 uSunCol, uZenith, uHorizon; uniform sampler2D uNoise; varying vec3 vW;\n';
    const put = (src, chunk, code, before) => (code ? src.replace(`#include <${chunk}>`, before ? `${code}\n#include <${chunk}>` : `#include <${chunk}>\n${code}`) : src);
    let v = s.vertexShader, f = s.fragmentShader;
    v = put(v, 'common', shared + (h.vHead || '')); v = put(v, 'beginnormal_vertex', h.vNormal); v = put(v, 'begin_vertex', h.vPos);
    v = put(v, 'project_vertex', 'vW = cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz;' + (h.vEnd || ''));
    f = put(f, 'common', shared + (s.skinning ? '' : '#define SD_RUNS\n') + 'float sdWet = 0.; vec2 sdRing = vec2(0.); uniform float uNight, uTop[3]; uniform vec4 uRoom[3]; uniform vec4 uLamp[6]; uniform vec4 uPop, uArc, uBounce[6]; uniform vec3 uPopCol, uBounceCol, uDoorCol;\n' + FOG + '\n' + (h.fHead || '')); f = put(f, 'map_fragment', h.fColor); f = put(f, 'roughnessmap_fragment', (h.fRough || '') + WET);
    f = put(f, 'normal_fragment_maps', (h.fNormal || '') + '\nif (sdRing.x != 0. || sdRing.y != 0.) normal = normalize(normal + mat3(viewMatrix)*vec3(sdRing.x, 0., sdRing.y));'); f = put(f, 'emissivemap_fragment', h.fGlow); f = put(f, 'lights_fragment_end', NEAR + (h.fLight || ''));
    f = put(f, 'tonemapping_fragment', 'gl_FragColor.rgb = withFog(gl_FragColor.rgb, vW);', true); // fog mixes in linear light
    s.vertexShader = v; s.fragmentShader = f;
  };
  return m;
}
/** Plain shader that can read the shared uniforms. */
export function shader(vertexShader, fragmentShader, uniforms = {}, opts = {}) {
  return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...U, ...uniforms }, fog: false, ...opts });
}

const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3();
/** Collects vertices for tubes, lathes, boxes and sheets, then becomes one BufferGeometry. */
export class Mesh3 {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.w = []; this.i = []; this.color = [1, 1, 1]; }
  get size() { return this.p.length / 3; }
  v(x, y, z, nx, ny, nz, s = 0, t = 0, w = 0, c = this.color) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.t.push(s, t); this.c.push(c[0], c[1], c[2]); this.w.push(w); return this.size - 1; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  paint(r, g, b) { this.color = Array.isArray(r) ? r : [r, g, b]; return this; }
  /** Tube through [x, y, z, radius] points. */
  tube(pts, sides = 8, { sway = null, uv = [1, 1], cap = false, flat = 1 } = {}) {
    const base = this.size; let len = 0, N = null;
    for (let k = 0; k < pts.length; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], p = pts[k];
      A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (!N) N = new THREE.Vector3(Math.abs(A.y) > 0.9 ? 1 : 0, Math.abs(A.y) > 0.9 ? 0 : 1, 0); N.addScaledVector(A, -N.dot(A)).normalize(); B.crossVectors(A, N);
      if (k) len += Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1], p[2] - pts[k - 1][2]);
      for (let s = 0; s <= sides; s++) { const an = s / sides * TAU, c = Math.cos(an), q = Math.sin(an) * flat; C.set(N.x * c + B.x * q, N.y * c + B.y * q, N.z * c + B.z * q); this.v(p[0] + C.x * p[3], p[1] + C.y * p[3], p[2] + C.z * p[3], C.x, C.y, C.z, s / sides * uv[0], len * uv[1], sway ? sway(k / (pts.length - 1)) : 0); }
    }
    for (let k = 0; k < pts.length - 1; k++) for (let s = 0; s < sides; s++) { const a = base + k * (sides + 1) + s; this.q(a, a + 1, a + sides + 2, a + sides + 1); }
    if (cap) for (const [k, dir] of [[0, -1], [pts.length - 1, 1]]) { const p = pts[k], o = pts[k ? k - 1 : 1]; D.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]).normalize(); const c = this.v(p[0], p[1], p[2], D.x, D.y, D.z), r = base + k * (sides + 1), first = this.size; for (let s = 0; s <= sides; s++) this.v(...this.p.slice((r + s) * 3, (r + s) * 3 + 3), D.x, D.y, D.z); for (let s = 0; s < sides; s++) dir > 0 ? this.i.push(c, first + s, first + s + 1) : this.i.push(c, first + s + 1, first + s); }
    return this;
  }
  /** Surface of revolution about y; profile is [radius, y] from top to bottom. */
  lathe(profile, sides = 16, m = null) {
    const base = this.size, start = this.p.length;
    profile.forEach((p, k) => {
      const a = profile[Math.max(0, k - 1)], b = profile[Math.min(profile.length - 1, k + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1;
      for (let s = 0; s <= sides; s++) { const an = s / sides * TAU, c = Math.cos(an), q = Math.sin(an); this.v(p[0] * c, p[1], p[0] * q, -dy / l * c, dr / l, -dy / l * q, s / sides, k / (profile.length - 1)); }
    });
    for (let k = 0; k < profile.length - 1; k++) for (let s = 0; s < sides; s++) { const a = base + k * (sides + 1) + s; this.q(a, a + 1, a + sides + 2, a + sides + 1); }
    if (m) this.move(m, start); return this;
  }
  /** Box with size (sx, sy, sz) centred on (x, y, z), optional rotation [rx, ry, rz]. Texture runs in metres * uv. */
  box(x, y, z, sx, sy, sz, rot = null, uv = 1) {
    const start = this.p.length;
    for (const [n, a, b] of [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]]) {
      const ids = [], S = [sx, sy, sz], la = Math.abs(a[0]) * sx + Math.abs(a[1]) * sy + Math.abs(a[2]) * sz, lb = Math.abs(b[0]) * sx + Math.abs(b[1]) * sy + Math.abs(b[2]) * sz;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ids.push(this.v(...[0, 1, 2].map(k => (n[k] + a[k] * i + b[k] * j) * S[k] / 2), ...n, (i + 1) / 2 * la * uv, (j + 1) / 2 * lb * uv));
      this.q(...ids);
    }
    const m = new THREE.Matrix4(); if (rot) m.makeRotationFromEuler(new THREE.Euler(...rot)); m.setPosition(x, y, z); this.move(m, start); return this;
  }
  /** A bar along z with bevelled long edges: middle (x, y), size, from z0 to z1. */
  bar(x, y, w, h, z0, z1, b = 0.004) {
    const W = w / 2, H = h / 2, o = [[W, -H + b], [W, H - b], [W - b, H], [-W + b, H], [-W, H - b], [-W, -H + b], [-W + b, -H], [W - b, -H]].map(p => [p[0] + x, p[1] + y]);
    o.forEach((p, i) => { const n = o[(i + 1) % 8]; this.sheet([p[0], p[1], z1], [p[0], p[1], z0], [n[0], n[1], z0], [n[0], n[1], z1]); }); for (const [z, s] of [[z1, 1], [z0, -1]]) { const c = o.map(p => this.v(p[0], p[1], z, 0, 0, s)); for (let i = 1; i < 7; i++) s > 0 ? this.i.push(c[0], c[i], c[i + 1]) : this.i.push(c[0], c[i + 1], c[i]); } return this;
  }
  /** Four-corner sheet, corners anticlockwise from the lit side. */
  sheet(a, b, c, d, uv = [0, 0, 1, 1], w = [0, 0, 0, 0]) {
    A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]); C.crossVectors(A, B).normalize(); const n = C.toArray();
    this.q(this.v(...a, ...n, uv[0], uv[1], w[0]), this.v(...b, ...n, uv[2], uv[1], w[1]), this.v(...c, ...n, uv[2], uv[3], w[2]), this.v(...d, ...n, uv[0], uv[3], w[3])); return this;
  }
  move(m, start = 0) { const nm = new THREE.Matrix3().getNormalMatrix(m); for (let k = start; k < this.p.length; k += 3) { A.set(this.p[k], this.p[k + 1], this.p[k + 2]).applyMatrix4(m); B.set(this.n[k], this.n[k + 1], this.n[k + 2]).applyMatrix3(nm).normalize(); this.p[k] = A.x; this.p[k + 1] = A.y; this.p[k + 2] = A.z; this.n[k] = B.x; this.n[k + 1] = B.y; this.n[k + 2] = B.z; } return this; }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.t, 2)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aSway', f(this.w, 1)); g.setIndex(this.i); return g;
  }
}
/** sRGB hex to a linear [r, g, b] triple for vertex colours. */
export const lin = hex => new THREE.Color(hex).toArray();
