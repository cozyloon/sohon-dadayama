// Which key does what. Every one can be changed in the settings; what is written on the screen follows, in both languages.
import { B } from './rules/hunt.js';
import { settings, save } from './settings.js';
/** [name, what it does, the key it has at first, what it means in the rules]. */
export const ACTIONS = [
  ['f', 'Walk forward', 'KeyW', 'f'], ['b', 'Walk back', 'KeyS', 'b'], ['l', 'Step left', 'KeyA', 'l'], ['r', 'Step right', 'KeyD', 'r'],
  ['run', 'Run', 'ShiftLeft', B.SPRINT], ['low', 'Crouch and stand again', 'KeyC', B.CROUCH], ['jump', 'Jump, climb over', 'Space', B.JUMP],
  ['use', 'Take, search, raise, banish', 'KeyF', B.USE], ['sight', 'Demon Sight', 'KeyE', B.SIGHT], ['load', 'Load', 'KeyR', B.RELOAD], ['butt', 'Strike with the gun', 'KeyV', B.BUTT],
  ['one', 'First gun', 'Digit1', B.ONE], ['two', 'Second gun', 'Digit2', B.TWO], ['three', 'Blade', 'Digit3', B.THREE], ['aid', 'Bandage, put out fire', 'KeyH', B.AID], ['trap', 'Lay the trap', 'KeyT', B.TRAP], ['throw', 'Throw a knife', 'KeyG', B.THROW], ['bomb', 'Lamp, bottle, beetle', 'KeyX', B.BOMB],
  ['map', 'Map', 'KeyM', 'map'], ['ping', 'Show the team a place', 'Mouse1', 'ping'], ['mic', 'Microphone on or off', 'KeyN', 'mic'], ['ear', 'Speaker on or off', 'KeyB', 'ear'], ['to', 'Who hears you', 'KeyJ', 'to'],
];
/** These always work as well, and cannot be given away. */
const ALSO = { ArrowUp: 'f', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r', ShiftRight: B.SPRINT, Digit4: B.AID, Digit5: B.TRAP, Digit6: B.THROW, Digit7: B.BOMB, Tab: 'map' };
const BY = Object.fromEntries(ACTIONS.map(a => [a[0], a])); let map = {};
export const keyFor = id => (id === 'ping' ? settings.pingKey : settings.keys?.[id]) || BY[id][2];
function build() { map = { KeyQ: B.SIGHT, ...ALSO }; for (const a of ACTIONS) map[keyFor(a[0])] = a[3]; map[settings.swap ? 'Mouse2' : 'Mouse0'] = B.FIRE; map[settings.swap ? 'Mouse0' : 'Mouse2'] = B.AIM; }
/** What a key means now: a button of the rules, a direction, or 'map', 'ping', 'mic', 'ear', 'to'. */
export const means = c => map[c];
/** Keys that belong to the browser or to something that never changes. */
export const taken = c => c in ALSO || ['Mouse0', 'Mouse2', 'Escape', 'KeyP', 'Backquote', 'MetaLeft', 'MetaRight'].includes(c) || /^(F\d+|Control|Browser|Media|Audio|Context)/.test(c);
/** Gives a key to something. What had that key before gets the old one in exchange, and its name is returned. */
export function give(id, c) {
  if (taken(c)) return false; const was = keyFor(id), other = ACTIONS.find(a => a[0] !== id && keyFor(a[0]) === c), set = (i, k) => { if (i === 'ping') settings.pingKey = k; else settings.keys = { ...settings.keys, [i]: k }; }; set(id, c); if (other) set(other[0], was); save(); build(); return other ? other[0] : true;
}
export function asBefore() { settings.keys = {}; settings.pingKey = 'Mouse1'; settings.swap = false; save(); build(); }
/** A key, as it is written on the keyboard. */
export const keyName = c => ({ Mouse1: 'Middle mouse button', Mouse3: 'Mouse button 4', Mouse4: 'Mouse button 5', ShiftLeft: 'Shift' }[c] || String(c).replace(/^(Key|Digit)/, '').replace(/([a-z])([A-Z0-9])/g, '$1 $2'));
const LETTER = { C: 'low', R: 'load', V: 'butt', F: 'use', E: 'sight', T: 'trap', X: 'bomb', G: 'throw', H: 'aid', M: 'map', N: 'mic', B: 'ear', J: 'to', W: 'f', Shift: 'run', Space: 'jump' }, told = new Map();
/** Left and right change places for whoever fires with the right button. all: every left and right in the text is a button. */
const OTHER = { left: 'right', right: 'left', Left: 'Right', Right: 'Left', 'වම': 'දකුණ', 'දකුණ': 'වම', 'වම්': 'දකුණු', 'දකුණු': 'වම්' }, hands = (t, all) => (settings.swap ? t.replace(all ? /left|right|Left|Right|වම්|වම|දකුණු|දකුණ/g : /(left|right|Left|Right|වම්|දකුණු)(?= (button|බොත්තම))/g, k => OTHER[k]) : t);
function put(t, digits) { const s = t.replace(/W A S D/g, '\u0001').replace(/\b(Shift|Space|[CRVFETXGHMNBJW])\b/g, k => keyName(keyFor(LETTER[k]))).replace('\u0001', ['f', 'l', 'b', 'r'].map(i => keyName(keyFor(i))).join(' ')); return hands(digits ? s.replace(/\b[123]\b/g, k => keyName(keyFor(['one', 'two', 'three'][k - 1]))) : s, digits); }
/** A text of the game that names keys, with the keys the player has chosen. digits: 1, 2 and 3 in it are keys too. */
export function keyed(t, digits = false) { const s = put(t, digits); if (s !== t) { if (told.size > 300) told.clear(); told.set(s, [t, digits]); } return s; }
/** The same text in another language: say translates what the game wrote at first. */
export const retold = (s, say) => { const o = told.get(s); return o && put(say(o[0]), o[1]); };
build();
