// The settings: four pages, and under every choice one short sentence that says what it does. And the picture by which the brightness is set.
import { settings, save } from './settings.js';
import { ACTIONS, keyFor, keyName, give, asBefore } from './keys.js';
const wide = v => Math.round(Math.atan(Math.tan(v * Math.PI / 360) * 16 / 9) * 360 / Math.PI), pct = v => Math.round(v * 100) + '%';
/** [name, title, what it does, list of choices or [from, to, step, how it is written]]. */
const PAGES = {
  game: ['Game', [
    ['lang', 'Language', 'The language of everything that is written', [['si', 'සිංහල'], ['en', 'English']]],
    ['compass', 'Compass', 'Shows at the top where you look, and where the ways out lie'],
    ['same', 'Meet only players with the same kind of device', 'Phones meet phones, computers meet computers. Finding a hunt can take longer'],
    ['chat', 'Chat in the lobby', 'Off: you neither see nor write messages'],
    ['gore', 'Torn bodies and much blood', 'Off: the dead stay in one piece'],
  ]],
  picture: ['Picture', [
    ['bright', 'Brightness', 'Makes the whole picture lighter or darker. The picture of three hunters helps you', [0.7, 1.6, 0.05, pct]],
    ['quality', 'Picture quality', 'Automatic keeps the game smooth on your device. Low is for weak phones', [['auto', 'Automatic'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]],
    ['fov', 'Width of view', 'Wide: you see more at the sides, but everything looks smaller. Aiming stays the same for everybody', [54, 70, 2, v => wide(v) + '°']],
    ['soft', 'Softer flashes', 'Lightning and gunfire flash much less. Good for sensitive eyes'],
    ['calm', 'Less camera movement', 'The view does not sway when you walk or are hit. Good if you feel sick'],
    ['saver', 'Save battery (30 pictures a second)', 'The device stays cooler, but movement is less smooth'],
    ['perf', 'Show performance numbers', 'For finding out why the game is slow'],
  ]],
  sound: ['Sound', [
    ['sound', 'Sound', 'Everything you hear in the game, on or off'],
    ['sfx', 'Effects volume', 'Steps, shots and the dead. Keep it high: they tell you where others are', [0, 1, 0.05, pct]],
    ['ambient', 'Insects and birds', 'The sounds of the valley around you', [0, 1, 0.05, pct]],
    ['music', 'Music volume', 'There is music only in the menu, never in a hunt', [0, 1, 0.05, pct]],
    ['strangers', 'Hear hunters who speak close to you', 'Off: you only hear your own team'],
  ]],
  keys: ['Controls', [
    ['look', 'Look speed', 'How fast the view turns with the mouse or the finger', [0.3, 2.5, 0.05, pct]],
    ['aimLook', 'Look speed while aiming', 'Slower is easier for shots at a distance', [0.3, 1.5, 0.05, pct]],
    ['invert', 'Look up and down reversed', 'Moving the mouse up looks down'],
    ['holdAim', 'Hold the button to aim and zoom (off: one press)', 'Off: press once to aim, and once more to stop'],
    ['holdLow', 'Hold the key to crouch (off: one press)', 'Off: press once to crouch, and once more to stand'],
    ['help', 'Aim help on touch screens', 'Slows the view down when a target is in the middle. Only with the finger'],
    ['swap', 'Fire with the right mouse button', 'Left and right change places, for left hands'],
  ]],
};
const HAT = new Path2D('M30 86C31 62 36 54 44 51L44 45C39 42 37 37 37 32L22 31C23 27 31 25 37 25C38 14 42 9 50 9C58 9 62 14 63 25C69 25 77 27 78 31L63 32C63 37 61 42 56 45L56 51C64 54 69 62 70 86Z');
/** Three hunters in the dark, as bright as the game itself would paint them: the first can just not be seen, the second hardly, the third well. */
function darkness(c) {
  const w = c.clientWidth || 300, h = c.clientHeight || 110, r = Math.min(devicePixelRatio || 1, 2), g = c.getContext('2d'), shade = v => { const x = v * settings.bright * 0.98, y = Math.min(1, x * (x * 2.43 + 0.02) / (x * (x * 2.35 + 0.6) + 0.14)), s = y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055, k = Math.round(s * 255); return `rgb(${k},${k},${Math.round(k * 0.94)})`; };
  c.width = w * r; c.height = h * r; g.scale(r, r); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); [0.007, 0.0145, 0.05].forEach((v, i) => { g.save(); g.translate(w * (i + 0.5) / 3 - h * 0.55, 0); g.scale(h / 90, h / 90); g.fillStyle = shade(v); g.fill(HAT); g.restore(); });
}
export function makeOptions({ $, click, changed, close }) {
  const form = $('#form'), tabs = $('#settabs'), light = $('#light'), fine = matchMedia('(any-pointer: fine)').matches, esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); let waits = null;
  const control = ([k, t, , a]) => (!a ? `<input type="checkbox" name="${k}"${settings[k] ? ' checked' : ''}>` : Array.isArray(a[0]) ? `<select name="${k}">${a.map(([v, n]) => `<option value="${v}"${settings[k] === v ? ' selected' : ''}>${n}</option>`).join('')}</select>` : `<span class="slide"><output data-own>${a[3](settings[k])}</output><input type="range" name="${k}" min="${a[0]}" max="${a[1]}" step="${a[2]}" value="${settings[k]}"></span>`);
  const row = R => `<label data-row="${R[0]}"><span>${esc(R[1])}<small>${esc(R[2])}</small></span>${control(R)}</label>`;
  function paint() {
    waits?.(); const now = PAGES[settings.tab] ? settings.tab : 'game'; tabs.innerHTML = Object.entries(PAGES).map(([k, [n]]) => `<button type="button" role="tab" data-page="${k}" aria-selected="${k === now}">${n}</button>`).join(''); const rows = PAGES[now][1].filter(R => (R[0] !== 'swap' || fine) && (R[0] !== 'help' || matchMedia('(any-pointer: coarse)').matches)); form.dataset.page = now;
    form.innerHTML = rows.map(R => row(R) + (R[0] === 'bright' ? TEST : '')).join('') + (now === 'keys' && fine ? `<h3>Keys<small>Press a key on the right, then the new one. If it is in use, the two change places</small></h3>${ACTIONS.map(([id, t]) => `<label><span>${t}</span><button type="button" class="key" data-key="${id}">${keyName(keyFor(id))}</button></label>`).join('')}<label><span>All keys as they were at first</span><button type="button" class="key reset">Reset</button></label>` : ''); const c = form.querySelector('.dark canvas'); if (c) darkness(c); $('#moves').hidden = now !== 'keys' || !matchMedia('(any-pointer: coarse)').matches; 
  }
  const TEST = '<div class="dark"><canvas data-own></canvas><p>Move the slider until the left hunter is just hidden in the dark, the middle one is hardly seen, and the right one is clear</p></div>';
  /** Waits for the next key or mouse button and keeps it. Escape leaves everything as it was. */
  function choose(b) {
    const id = b.dataset.key, end = s => { waits = null; for (const t of ['keydown', 'mousedown']) removeEventListener(t, got, true); b.classList.remove('waits'); b.textContent = s || keyName(keyFor(id)); if (s) setTimeout(() => { if (!b.classList.contains('waits')) b.textContent = keyName(keyFor(id)); }, 1600); }, got = e => {
      const c = e.type === 'mousedown' ? 'Mouse' + e.button : e.code; if (c === 'Mouse0') { end(); return; } e.preventDefault(); e.stopImmediatePropagation(); if (c === 'Escape' || !c) { end(); return; } const o = give(id, c); if (!o) { click('no'); end('This key is in use'); return; } click('tap'); end(); changed('keys');
      if (o !== true) { const q = form.querySelector(`[data-key="${o}"]`); if (q) { q.textContent = keyName(keyFor(o)); q.classList.add('swapped'); setTimeout(() => q.classList.remove('swapped'), 1600); } } };
    waits?.(); waits = end; b.classList.add('waits'); b.textContent = 'Press a key'; for (const t of ['keydown', 'mousedown']) addEventListener(t, got, true);
  }
  tabs.onclick = e => { const b = e.target.closest('[data-page]'); if (!b) return; click('tab'); settings.tab = b.dataset.page; save(); paint(); form.scrollTop = 0; $('#set').scrollTop = 0; tabs.querySelector('[aria-selected=true]').focus({ preventScroll: true }); };
  form.addEventListener('click', e => { const b = e.target.closest('.key'); if (!b) return; e.preventDefault(); if (b.classList.contains('waits')) return; click('tab'); if (b.classList.contains('reset')) { asBefore(); changed('keys'); paint(); } else choose(b); });
  const turned = e => { const t = e.target, k = t.name; if (!k) return; settings[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value; save(); const R = Object.values(PAGES).flatMap(p => p[1]).find(r => r[0] === k), o = t.parentElement.querySelector('output'); if (o) o.textContent = R[3][3](settings[k]); if (k === 'bright') document.querySelectorAll('.dark canvas').forEach(darkness); changed(k); };
  form.addEventListener('input', turned); form.addEventListener('submit', e => e.preventDefault()); light.addEventListener('input', turned); addEventListener('resize', () => document.querySelectorAll('.dark canvas').forEach(c => { if (c.clientWidth) darkness(c); }));
  return { paint, stop: () => waits?.(),
    /** Before the very first game: how bright the picture is. Once only; then goes on with what was wanted. */
    first(then) { if (settings.tried) { then?.(); return; } settings.tried = true; save(); $('#lightbox').innerHTML = TEST + row(PAGES.picture[1][0]).replace(/<small>.*?<\/small>/, ''); light.classList.add('open'); darkness(light.querySelector('canvas')); $('#lightok').onclick = () => { click('back'); light.classList.remove('open'); then?.(); }; $('#lightok').focus({ preventScroll: true }); },
  };
}
