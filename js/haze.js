// Fog that lies on the land: thicker in the hollows, in slow banks, with a glow round every lamp. Worked out after the world is drawn, and laid over it in post.js.
// It hides no more than the flat sheets of mist did, so that nobody sees further than others by a choice of quality.
import { THREE, U, FOG } from './gfx.js';
/** ?haze=off: the sheets of mist as they were before. */
export const HAZE = typeof location === 'undefined' || !/[?&]haze=off/.test(location.search);
const N = 256;
/** How high the land is, as a picture: fog has to know where the ground lies. */
export function land(ground, half) {
  const d = new Uint16Array(N * N), to = THREE.DataUtils.toHalfFloat; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = to(ground(((i + 0.5) / N * 2 - 1) * half, ((j + 0.5) / N * 2 - 1) * half));
  const t = new THREE.DataTexture(d, N, N, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** A lamp glows in the fog only for those who can see it: one of them is looked at in every picture, and the glow comes and goes softly. */
export function watch(space) {
  const know = new Map(); let n = 0; return (x, y, z, dt) => { const L = U.uLamp.value, S = U.uSeen.value, k = l => l.x * 7919 + l.z; n = (n + 1) % 6; for (let i = 0; i < 6; i++) { const l = L[i]; if (l.w <= 0) { S[i] = 0; continue; } let q = know.get(k(l)); if (!q || i === n) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz) || 1, open = d < 1 || !space.ray(x, y, z, dx / d, dy / d, dz / d, d - 0.35); if (!q) know.set(k(l), q = { v: open ? 1 : 0, to: 0, t: 0 }); q.to = open ? 1 : 0; } q.v += (q.to - q.v) * (1 - Math.exp(-5 * dt)); S[i] = q.v; } if (know.size > 60) know.clear(); };
}
/** The fog between the eye and what is seen, for every point of the picture itself: worked out on a smaller picture it showed squares. No chance in it, so nothing flickers. steps: how often the way is looked at. */
export const hazeShader = ({ steps }) => ({
  uniforms: { iv: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, uLand: U.uLand, uHalf: U.uHalf, uNoise: U.uNoise, uTime: U.uTime, uWet: U.uWet, uRain: U.uRain, uNight: U.uNight, uRoom: U.uRoom, uTop: U.uTop, uLamp: U.uLamp, uSeen: U.uSeen, uFog: U.uFog, uGlow: U.uGlow, uHaze: U.uHaze, uSun: U.uSun, uFogK: U.uFogK, uView: U.uView, uSight: U.uSight, uBank: U.uBank, uDrift: U.uDrift },
  head: /* glsl */`uniform sampler2D uLand, uNoise; uniform mat4 iv; uniform vec3 eye; uniform float uHalf, uTime, uWet, uRain, uNight, uTop[3]; uniform vec4 uRoom[3], uLamp[6]; uniform float uSeen[6]; ${FOG}
    vec4 mist(vec2 u, float z){
      vec4 q = iv*vec4(u*2. - 1., z*2. - 1., 1.); vec3 d = q.xyz/q.w - eye; float L = length(d); d /= L; float far = min(L, 70.), T = 1., was = 0.; vec3 c = vec3(0.);
      if (L > 7.) for (int i = 0; i < ${steps}; i++) {
        float f = (float(i) + .6)/${steps}., s = 5. + (far - 5.)*f*f, e1 = (float(i) + 1.)/${steps}., end = 5. + (far - 5.)*e1*e1, ds = end - max(was, 5.); was = end; vec3 p = eye + d*s; float g = textureLod(uLand, p.xz/(uHalf*2.) + .5, 0.).r, h = p.y - g;
        float n = textureLod(uNoise, (p.xz + vec2(h*.9, -h*.6))*.013 + uTime*vec2(.0021, .0012), 2.).r, bank = smoothstep(.36, .66, n), top = .35 + 2.3*bank*smoothstep(7., .5, g), k = bank*exp(-max(h, 0.)/top*1.5)*smoothstep(6., 24., s), room = 0.;
        for (int r = 0; r < 3; r++) { vec2 e = uRoom[r].zw - abs(p.xz - uRoom[r].xy); room = max(room, smoothstep(-.3, .4, min(e.x, e.y))*step(p.y, uTop[r])); }
        float x = exp(-k*(.046 + .02*uWet)*(1. - room)*ds); c += T*(1. - x)*inAir(d, smoothstep(12., 120., s)); T *= x;
      }
      if (T < .5) { c *= .5/(1. - T); T = .5; } // never a wall
      vec3 glow = vec3(0.); float shaft = uRain > .05 ? smoothstep(.35, .65, textureLod(uNoise, vec2(atan(d.x, d.z)*4.5, d.y*.22 + uTime*.42), 0.).r) : 0.; for (int i = 0; i < 6; i++) { if (uLamp[i].w*uSeen[i] <= 0.) continue; vec3 o = uLamp[i].xyz - eye; float t = dot(o, d), e = sqrt(max(dot(o, o) - t*t, .02)); float wide = 3.2 + uRain*1.1; if (e > wide) continue; /* in the rain the light hangs wider round the lamp, and the drops fall through it in streaks */ float fall = mix(1., 1.02 + .5*shaft, uRain); glow += fall*vec3(1., .60, .27)*uLamp[i].w*uSeen[i]*(atan((L - t)/e) + atan(t/e))/e*exp(-t*.02)*smoothstep(wide, .1, e)*smoothstep(-.5, 5., length(o)); } c += glow*.0011*(.35 + uNight);
      return vec4(inSight(min(c, vec3(6.)))*(1. - uSight*.75), mix(T, 1., uSight*.8));
    }` });
