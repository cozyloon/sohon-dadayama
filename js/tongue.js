// Sinhala or English. The game writes English; this turns whatever stands on the screen into the chosen language, with the words of data/si.json.
import { settings } from './settings.js';
import { retold } from './keys.js';
const OWN = '[data-own], #tags, #gwho, #chip, #code, #mates b, #perf, [lang=si]:not(html), input, script, style', was = new WeakMap(), done = new WeakMap(); let W = null, F = [], on = false; export const missing = new Set();
const letters = /[A-Za-z]{2}/, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** One text. What stands in the place of {} is translated on its own, so names of places work too and names of players stay. */
function say(t, deep = 0) { const w = W[t] ?? W[t[0].toUpperCase() + t.slice(1)]; if (w !== undefined) return w; if (!letters.test(t)) return t; const o = retold(t, say); if (o) return o; for (const [r, to] of F) { const m = r.exec(t); if (m) return to.replace(/\{(\d)\}/g, (_, i) => (deep < 6 ? say(m[+i + 1], deep + 1) : m[+i + 1])); } missing.add(t); return t; }
export const tr = t => (on && t ? say(t) : t);
const whole = s => { const t = s.trim(); return t && letters.test(t) ? s.replace(t, () => say(t)) : s; };
function text(n) { if (!n.parentElement || n.parentElement.closest(OWN)) return; if (done.get(n) === n.data) return; /* this is our own writing */ was.set(n, n.data); const s = whole(n.data); done.set(n, s); if (s !== n.data) n.data = s; }
function label(e) { const v = e.getAttribute('aria-label'); if (!v || e._si === v) return; e._en = v; e._si = whole(v); if (e._si !== v) e.setAttribute('aria-label', e._si); }
function under(n) { if (n.nodeType === 3) { text(n); return; } if (n.nodeType !== 1) return; if (n.hasAttribute('aria-label')) label(n); const w = document.createTreeWalker(n, 5); while (w.nextNode()) { const q = w.currentNode; if (q.nodeType === 3) text(q); else if (q.hasAttribute('aria-label')) label(q); } }
const eye = new MutationObserver(L => { for (const m of L) if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') label(m.target); else m.addedNodes.forEach(under); });
/** Puts the English back, as it was written. */
function back() { const w = document.createTreeWalker(document.body, 5); while (w.nextNode()) { const q = w.currentNode; if (q.nodeType === 3) { if (was.has(q) && done.get(q) === q.data) q.data = was.get(q); done.delete(q); } else if (q._en && q.getAttribute('aria-label') === q._si) { q.setAttribute('aria-label', q._en); q._si = null; } } }
export async function speak(k) {
  if (k === 'si' && !W) try { const j = await (await fetch('data/si.json')).json(); W = j.words; F = j.forms.map(([a, b]) => [new RegExp('^' + a.split(/(\{#?\})/).map(p => (p === '{}' ? '(.+?)' : p === '{#}' ? '(\\d+)' : esc(p))).join('') + '$', 's'), b]); } catch { k = 'en'; }
  const now = k === 'si'; document.body.dataset.lang = now ? 'si' : 'en'; document.documentElement.lang = now ? 'si' : 'en'; if (now === on) return; on = now; if (on) { under(document.body); eye.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] }); } else { eye.disconnect(); back(); }
}
export const tongue = () => (on ? 'si' : 'en');
if (!['en', 'si'].includes(settings.lang)) settings.lang = /^si\b/i.test(navigator.language || '') ? 'si' : 'en';
