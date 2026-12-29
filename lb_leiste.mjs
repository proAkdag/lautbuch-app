import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import './lb_lernweg_daten.mjs';
import WEG from './lb_weg.mjs';
import { knopf } from './lb_knopf.mjs';
import { lies } from './lb_speicher.mjs';
import { ding, rege, brenne } from './lb_dinge.mjs';
import { FEUER_KEY, heute } from './lb_wiederholen.mjs';
import { wartet, umschlag } from './lb_post.mjs';
const { el, sym } = LB;
const TEILE =  (window).LAUTBUCH_TEILE;

export function leiste(A) {
  let schieneZustand = { aktiv: null, lv: null, teil: null };
  const schKnopf = (ziel, zeichen, wortTxt, fn) => { const k = knopf('schienen-knopf', [sym(zeichen), el('span', 'schienen-wort', wortTxt)], fn, wortTxt); k.dataset.ziel = ziel; return k; };
  const weiterLesen = () => {
    const lz = lies(A.lesezeichenKey(), null), lzTeil = lz && TEILE[lz.teil], lzLevel = lzTeil && lzTeil.level.find(l => l.id === lz.level);
    if (lzLevel) A.level(lzTeil, lzLevel, 'ueben', lz.blatt);
    else { const h = WEG.teile.find(w => A.wegStand()[w.id] === 'hier'); A.zumOrt(h && A.ortVon(h)); }
  };
  const zimmerDa = A.VERSUCH.zimmer && !!window.LB_ZIMMER;
  const OBEN = [
    { ziel: 'weg', bild: 'karte', wort: 'Karte', tun: () => A.weg(), an: true },
    { ziel: 'feuer', bild: 'feuer', wort: 'Feuer', tun: () => { if (A.feuerDa()) A.wiederholen(); }, an: true },
    { ziel: 'weiter', bild: 'buch', wort: 'weiterlesen', tun: () => weiterLesen() },
    zimmerDa && { ziel: 'zimmer', bild: 'haus', wort: 'Zimmer', tun: () => A.zimmerMitGang(), an: true }
  ].filter(Boolean);
  const oben = OBEN.map(e => {
    const b = ding(e.bild, 'schienen-bild'), k = knopf('schienen-knopf ding', [b, el('span', 'schienen-wort', e.wort)], () => { if (e.bild !== 'feuer') rege(b); e.tun(); }, e.wort);
    if (e.bild === 'feuer') brenne(b, () => !k.classList.contains('licht-ruht'));
    k.dataset.ziel = e.ziel; return k;
  });
  const leuchten = oben.filter((k, i) => OBEN[i].an);
  const haus = oben.find((k) => k.dataset.ziel === 'zimmer');
  const postZeigen = () => {
    if (!haus) return; const da = wartet(), z = haus.querySelector('.po-zeichen');
    if (z) z.remove(); if (da) haus.append(umschlag('po-zeichen', da.siegel));
    haus.setAttribute('aria-label', da ? 'Zimmer, ein Brief wartet' : 'Zimmer');
  };
  window.addEventListener('lautbuch:post', postZeigen); postZeigen();
  const sMehr = schKnopf('mehr', 'mehr', 'Begleitung', () => A.schublade(schieneZustand.teil || undefined, schieneZustand.lv || undefined));
  const vollbildDa = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const imVollbild = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const vollbildUmschalten = () => {
    const d = document.documentElement;
    try {
      const p = imVollbild() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (d.requestFullscreen || d.webkitRequestFullscreen).call(d);
      if (p && p.catch) p.catch(() => {});
    } catch {}
  };
  const schiene = el('nav', 'schiene'); schiene.setAttribute('aria-label', 'Leiste');
  const schieneUnten = el('div', 'schiene-unten'); schieneUnten.append(sMehr);
  schiene.append(...oben, schieneUnten);
  document.body.append(schiene);
  const schieneSetzen = (aktiv, lv, teil) => {
    schieneZustand = { aktiv, lv: lv && lv.hinweis ? lv : null, teil: teil || null };
    const f = oben.find(k => k.dataset.ziel === 'feuer'), da = A.feuerDa();
    f.classList.toggle('wartet', da && aktiv !== 'feuer' && lies(FEUER_KEY, '') !== heute()); f.classList.toggle('licht-ruht', !da);
    if (da) f.removeAttribute('aria-disabled'); else f.setAttribute('aria-disabled', 'true');
    postZeigen();
    const wo = aktiv === 'laute' || aktiv === 'galerie' ? 'zimmer' : aktiv;
    for (const k of leuchten) { const an = k.dataset.ziel === wo; k.classList.toggle('an', an); if (an) k.setAttribute('aria-current', 'page'); else k.removeAttribute('aria-current'); }
  };
  return { schieneSetzen, weiterLesen, zimmerDa, vollbildDa, imVollbild, vollbildUmschalten };
}
