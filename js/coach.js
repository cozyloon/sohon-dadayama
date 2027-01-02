// The one who leads through a practice hunt (lessons.js): one thing at a time, and each goes on as soon as it has been done.
import { LESSONS, whole, sore } from './lessons.js';
import { keyed } from './keys.js';
/** box: where it is written. mark(x, y, z): shows a place on the screen. over(n): told a little after the last step of lesson n. */
export function makeCoach({ box, sound, over, mark = () => {} }) {
  const text = box.querySelector('b'), at = box.querySelector('i'); let n = -1, L = null, w = null, which = 0, o = null, good = 0, end = 0, shown = 0;
  const fresh = m => ({ yaw: m.yaw, x: m.x, z: m.z, turn: 0, way: 0, ran: 0, saw: 0, glowed: 0, pinged: false });
  const show = touch => { const s = L.steps[n], t = s ? s[touch ? 'touch' : 'key'] : L.end, v = keyed(typeof t === 'function' ? t(w) : t, s && ['blade', 'kill'].includes(s.k)); if (text.dataset.en !== v) { text.dataset.en = v; text.textContent = v; } at.textContent = s ? `${n + 1} / ${L.steps.length}` : ''; box.classList.toggle('good', !s); };
  const enter = touch => { shown = 0; o = fresh(w.m); L.steps[n]?.on?.(w); show(touch); };
  return {
    get on() { return n >= 0; }, get step() { return n >= 0 && L.steps[n]?.k || ''; }, get world() { return w; },
    /** k: which lesson. W: { m, S, space, D, yard, spare }. */
    start(k, W, touch) { which = k; L = LESSONS[k]; w = W; n = 0; good = end = 0; box.hidden = false; enter(touch); },
    stop() { n = -1; box.hidden = true; }, /** A place was shown to the team. */ pinged() { if (o) o.pinged = true; },
    /** Once for every picture. In practice nobody dies: the bars fill again. */
    watch(dt, map, touch) {
      if (n < 0) return; const { m } = w, s = L.steps[n]; w.map = map; if (m.alive) { if (s?.hurt) { if (m.hp < 45) { const b = m.bleed; sore(w); m.bleed = b; } } else if (m.hp < 80) whole(w); }
      if (!s) { if ((end += dt) > 7) { const k = which; this.stop(); over(k); } return; }
      o.turn += Math.abs(o.yaw - m.yaw) % 6; o.way += Math.min(1, Math.hypot(m.x - o.x, m.z - o.z)); o.ran += m.sprint ? dt : 0; o.saw += m.sight > 0.9 ? dt : 0; o.glowed += m.boost ? dt : 0; o.yaw = m.yaw; o.x = m.x; o.z = m.z;
      if (good > 0) { if ((good -= dt) <= 0) { n++; enter(touch); } } else { s.each?.(w, o, dt); if (s.goal && (shown -= dt) <= 0) { shown = 13; const g = s.goal(w); mark(g.x, w.space.floor(g.x, g.z, g.y === undefined ? 2 : g.y + 1) + 0.9, g.z); } if (s.done(m, o, w)) { good = 0.7; box.classList.add('good'); sound.play('pick', { v: 0.45, rate: 1.2 }); } else show(touch); }
    },
  };
}
