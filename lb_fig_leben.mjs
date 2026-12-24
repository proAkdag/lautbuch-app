import { weich, leiste } from './lb_regung.mjs';
import * as TIER from './lb_fig_tier.mjs';
const sin = Math.sin, PI = Math.PI, G = PI / 180;
const wert = (w, u) => { const n = w.length - 1, i = Math.min(n - 1, Math.floor(u * n)), v = weich(u * n - i); return w[i] + (w[i + 1] - w[i]) * v; };
const offen = (h) => Object.assign(h, { augen: { o: 1 }, lachaugen: { o: 0 }, mund: { o: 1 }, lachmund: { o: 0 }, 'lid-nah': { sy: 0 }, 'lid-fern': { sy: 0 } });
export function ruhe(m) {
  const h = offen(m.tier ? TIER.stehen(m, 0, 0) : { wurzel: { y: 0 } }); for (const k in m) if (k.startsWith('d_') && !(k.slice(2) in h)) h[k.slice(2)] = { r: 0 };
  for (const n of m.nurSteht || []) h[n] = { r: 0, o: 1 };
  for (const [k, [dx, dy]] of Object.entries(m.stand || {})) { const D = m['d_bein-' + k], len = m.sohle - D[1]; h['bein-' + k] = { r: Math.atan2(-dx, len - dy) / G, sy: Math.hypot(dx, len - dy) / len }; }
  return h;
}
export const REGUNG_MS = 3400;
export function regung(m, u) {
  const h = ruhe(m), an = sin(PI * u) ** 2, t = u * REGUNG_MS; for (const [n, [g, ms]] of Object.entries(m.leise || {})) h[n] = { ...h[n], r: g * an * sin(2 * PI * t / ms) };
  if (!m.nurSteht) h.rumpf = { ...h.rumpf, sy: 1 + .012 * an * sin(2 * PI * t / 1700) }; h.kopf = { ...h.kopf, r: ((h.kopf || {}).r || 0) + 1.6 * an * sin(2 * PI * t / REGUNG_MS) };
  const l = Math.max(0, sin(PI * (t - 1500) / 260)) * (t > 1500 && t < 1760 ? 1 : 0); h['lid-nah'] = h['lid-fern'] = { sy: Math.min(1, l * 1.4) }; return h;
}
export function geste(m, u) {
  const h = ruhe(m), g = m.geste; for (const [n, s] of Object.entries(g.spur)) { h[n] = { ...h[n] }; for (const k in s) h[n][k] = wert(s[k], u); }
  if (g.lach) { const t = u * g.ms, e = g.ms, lid = leiste([[90, 0], [180, 1], [200, 1], [201, 0], [e - 330, 0], [e - 329, 1], [e - 300, 1], [e - 210, 0]], t), lacht = t > 200 && t < e - 330; h['lid-nah'] = h['lid-fern'] = { sy: lid }; h.augen = { o: lacht ? 0 : 1 }; h.lachaugen = { o: lacht ? 1 : 0 }; h.mund = { o: lacht ? 0 : 1 }; h.lachmund = { o: lacht ? 1 : 0 }; }
  return h;
}
export const ART = { huepft: { zyklus: 520, weg: 84, hoch: 34 }, fliegt: { zyklus: 460, weg: 120, hoch: 64 }, kriecht: { zyklus: 1500, weg: 46 }, springt: { zyklus: 1300, weg: 250, hoch: 90 } };
export const artVon = (m) => m.tier ? 'geht' : m.flug ? 'fliegt' : m.gleiten ? 'kriecht' : m.wasser ? 'springt' : 'huepft';
export const anteil = (art, p) => art === 'huepft' ? Math.max(0, (p - .3) / .7) : art === 'springt' ? Math.max(0, Math.min(1, (p - .12) / .76)) : p;
export function schritt(m, p, a) {
  if (m.tier) { const h = Object.assign(ruhe(m), TIER.schritt(m, p, a)); for (const n of m.nurSteht || []) h[n] = { r: 0, o: 1 - weich(a * 2) }; return h; }
  const h = ruhe(m), art = artVon(m), M = ART[art], w = 2 * PI * p;
  if (art === 'huepft') { const l = anteil(art, p), y = 4 * l * (1 - l), druck = p < .3 ? sin(PI * p / .3) : 0; h.wurzel = { y: -M.hoch * a * y, r: 3 * a * sin(w), sx: 1 + .05 * a * druck, sy: 1 - .08 * a * druck }; h.kopf = { r: 4 * a * sin(w - 1) }; }
  else if (art === 'fliegt') { h.wurzel = { y: -a * (M.hoch + 9 * sin(w)), r: 4 * a * (m.blick || 1) }; for (const n of ['fluegel-nah', 'fluegel-l']) if (m['d_' + n]) h[n] = { r: a * (40 + 44 * sin(w)) }; for (const n of ['fluegel-fern', 'fluegel-r']) if (m['d_' + n]) h[n] = { r: -a * (40 + 44 * sin(w)) }; if (m['d_schwanz']) h.schwanz = { r: a * 6 * sin(w - 1) }; for (const n of ['bein-nah', 'bein-fern', 'bein-l', 'bein-r']) if (m['d_' + n]) h[n] = { r: a * 38 * (m.blick || 1) }; }
  else if (art === 'kriecht') { h.wurzel = { y: 0, sx: 1 + .035 * a * sin(w) }; h.kopf = { x: -7 * a * sin(w), r: -2 * a * sin(w) }; h.haus = { r: 2.4 * a * sin(w - 1) }; }
  else { const l = anteil(art, p), y = 4 * l * (1 - l); h.koerper = { y: a * (40 - (M.hoch + 40) * y), r: a * (-26 + 52 * l) }; h.fluke = { r: a * 22 * sin(3 * w) }; h.welle = { sy: 1 + .25 * a * (1 - y) }; }
  for (const n of m.nurSteht || []) h[n] = { r: 0, o: 1 - weich(a * 2) };
  return h;
}
