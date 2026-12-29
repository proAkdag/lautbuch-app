import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import { knopf } from './lb_knopf.mjs';
import { kommt } from './lb_bewegung.mjs';
import { ton } from './lb_ton.mjs';
const { el, sym } = LB;

const LINIE = '#2c1810', PAPIER = '#fffdf6';
const ZEICHEN = {
  silben: `<rect x="4" y="6" width="26" height="18" rx="4" fill="${PAPIER}"/><path d="M10 18c2 3 12 3 14 0"/>`,
  ketten: `<rect x="2" y="8" width="14" height="13" rx="3" fill="${PAPIER}"/><rect x="18" y="8" width="14" height="13" rx="3" fill="${PAPIER}"/>`,
  woerter: `<rect x="2" y="6" width="30" height="18" rx="4" fill="${PAPIER}"/><path d="M6 18c2 2 8 2 10 0M18 18c2 2 8 2 10 0"/>`,
  stein: '<path fill="#b9b2a6" d="M6 21c-2-7 4-13 11-13s13 6 10 12c-1 3-19 4-21 1z"/>',
  zuordnen: `<rect x="3" y="3" width="15" height="14" rx="3" fill="#fff"/><path fill="#8fb06a" stroke-width="1.6" d="M5 15l4-6 3 3 2-2 2 5z"/><rect x="13" y="19" width="18" height="8" rx="2.5" fill="${PAPIER}"/>`,
  geschichte: `<path fill="${PAPIER}" d="M17 7C13 4 7 4 3 5v19c4-1 10-1 14 2 4-3 10-3 14-2V5c-4-1-10-1-14 2zM17 7v19"/>`,
  schneiden: '<circle cx="8" cy="23" r="3.6"/><circle cx="19" cy="23" r="3.6"/><path d="M10 20L22 4M17 20L6 4"/><path stroke-dasharray="2 4" d="M29 4v22"/>',
  boegen: '<path d="M11 13C11 3 25 3 25 12c0 6-6 5-6 10 0 4-7 4-7-1"/><path d="M3 26c6 4 22 4 28 0"/>',
  ordnen: `<rect x="4" y="9" width="12" height="13" rx="3" fill="${PAPIER}"/><rect x="19" y="9" width="12" height="13" rx="3" fill="${PAPIER}"/>`,
  fremd: `<rect x="4" y="2" width="11" height="11" rx="3" fill="${PAPIER}"/><rect x="19" y="2" width="11" height="11" rx="3" fill="${PAPIER}"/><rect x="4" y="17" width="11" height="11" rx="3" fill="${PAPIER}"/><rect x="19" y="17" width="11" height="11" rx="3" fill="${PAPIER}"/>`,
  gehoer: `<path d="M5 12C5 2 18 2 18 11c0 6-5 5-5 10 0 4-6 4-6-1"/><rect x="21" y="14" width="11" height="12" rx="3" fill="${PAPIER}"/>`
};
export const zeichen = (name) => {
  if (!ZEICHEN[name]) return sym(name);
  const h = document.createElement('template');
  h.innerHTML = `<svg class="pl-zeichen" viewBox="0 0 34 30" aria-hidden="true" fill="none" stroke="${LINIE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ZEICHEN[name]}</svg>`;
  return h.content.firstElementChild;
};
export const dingFeld = (bild) => { const d = el('div', 'pl-ding'); d.append(bild); return d; };
export const nebenKnopf = (wort, tu, bild, klasse = '') => knopf('pl-nebenknopf' + (bild ? ' mit-bild' : '') + (klasse ? ' ' + klasse : ''), bild ? [bild, el('span', 'pl-wort', wort)] : el('span', 'pl-wort', wort), tu, wort);
export const rundKnopf = (inhalt, tu, label, klasse = '') => knopf('pl-rund' + (klasse ? ' ' + klasse : ''), inhalt, tu, label);
export const ruhen = (b, an) => { b.classList.toggle('licht-ruht', !!an); if (an) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); };

