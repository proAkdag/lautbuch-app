import LB from './lb_schrift.mjs';
import './lb_bilder.mjs';
import LAUTBUCH_FOLGE from './lb_folge.mjs';
import WOERTER from './lb_radio_daten.mjs';
import { licht, lies, schreib } from './lb_speicher.mjs';
import { ton as klang } from './lb_ton.mjs';

export const FERTIG_KEY = 'lautbuch.fertig.v1';
const FOLGE = LAUTBUCH_FOLGE.FOLGE.map((f) => f.teil), TEILE =  (window).LAUTBUCH_TEILE;
const schl = (w) => LB.bildSchluessel(w);
export const objekt = (x) => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
export const fertigStand = () => { const s = objekt(lies(FERTIG_KEY, {})); for (const f of ['ton', 'schild', 'gold', 'platz', 'orte']) s[f] = objekt(s[f]); return s; };
const radioVon = (id) => (lies('lautbuch.radio.v1', {}) || {})[id] || {};
const L = (id) => licht[id] || {};

const AUFNAHME = new Map();
for (const ort of FOLGE) for (const [k, silben] of WOERTER[ort] || []) { const b = schl(silben); if (!AUFNAHME.has(b)) AUFNAHME.set(b, []); AUFNAHME.get(b).push({ ort, k, silben }); }
export const aufnahme = (teil, w) => { const l = AUFNAHME.get(schl(w)); return l ? l.find((x) => teil && x.ort === teil.id) || l[0] : null; };

const bildDa = (teil, k, g) => !!(L(teil.id).bilder || L(teil.id).tippen || g[k]);
const tonFrei = (teil, k, s) => { const r = radioVon(teil.id); return !!(s.ton[k] || (r.s1 && r.s2)); };
const schildDa = (teil, k, s) => !!(s.schild[k] || L(teil.id).tippen || radioVon(teil.id).s3 || ortGold(teil, s));
export const hatBild = (teil, w, g = lies('lautbuch.galerie.v1', {}) || {}) => bildDa(teil, schl(w), g);
export const hatTon = (teil, w, s = fertigStand()) => !!aufnahme(teil, w) && tonFrei(teil, schl(w), s);
export const hatSchild = (teil, w, s = fertigStand()) => schildDa(teil, schl(w), s);
export const istFertig = (teil, w, s = fertigStand(), g = undefined) => !!s.gold[schl(w)] || (hatBild(teil, w, g) && hatSchild(teil, w, s) && (!aufnahme(teil, w) || hatTon(teil, w, s)));
export function festhalten() {
  const s = fertigStand(), g = lies('lautbuch.galerie.v1', {}) || {}, neu =  ([]);
  for (const id of FOLGE) { const t = TEILE[id]; if (!t) continue; for (const w of LB.bildPool(t)) { const k = schl(w); if (!s.gold[k] && istFertig(t, w, s, g)) { s.gold[k] = 1; neu.push(k); } } }
  if (neu.length) schreib(FERTIG_KEY, s);
  return neu;
}
const frisch = new Set();
const gib = (feld, w) => { const s = fertigStand(), k = schl(w); if (!s[feld][k]) { s[feld][k] = 1; schreib(FERTIG_KEY, s); } if (festhalten().includes(k)) frisch.add(k); };
export const gibTon = (w) => gib('ton', w);
export const gibSchild = (w) => gib('schild', w);

export const weitester = () => [...FOLGE].reverse().find((id) => L(id).boss) || null;
const ab = (id) => { const w = weitester(); return !!w && FOLGE.indexOf(w) >= FOLGE.indexOf(id); };
export const radioFrei = () => ab('r1');
export const schreibplatzFrei = () => ab('ei');

