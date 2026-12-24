import { weich, leiste, blinzelZeiten, BLINZEL_MS, ATEM_MS, FREUDE_MS } from './lb_regung.mjs';
const G = Math.PI / 180, STAND = .6, BEINE = [['hn', 'hHN', 0], ['vn', 'hVN', .25], ['hf', 'hHF', .5], ['vf', 'hVF', .75]];
const steh = (m, d, dx, dy) => { const len = m.sohle - m[d][1]; return { r: Math.atan2(-dx, len - dy) / G, sy: Math.hypot(dx, len - dy) / len }; };
const gesicht = (o = {}) => ({ augen: { o: 1 }, lachaugen: { o: 0 }, mund: { o: 1 }, lachmund: { o: 0 }, 'lid-nah': { sy: 0 }, 'lid-fern': { sy: 0 }, ...o });
export function stehen(m, t, atem = 1) {
  const u = Math.sin(2 * Math.PI * t / ATEM_MS), b = blinzelZeiten.find((z) => t >= z && t < z + BLINZEL_MS * 2), lid = b === undefined || t >= b + BLINZEL_MS ? 0 : Math.min(1, 1.4 * Math.sin(Math.PI * (t - b) / BLINZEL_MS)), zuck = b === undefined ? 0 : Math.sin(Math.PI * (t - b) / BLINZEL_MS);
  return { wurzel: { y: 0 }, rumpf: { sy: 1 + .008 * u * atem }, kopf: { r: 0, y: -1.2 * u * atem }, schwanz: { r: 3 * u * atem }, 'ohr-nah': { r: -9 * zuck }, 'ohr-fern': { r: 0 }, ...Object.fromEntries(BEINE.map(([n]) => ['bein-' + n, { r: 0, sy: 1 }])), ...gesicht({ 'lid-nah': { sy: lid }, 'lid-fern': { sy: lid } }) };
}
export function schritt(m, p, a, tiefe = 0, quer = m.schritt) {
  const w = 2 * Math.PI, hy = a * m.wipp * Math.cos(2 * w * p), h = { wurzel: { y: hy }, rumpf: { r: a * .7 * Math.sin(2 * w * p), sy: 1 }, kopf: { r: a * 2.6 * Math.sin(2 * w * p - .8) }, schwanz: { r: a * 7 * Math.sin(w * p * 2) }, 'ohr-nah': { r: a * 5 * Math.cos(2 * w * p) }, 'ohr-fern': { r: -a * 5 * Math.cos(2 * w * p) }, ...gesicht() };
  for (const [n, d, versatz] of BEINE) { const q = (p + versatz) % 1, u = (q - STAND) / (1 - STAND), x = q < STAND ? 1 - 2 * q / STAND : -1 + 2 * weich(u), auf = q < STAND ? 0 : m.hub * Math.sin(Math.PI * u); h['bein-' + n] = steh(m, d, a * quer * x, hy + a * auf - a * tiefe * x); }
  return h;
}
export const schrittTief = (m, p, a, weg) => { const h = schritt(m, p, a, weg.y, weg.x), w = 2 * Math.PI; h.rumpf = { r: a * 1.4 * Math.sin(w * p), sy: 1 }; h.kopf = { r: a * 2 * Math.sin(w * p - .6), y: a * 1.5 * Math.cos(2 * w * p) }; return h; };
export function freuen(m, t) {
  const hy = leiste([[0, 0], [210, 12], [400, -20], [500, -21], [680, 6], [900, 0]], t), luft = leiste([[290, 0], [430, 1], [520, 1], [660, 0]], t), offen = leiste([[215, 0], [265, 1], [1140, 1], [1190, 0]], t), lach = t >= 235 && t < 1170 ? 1 : 0, lid = t < 235 ? leiste([[110, 0], [215, 1]], t) : t < 1170 ? 0 : leiste([[1190, 1], [1310, 0]], t), froh = leiste([[100, 0], [400, 1], [1000, 1], [1400, 0]], t);
  return { wurzel: { y: hy }, rumpf: { sy: 1 }, kopf: { r: -7 * froh }, schwanz: { r: 24 * froh * Math.sin(t / 55) }, 'ohr-nah': { r: 14 * froh }, 'ohr-fern': { r: -14 * froh }, ...Object.fromEntries(BEINE.map(([n, d], i) => ['bein-' + n, steh(m, d, (n[0] === 'v' ? 10 : -10) * luft, hy + 16 * luft)])), ...gesicht({ 'lid-nah': { sy: lid }, 'lid-fern': { sy: lid }, augen: { o: 1 - lach }, lachaugen: { o: lach }, mund: { o: offen < 1 ? 1 : 0 }, lachmund: { o: offen } }) };
}
export { FREUDE_MS };
