import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import { kommt, geht } from './lb_bewegung.mjs';
import { knopf } from './lb_knopf.mjs';
const { el, sym } = LB;

const buch = (x, f) => `<path d="M${x} 20h26a4 4 0 0 1 4 4v58H${x}z" fill="${f}"/><path d="M${x + 8} 34h14"/>`;
const BILDER = {
  handreichung: '<path d="M70 24C56 14 36 12 18 16v64c18-4 38-2 52 8 14-10 34-12 52-8V16c-18-4-38-2-52 8z" fill="#fff3d6"/><path d="M70 24v64"/><path d="M30 34c9-1 19 0 28 4M30 50c9-1 19 0 28 4M82 38c9-4 19-5 28-4M82 54c9-4 19-5 28-4" stroke-width="3" stroke="#b58a4a"/>',
  brief: '<rect x="10" y="14" width="120" height="76" rx="7" fill="#fff3d6"/><path d="M12 84 56 50M128 84 84 50" stroke-width="3"/><path d="M12 19 70 62 128 19" fill="#ffe3a3"/><circle cx="70" cy="60" r="11" fill="#c0563f"/>',
  kinder: buch(18, '#8fb8c9') + buch(56, '#e0a75a') + buch(94, '#a9bf86') + '<path d="M8 86h124"/>',
  ton: '<path d="M28 38h20l26-22v68L48 62H28z" fill="#d9a35c"/><path class="mn-welle" d="M90 36q10 14 0 28M104 26q18 24 0 48"/>',
  vollbild: '<rect x="22" y="14" width="96" height="72" rx="9" fill="#cfe3ea"/><path d="M38 40V28h14M102 40V28H88M38 60v12h14M102 60v12H88"/>',
  sichern: '<rect x="30" y="10" width="80" height="80" rx="10" fill="#a9bf86"/><rect x="40" y="20" width="60" height="60" rx="3" fill="#fffaf0"/><path d="M70 30v30M58 49l12 12 12-12M54 71h32"/>'
};
export const kachelBild = (name) => {
  const s =  (new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" class="mn-bild" aria-hidden="true" fill="none" stroke="#2c1810" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${BILDER[name]}</svg>`, 'image/svg+xml').documentElement);
  return document.importNode(s, true);
};

export function seitenKopf({ titel, zurueck, zu, rechts = [] }) {
  const kopf = el('div', 'schublade-kopf mn-kopf'), r = knopf('mn-zurueck', [sym('zurueck'), el('span', null, 'Menü')], () => zurueck && zurueck(), 'zurück zum Menü'), h = el('h2', null, titel);
  r.hidden = !zurueck;
  const re = el('div', 'mn-rechts'); re.append(...rechts, knopf('ikon schliessen', '×', zu, 'schließen'));
  kopf.append(r, h, re);
  return { kopf, zurueck: r, h };
}

export function menueBauen(o) {
  const d =  (el('dialog', 'schublade mn-menue')); d.setAttribute('aria-label', o.titel);
  const zu = () => geht(d, 12).then(() => d.close());
  const neuPlatz = el('span', 'mn-neu-platz');
  const regal = o.regal ? knopf('mn-regal', 'zum Regal', () => { const f = o.regal; zu().then(() => f && f()); }) : null;
  const K = seitenKopf({ titel: o.titel, zurueck: () => zeige(null), zu, rechts: [neuPlatz, ...(regal ? [regal] : [])] });
  K.zurueck.hidden = true;
  K.h.tabIndex = -1; K.h.setAttribute('autofocus', '');
  const feld = el('div', 'mn-feld'); feld.dataset.zahl = String(o.kacheln.length);
  const hinweis = o.hinweis ? knopf('mn-hinweis', [sym('haus'), el('span', null, o.hinweis)], () => { const a = hinweis && hinweis.getAttribute('aria-expanded') !== 'true'; hinweis && hinweis.setAttribute('aria-expanded', String(a)); }) : null;
  if (hinweis) hinweis.setAttribute('aria-expanded', 'false');
  const platz = hinweis ? el('div', 'mn-hinweis-platz', hinweis) : null;
  const schalter =  ([]), seiten = new Map();
  for (const k of o.kacheln) {
    const text = el('span', 'mn-text'); text.append(el('b', null, k.name));
    const b = knopf('mn-kachel', [kachelBild(k.bild), text], () => { if (k.seite) zeige(k.id); else if (k.tun) { k.tun(); stand(); } }, k.name);
    b.dataset.kachel = k.id;
    if (k.an) {
      const wort = el('span'), s = el('span', 'mn-schalter'); s.append(wort, el('i')); text.append(s); b.setAttribute('role', 'switch');
      const an = k.an; schalter.push(() => { const a = an(); wort.textContent = a ? 'an' : 'aus'; b.setAttribute('aria-checked', String(a)); });
    } else if (k.zeile) { const z = el('span', 'mn-zeile', k.zeile); text.append(z); }
    feld.append(b);
    if (k.seite) { k.seite.classList.add('mn-seite'); k.seite.hidden = true; k.seite.dataset.seite = k.id; seiten.set(k.id, k); }
  }
  const stand = () => schalter.forEach((f) => f());
  let offen =  (null);
  const zeige = (id) => {
    const k = id ? seiten.get(id) : null, vorher = offen; offen = k ? id : null;
    d.classList.toggle('mn-auf-seite', !!k); K.zurueck.hidden = !k; K.h.textContent = k ? k.name : o.titel; feld.hidden = !!k;
    for (const [n, x] of seiten) x.seite.hidden = n !== id;
    if (k && k.beimZeigen) k.beimZeigen();
    if (k) { k.seite.scrollTop = 0; kommt(k.seite, 0, 14, 320); K.h.focus({ preventScroll: true }); }
    else { kommt(feld, 0, 0, 260); const zurueckZu = feld.querySelector(`[data-kachel="${vorher}"]`); if (zurueckZu) zurueckZu.focus({ preventScroll: true, focusVisible: false }); }
  };
  d.append(K.kopf, ...(platz ? [platz] : []), feld, ...[...seiten.values()].map((k) => k.seite));
  d.addEventListener('cancel', (e) => { if (e.target === d && offen) { e.preventDefault(); zeige(null); } });
  let gehoben = 0;
  d.addEventListener('close', (e) => { if (gehoben) { gehoben--; e.stopImmediatePropagation(); } });
  const vollbild = () => { stand(); if (d.open && (document.fullscreenElement ||  (document).webkitFullscreenElement) && !document.querySelector('dialog[open]:not(.mn-menue)')) { gehoben++; d.close(); d.showModal(); } };
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, vollbild);
  d.addEventListener('close', () => { for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.removeEventListener(t, vollbild); d.remove(); });
  stand();
  return { d, zu, zeige, stand };
}