export function platte(o) {
  const g = el('div', 'pl' + (o.klasse ? ' ' + o.klasse : '')); g.dataset.bereich = o.bereich;
  const wahlFeld = el('div', 'pl-wahl'), tuch = el('div', 'pl-tuch'), serieFeld = el('div', 'pl-serie'), links = el('div', 'pl-seite pl-links'),
    karte = el('div', 'pl-karte' + (o.offen ? ' offen' : '')), rechts = el('div', 'pl-seite pl-rechts'), fuss = el('div', 'pl-fuss'), neben = el('div', 'pl-neben'), mitteFuss = el('div', 'pl-mittefuss'), extra = el('div', 'pl-extra');
  tuch.dataset.haupt = ''; if (o.ort) tuch.dataset.ort = o.ort;
  serieFeld.setAttribute('aria-hidden', 'true');
  karte.append(o.mitte); links.append(...(o.links || [])); rechts.append(...(o.rechts || [])); neben.append(...(o.neben || [])); extra.append(...(o.extra || []));
  tuch.append(serieFeld, links, karte, rechts); fuss.append(neben, mitteFuss, extra); g.append(wahlFeld, tuch, fuss);

  const knoepfe = new Map();
  const waehle = (id) => knoepfe.forEach((b, k) => b.setAttribute('aria-pressed', String(k === id)));
  if (o.auswahl && o.auswahl.length) {
    wahlFeld.setAttribute('role', 'group'); wahlFeld.setAttribute('aria-label', 'Auswahl');
    for (const a of o.auswahl) {
      const b = knopf('pl-w' + (a.klasse ? ' ' + a.klasse : ''), [typeof a.zeichen === 'string' ? zeichen(a.zeichen) : a.zeichen, el('span', 'pl-wort', a.wort)], () => { if (b.getAttribute('aria-disabled') !== 'true' && o.beiWahl) o.beiWahl(a.id); }, a.wort);
      b.dataset.wahl = a.id; b.dataset.name = a.wort; knoepfe.set(a.id, b); wahlFeld.append(b);
    }
    waehle(o.wahl);
  }

  let gezeichnet = false;
  const reiterGold = (ist) => { let neu = false; knoepfe.forEach((b, id) => { const g = !!ist(id); neu ||= g && !b.classList.contains('gold'); b.classList.toggle('gold', g); b.setAttribute('aria-label', b.dataset.name + (g ? ', geschafft' : '')); });
    if (neu && gezeichnet) ton('reiter_gold', { nach: 400 }); gezeichnet = true; };

  const serie = (punkte, gold = false) => {
    const liste = Array.isArray(punkte) ? punkte : null;
    [...serieFeld.children].forEach((p, i) => { const z = liste ? liste[i] || '' : i < punkte ? 'gold' : ''; for (const k of ['gold', 'asche', 'jetzt']) p.classList.toggle(k, z === k); });
    serieFeld.classList.toggle('golden', gold);
  };
  if (o.serie) { for (let i = 0; i < o.serie.ziel; i++) serieFeld.append(el('i', 'pl-punkt')); serie(o.serie.punkte || 0); }

  let jetzt =  (null), hauptKnopf =  (null);
  const haupt = (h) => {
    jetzt = { ...jetzt, ...h };
    if (!hauptKnopf) { hauptKnopf = knopf('pl-haupt' + (jetzt.klasse ? ' ' + jetzt.klasse : ''), '', () => { if (hauptKnopf.getAttribute('aria-disabled') !== 'true') jetzt.tu(); }); mitteFuss.append(hauptKnopf); }
    if ('wort' in h || 'zeichen' in h) {
      const z = jetzt.zeichen; hauptKnopf.replaceChildren(...(z ? [typeof z === 'string' ? sym(z) : z] : []), el('span', 'pl-wort', jetzt.wort)); hauptKnopf.setAttribute('aria-label', jetzt.wort);
    }
    ruhen(hauptKnopf, jetzt.ruht);
  };
  if (o.haupt) haupt(o.haupt);

  if (o.schalter) {
    const s = el('div', 'pl-schalter'), S = o.schalter; s.setAttribute('role', 'group'); s.setAttribute('aria-label', S.name || 'Ansicht');
    for (const w of S.wahl) { const b = knopf('pl-schalt' + (w.klasse ? ' ' + w.klasse : ''), el('span', null, w.wort), () => { if (w.id !== S.an) S.tu(w.id); }, w.wort); b.dataset.wahl = w.id; b.setAttribute('aria-pressed', String(w.id === S.an)); s.append(b); }
    (document.querySelector('.leiste .kruemel') || document.querySelector('.leiste')).append(s);
  }
  const ersetze = (feld) => (...n) => { feld.replaceChildren(...n); for (const x of n) if (x instanceof Element) kommt(x, 0, 8, 320); };
  return { el: g, tuch, karte, wahlFeld, get hauptKnopf() { return hauptKnopf; }, serie, haupt, rechts: ersetze(rechts), links: ersetze(links), neben: ersetze(neben), extra: ersetze(extra), waehle, reiterGold, golden: (an) => { karte.classList.toggle('gold', !!an); } };
}
