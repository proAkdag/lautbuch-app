import KINDER from './lb_fig_kinder.mjs';
import LEUTE from './lb_fig_leute.mjs';
import { bewohner } from './lb_fig_bewohner.mjs';
import { figurFrei } from './lb_fig_frei.mjs';
import { traegtVon } from './lb_fig_trage.mjs';
import MITBRINGSEL from './lb_fig_mitbringsel.mjs';
import { mackenwahl } from './lb_fig_macken.mjs';
import { ruhig } from './lb_bewegung.mjs';
import { verdeckt, beiVerdeckt } from './lb_verdeckt.mjs';
import { imTakt } from './lb_takt.mjs';

const ALIAS = { kind: 'junge', brille: 'ida', locken: 'toni', kopftuch: 'nora', luna: 'eule-luna' };
export const nameVon = (s) => { const n = String(s || '').replace(/^(bw|fig)-/, '').replace(/-(vorn|seite|hinten)$/, ''), a = ALIAS[n] || n; return KINDER[a] || LEUTE[a] ? a : null; };
const zeichnung = (n, ansicht) => (KINDER[n] && (KINDER[n][ansicht] || KINDER[n].vorn)) || LEUTE[n];

const bilder = new Map();
export function figurBild(s, { schlaeft = false, ansicht = 'vorn' } = {}) {
  const n = nameVon(s); if (!n) return null;
  const k = n + '|' + ansicht + '|' + schlaeft; if (bilder.has(k)) return bilder.get(k);
  let t = zeichnung(n, ansicht).svg;
  if (schlaeft) t = t.replace(/(data-teil="lid-(?:nah|fern)") transform="scale\(1 0\)"/g, '$1');
  const u = 'data:image/svg+xml,' + encodeURIComponent(t); bilder.set(k, u); return u;
}
export const kannSchlafen = (s) => { const n = nameVon(s); return !!n && /data-teil="lid-nah"/.test(zeichnung(n, 'vorn').svg); };

const wach = new Set(); let laeuft = 0, vor = 0;
const takt = (t) => {
  const ms = Math.min(50, vor ? t - vor : 16); vor = t;
  for (const f of wach) { if (!f.platz.isConnected) { wach.delete(f); continue; } if (!f.pause) f.lebt.weiter(ms); }
  if (!wach.size || verdeckt()) { laeuft = vor = 0; return; }
  if ([...wach].every((f) => f.pause)) { laeuft = vor = 0; return; }
  if ([...wach].every((f) => f.pause || f.lebt.steht)) { laeuft = 1; imTakt(takt); } else laeuft = requestAnimationFrame(takt);
};
const los = () => { if (!laeuft && wach.size && !verdeckt()) { vor = 0; laeuft = requestAnimationFrame(takt); } };
beiVerdeckt(los);

export function figur(platz, s, { fein = true, saat = 1, spielt = false, traegt = [], ...w } = {}) {
  const n = nameVon(s); if (!n) return null;
  const dinge = traegt.filter(x => x === 'schuhe' || MITBRINGSEL[x]);
  const o = { ...w, ...(dinge.length ? { bilder: MITBRINGSEL, traegt: traegtVon(dinge, MITBRINGSEL) } : {}), saat, fein: false, ruhig: ruhig() }; let lebt;
  if (KINDER[n] && (spielt || !LEUTE[n])) { const k = document.createElement('div'); Object.assign(k.style, { position: 'absolute', left: '10%', top: '0', width: '80%', height: '100%' }); platz.append(k); lebt = figurFrei(k, KINDER[n], o); }
  else lebt = bewohner(platz, LEUTE[n], o);
  if (!fein) platz.querySelectorAll('[data-fein]').forEach(e => e.remove());
  const f = { lebt, platz, name: n, pause: false, halte(an) { f.pause = an; if (!an) los(); }, zu() { wach.delete(f); platz.replaceChildren(); } };
  if (!ruhig()) { wach.add(f); los(); }
  return f;
}
let wahl = null;
export function macke(f, gemeistert) { if (ruhig() || !f) return 0; wahl ||= mackenwahl({ gemeistert: gemeistert || (() => false) }); const s = wahl.naechste(f.name, f.lebt.mass); if (!s) return 0; f.lebt.spiele(s); return s.ms; }
export const wachZahl = () => wach.size;
