import { beine, fussBahn, leiste, blinzelZeiten, BLINZEL_MS, ATEM_MS } from './lb_regung.mjs';
const G = Math.PI / 180, w = 2 * Math.PI, q = (v) => ((v % 1) + 1) % 1, FEST = { x: 0, y: 0, f: 0 };
const ruhe = { 'schnabel-unten': { r: 0 }, kaese: { r: 0 }, 'lid-nah': { sy: 0 }, augen: { o: 1 }, lachaugen: { o: 0 } };
export function stehen(m, t) {
  const u = Math.sin(w * t / ATEM_MS), s = t + 2600, b = blinzelZeiten.find((z) => s >= z && s < z + BLINZEL_MS), r = { r: 0, sy: 1 + .007 * m.atem * u };
  return { wurzel: { x: 0, y: 0 }, 'rumpf-hinten': r, rumpf: r, kopf: { r: 0 }, schwanz: { r: .8 * u }, fluegel: { r: .5 * u }, ...beine(m, 0, 0, FEST, FEST), ...ruhe, 'lid-nah': { sy: b === undefined ? 0 : Math.min(1, 1.4 * Math.sin(Math.PI * (s - b) / BLINZEL_MS)) } };
}
export function schritt(m, p, a) {
  const N = fussBahn(m, q(p), a), F = fussBahn(m, q(p + .5), a), hy = a * (m.senk - m.wipp * Math.cos(2 * w * (p - .3))), hx = m.eng * a; N.x += hx; F.x -= hx;
  const r = { r: 2 * a, sy: 1 }, h = 2 * p % 1, vor = h < .6 ? 1 - 2 * h / .6 : -1 + 2 * (h - .6) / .4;
  return { wurzel: { x: 0, y: hy }, 'rumpf-hinten': r, rumpf: r, kopf: { x: 7 * a * vor, r: -2 * a + 1.5 * a * vor }, schwanz: { r: a * (1 + 2.4 * Math.cos(2 * w * (p - .1))) }, fluegel: { r: a * 1.2 * Math.cos(2 * w * (p - .3)) }, ...beine(m, hx, hy, N, F), ...ruhe };
}
export const FREUDE_MS = 1500;
export function freuen(m, t) {
  const k = m.freude, hy = leiste([[0, 0], [200, 10 * k], [400, -26 * k], [500, -27 * k], [680, 6 * k], [880, 0]], t), luft = leiste([[290, 0], [430, 1], [520, 1], [650, 0]], t);
  const schlag = leiste([[120, 0], [340, 1], [520, .15], [720, .8], [1000, 0]], t), nick = leiste([[0, 0], [200, 1], [440, -1], [760, .6], [1100, 0]], t), lach = t >= 235 && t < 1170 ? 1 : 0;
  const lid = t < 235 ? leiste([[110, 0], [215, 1]], t) : t < 1170 ? 0 : leiste([[1190, 1], [1310, 0]], t), f = { x: 0, y: -22 * k * luft, f: 18 * G * luft }, r = { r: 1.5 * nick, sy: 1 };
  return { ...ruhe, wurzel: { x: 0, y: hy }, 'rumpf-hinten': r, rumpf: r, kopf: { x: 0, r: 4 * nick }, schwanz: { r: 7 * schlag }, fluegel: { r: 34 * schlag }, ...beine(m, 0, hy, f, f), 'lid-nah': { sy: lid }, augen: { o: 1 - lach }, lachaugen: { o: lach } };
}
