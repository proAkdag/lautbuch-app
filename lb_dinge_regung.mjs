import { leiste, weich } from './lb_regung.mjs';
const { sin, cos, PI } = Math, G = PI / 180, falt = (s, y) => ({ m: [s, y, 0, 1, 0, 0] });
export const DAUER = { karte: 900, buch: 900, haus: 1500, schale: 620 };
export const karte = (m, t) => { const a = leiste([[0, 0], [260, 1], [620, 0]], t), w = leiste([[300, 0], [440, 1], [580, -.7], [720, .4], [880, 0]], t); return { links: falt(1 - .34 * a, .2 * a), rechts: falt(1 - .34 * a, -.2 * a), fahne: { x: -19 * a, y: 8 * a, r: 9 * w } }; };
export const feuer = (m, t) => { const w = 2 * PI * t / 1000, f = (a, b, p) => 1 + a * sin(w / 1.7 + p) + b * sin(w / .9 + 2 * p), z = (t % 2600) / 2600, y = ((t + 1300) % 3100) / 3100;
  return { aussen: { r: 1.4 * sin(w / 2.1), sy: f(.025, .012, 0) }, mitte: { r: -2 * sin(w / 1.6 + 1), sy: f(.04, .02, 1) }, innen: { r: 2.4 * sin(w / 1.3 + 2), sy: f(.06, .03, 2) }, funke1: { x: -8 * sin(z * 5), y: -46 * z, o: z < .5 ? sin(PI * z * 2) : 0 }, funke2: { x: 7 * sin(y * 5), y: -30 * y, o: y < .5 ? sin(PI * y * 2) : 0 } }; };
export const buch = (m, t) => { const u = leiste([[60, 0], [760, 1]], t), c = cos(PI * u); return { seite: { m: [c, -.32 * sin(PI * u), 0, 1, 0, 0], o: u > .002 && u < .998 ? 1 : 0 }, band: { r: leiste([[200, 0], [380, 5], [600, -3], [880, 0]], t) } }; };
export const haus = (m, t) => { const a = leiste([[0, 0], [380, 1], [1000, 1], [1400, 0]], t), z = Math.max(0, Math.min(1, (t - 200) / 1200)); return { tuer: { m: [1 - .72 * a, .16 * a, 0, 1, 0, 0] }, rauch: { x: 10 * z, y: -14 * z, o: z > 0 && z < 1 ? .8 * sin(PI * z) : 0 } }; };
export const schale = (m, t, n = 0) => { const h = {}; for (let i = 1; i <= 7; i++) h['stein-' + i] = { x: 0, y: 0, r: 0, o: i <= n ? 1 : 0 };
  if (n && t < DAUER.schale) { const u = Math.min(1, t / 300), y = t < 300 ? -95 * (1 - u * u) : -9 * sin(PI * Math.min(1, (t - 300) / 170)); h['stein-' + n] = { x: 0, y, r: t < 300 ? -26 * (1 - u) : 0, o: Math.min(1, t / 60) }; }
  h.wurzel = { y: n && t < DAUER.schale ? leiste([[290, 0], [350, 3], [470, 0]], t) : 0 }; return h; };