const altesGold = { 1: () => false, 2: () => FOLGE.some((id) => L(id).tippen), 3: () => FOLGE.some((id) => radioVon(id).s3) };
const altePunkte = { 1: () => 0, 2: () => Math.max(0, ...FOLGE.map((id) => (L(id).serie || {}).tippen | 0)), 3: () => Math.max(0, ...FOLGE.map((id) => radioVon(id).p3 | 0)) };
export const platzStand = (n) => { const p = fertigStand().platz; return { gold: !!(p['s' + n] || altesGold[n]()), punkte: p['p' + n] == null ? altePunkte[n]() : p['p' + n] | 0, besucht: !!p.besucht }; };
export const ortStand = (id, n, s = fertigStand()) => {
  const o = objekt(s.orte[id]), r = radioVon(id), alt = n === 2 ? (L(id).serie || {}).tippen : n === 3 ? r.p3 : 0;
  return { gold: !!(o['s' + n] || (n === 2 && L(id).tippen) || (n === 3 && r.s3)), punkte: (o['p' + n] == null ? alt : o['p' + n]) | 0 };
};
export const ortMerken = (id, f) => { const s = fertigStand(); s.orte[id] = { ...objekt(s.orte[id]), ...f }; schreib(FERTIG_KEY, s); };
export const ortStufen = (teil) => LB.bildPool(teil).some((w) => aufnahme(teil, w)) ? [1, 2, 3] : [1, 2];
export function ortGold(teil, s = fertigStand()) { const o = objekt(s.orte[teil.id]); return !!(o.s1 && ortStufen(teil).every((n) => ortStand(teil.id, n, s).gold)); }
export const schreibplatzNeu = () => schreibplatzFrei() && !fertigStand().platz.besucht;
export const platzMerken = (f) => { const s = fertigStand(); Object.assign(s.platz, f); schreib(FERTIG_KEY, s); };

export function fertigLoeschen(weg, { lohn = false, bild = false }) {
  if (!lohn && !bild) return;
  const s = fertigStand(), fort = new Set(weg ? weg.map((t) => t.id) : FOLGE), bleibt = new Set();
  const worte = (t) => [...LB.bildPool(t), ...LB.ablenkerWoerter(t)].map(schl);
  for (const id of FOLGE) if (TEILE[id] && !fort.has(id)) worte(TEILE[id]).forEach((k) => bleibt.add(k));
  for (const f of lohn ? ['ton', 'schild', 'gold'] : ['gold']) for (const k of Object.keys(s[f])) if (!bleibt.has(k)) delete s[f][k];
  if (lohn) { if (!weg || fort.has('ei')) s.platz = {}; for (const id of Object.keys(s.orte)) if (fort.has(id)) delete s.orte[id]; }
  schreib(FERTIG_KEY, s);
}

festhalten();

const LAUT = '<svg viewBox="0 0 24 24" fill="none" stroke="#2c1810" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#f0b93a" d="M4 9h4l6-5v16l-6-5H4z"/><path d="M17.5 8.5c2 2 2 5 0 7"/></svg>';
export const tonZeichen = (cls = '') => { const t = LB.el('span', 'fp-ton' + (cls ? ' ' + cls : '')); t.innerHTML = LAUT; return t; };
export const namensSchild = (w) => { const t = w.replace(/-/g, ''), s = LB.el('span', 'fp-schild voll', LB.faerbe(t)); s.style.setProperty('--n', String(t.length)); return s; };
export function lohnRahmen({ ton = false, schild = false } = {}) {
  const e = LB.el('div', 'fp-lohn'); e.setAttribute('aria-hidden', 'true');
  const leer = () => {
    e.classList.remove('da'); const r = LB.el('div', 'fp-rahmen leer'); e.replaceChildren(r);
    if (ton) r.append(tonZeichen('leer')); if (schild) e.append(LB.el('span', 'fp-schild'));
  };
  leer();
  return { el: e, leer,
    zeige(teil, w) {
      const mitBild = LB.hatBild(w) && LB.bildPool(teil).some((x) => schl(x) === schl(w)) && hatBild(teil, w), r = LB.el('div', mitBild ? 'fp-rahmen' : 'fp-karte');
      r.append(mitBild ? LB.bild(schl(w), '', 'farbe', true) : LB.el('span', 'fp-wort', LB.faerbe(w.replace(/-/g, '')))); if (mitBild && istFertig(teil, w)) r.classList.add('gold');
      if (!mitBild) r.style.setProperty('--n', String(Math.max(4, w.replace(/-/g, '').length)));
      if (ton && hatTon(teil, w)) r.append(tonZeichen()); e.replaceChildren(r); if (schild) e.append(namensSchild(w)); e.classList.add('da');
      if (schild) klang('schild_haengt');
      if (mitBild && frisch.delete(schl(w))) klang('rahmen_gold', { nach: schild ? 550 : 250 });
    },
    bilder(...b) { const r = LB.el('div', 'fp-rahmen' + (b.length > 1 ? ' viele' : '')); r.append(...b); e.replaceChildren(r); e.classList.add('da'); } };
}
