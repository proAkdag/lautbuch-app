import BILD, { dinge } from './lb_orte_bilder.mjs';
import DINGE from './lb_fig_requisiten.mjs';
import { figurVon } from './lb_regung.mjs';
import { ruhe } from './lb_fig_leben.mjs';
import { buehne } from './lb_fig_buehne.mjs';
import { REGUNG } from './lb_orte_regung.mjs';
Object.assign(DINGE, dinge);
export const NAMEN = Object.keys(BILD), REGEL = { ersteLeise: [3000, 9000], pause: [14000, 30000], zugleich: 1 };
const NS = 'http://www.w3.org/2000/svg';
export const innen = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')), lage = (n, m = 512 / 300) => { const [a, d, e, f] = BILD[n].passung, r = (v) => Math.round(v * 1e4) / 1e4; return `matrix(${r(a * m)} 0 0 ${r(d * m)} ${r(e * m)} ${r(f * m)})`; };
export function lebt(n, { fein = false, ruhig = false } = {}) {
  if (!BILD[n]) throw new Error('Ort fehlt: ' + n); const g = document.createElementNS(NS, 'g'), platz = document.createElementNS(NS, 'g'), w = document.createElementNS(NS, 'svg');
  for (const [k, v] of [['fill', '#000'], ['stroke', 'none'], ['stroke-width', '1']]) g.setAttribute(k, v); g.setAttribute('stroke-linecap', 'round'); g.setAttribute('stroke-linejoin', 'round'); w.innerHTML = innen(fein ? BILD[n].fein : BILD[n].svg || BILD[n].fein); w.setAttribute('overflow', 'visible'); w.style.overflow = 'visible'; platz.setAttribute('transform', lage(n)); platz.append(w); g.append(platz);
  const m = BILD[n].mass, f = figurVon(w), bu = buehne(w, () => ruhe(m), m); let t = -1, fertig = null; f.setze(bu.ruhe());
  const los = (art) => { if (ruhig) return Promise.resolve(false); return new Promise((ok) => { if (fertig) halt(); fertig = ok; t = 0; bu.los(REGUNG[n][art]()); }); }, halt = () => { t = -1; bu.aus(); f.setze(bu.ruhe()); const r = fertig; fertig = null; if (r) r(true); };
  return { g, get steht() { return t < 0; }, leise: () => los('leise'), gross: () => los('gross'), halt, pruefe() { for (const a of ['leise', 'gross']) bu.pruefe(REGUNG[n][a]()); }, weiter(ms) { if (t < 0) return false; t += ms; if (t >= bu.ms) { halt(); return false; } f.setze(bu.bild(t)); return true; } };
}
