// The compass at the top of the screen: where the viewer looks, and on it the ways out of this hunt. Nothing else is ever marked there, least of all other hunters.
import { DOOR } from './chart.js';
import { tongue } from './tongue.js';
const P = Object.fromEntries(Object.entries(DOOR).map(([k, d]) => [k, new Path2D(d)])), TAU = Math.PI * 2, WIDE = 1.15, turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const NAMES = { en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], si: ['උ', 'ඊ', 'නැ', 'ගි', 'ද', 'නි', 'බ', 'වා'] };
/** Which way one looks, clockwise from north (north is where z gets smaller, as on the map). */
export const heading = yaw => turn(-yaw);
/** Where a place lies, clockwise from north. */
export const bearing = (me, o) => Math.atan2(o.x - me.x, me.z - o.z);
/** The ways out as the strip shows them, from -1 (left end) to 1. The nearest one never leaves it: it waits at the end to which one has to turn. The others are left out while they lie behind. */
export function marks(me, yaw, exits) {
  const look = heading(yaw), L = exits.map(e => { const a = turn(bearing(me, e) - look); return { e, a, d: Math.hypot(e.x - me.x, e.z - me.z), u: a / WIDE, near: false, side: 0 }; }); if (!L.length) return L;
  const n = L.reduce((a, b) => (a.d <= b.d ? a : b)); n.near = true; if (Math.abs(n.u) > 0.93) { n.side = Math.sign(n.u) || 1; n.u = n.side * 0.93; } return L.filter(q => Math.abs(q.u) <= 0.96).sort((a, b) => a.near - b.near || b.d - a.d);
}
export function makeCompass(canvas) {
  const g = canvas.getContext('2d'); let was = '';
  return { /** sight: the sight of the demon shows no ways out. */ draw(me, yaw, exits, sight = false) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || canvas.style.visibility) return; const r = Math.min(devicePixelRatio || 1, 2), si = tongue() === 'si', key = `${w}|${h}|${r}|${si}|${Math.round(heading(yaw) * 420)}|${Math.round(me.x * 2)}|${Math.round(me.z * 2)}|${sight}|${exits.length}`; if (key === was) return; was = key;
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const mid = w / 2, look = heading(yaw), small = h < 50, line = small ? 15 : 19, fade = u => Math.max(0, Math.min(1, (1 - Math.abs(u)) * 5)), N = NAMES[si ? 'si' : 'en']; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = g.lineCap = 'round';
    const write = (t, x, y, size, col) => { g.font = `800 ${size}px Abhaya, Georgia, serif`; g.lineWidth = 3.5; g.strokeStyle = 'rgba(8,6,4,.8)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
    for (let i = 0; i < 24; i++) { const u = turn(i / 24 * TAU - look) / WIDE; if (Math.abs(u) > 1) continue; const x = mid + u * mid, big = i % 6 === 0; g.globalAlpha = fade(u); if (i % 3 === 0) write(N[i / 3], x, line * 0.62, big ? line : line * 0.72, i === 0 ? '#e0633c' : big ? '#efe6d2' : '#b9af99'); else { g.lineWidth = 3.5; g.strokeStyle = 'rgba(8,6,4,.6)'; g.beginPath(); g.moveTo(x, line * 0.32); g.lineTo(x, line * 0.86); g.stroke(); g.lineWidth = 1.4; g.strokeStyle = '#a79c84'; g.stroke(); } }
    // where one looks
    g.globalAlpha = 1; g.fillStyle = '#e8c878'; g.strokeStyle = 'rgba(8,6,4,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(mid - 4.5, line * 1.55); g.lineTo(mid + 4.5, line * 1.55); g.lineTo(mid, line * 1.2); g.closePath(); g.stroke(); g.fill();
    const L = sight ? [] : marks(me, yaw, exits), first = L.at(-1); for (const q of L) { if (q !== first && Math.abs(q.u - first.u) * mid < (small ? 58 : 72)) continue; /* room for the distance */ const s = (q.near ? 1 : 0.8) * (small ? 15 : 19), x = Math.max(s, Math.min(w - s, mid + q.u * mid)), y = h - s * 0.62 - (small ? 1 : 2); g.globalAlpha = q.near ? 1 : 0.72 * fade(q.u); g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 48, s / 48); g.lineWidth = 13; g.strokeStyle = 'rgba(8,6,4,.85)'; g.stroke(P.frame); g.stroke(P.arrow); g.fillStyle = '#5b4a2a'; g.fill(P.frame); g.strokeStyle = '#e8c878'; g.lineWidth = 4; g.stroke(P.frame); g.fillStyle = '#e8c878'; g.fill(P.leaf); g.strokeStyle = '#fff1cc'; g.lineWidth = 5.5; g.stroke(P.arrow); g.restore();
      if (q.near) { const t = `${Math.round(q.d / 5) * 5} m`, left = q.u > 0.55; g.textAlign = left ? 'right' : 'left'; write(t, x + (left ? -1 : 1) * s * 0.66, y + 1, small ? 13 : 15, '#e8c878'); g.textAlign = 'center'; if (q.side) { const a = x + q.side * s * 0.42; g.globalAlpha = 0.9; g.strokeStyle = '#e8c878'; g.lineWidth = 2; g.beginPath(); g.moveTo(a, y - s * 0.9); g.lineTo(a + q.side * 4, y - s * 0.72); g.lineTo(a, y - s * 0.54); g.stroke(); } } }
    g.globalAlpha = 1; } };
}
