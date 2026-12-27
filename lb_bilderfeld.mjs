import { serienZiel } from './lb_folge.mjs';
import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import './lb_bilder.mjs';
import { kommt, geht } from './lb_bewegung.mjs';
import { knopf } from './lb_knopf.mjs';
import { licht, speichern } from './lb_speicher.mjs';
import WEG from './lb_weg.mjs';
import { platte, dingFeld } from './lb_platte.mjs';
import { lohnRahmen } from './lb_fertig.mjs';
import { hauptRegie, passend, haltePassend } from './lb_bilderspiel.mjs';
const { el, sym, bildSchluessel, bildPool, ablenkerWoerter } = LB;

export const bilderTor = { auf: ( _teil) => {} };

export function bilderFeldModul(_A) {
  const { leer, ortZu, ziehung, kopfLeiste, sinne, sinnDa, bilderVorladen, galerieKopf, sanft } = _A;
  const geschichte = (...x) => _A.geschichte(...x), zuordnen = (...x) => _A.zuordnen(...x), titel = (...x) => _A.titel(...x);

  function bilderRaum(teil, opt = {}) {
    leer();
    if (!opt.galerie && !licht[teil.id].bilderOffen) { licht[teil.id].bilderOffen = true; speichern(teil.id); }
    if (opt.galerie) galerieKopf(); else kopfLeiste(teil, 'bilder', null);
    const pool = opt.pool || bildPool(teil), zieh = ziehung(pool), ablenker = opt.ablenker || ablenkerWoerter(teil), ZIEL = serienZiel(teil.id);
    const geschichten = opt.galerie ? [] : [...teil.level, teil.boss].filter(Boolean).flatMap(lv => sinne(lv).filter(sn => sinnDa(lv, sn))).filter(sn => sn.wahl.every(b => LB.hatSzene(b)));
    const ziehG = geschichten.length ? ziehung(geschichten) : null;
    const goldVon = (m) => m === 'geschichte' ? 'geschichte' : 'bilder';
    let punkte = 0, modus = 'zuordnen', spiel =  (null);
    const golden = () => !opt.galerie && !!licht[teil.id][goldVon(modus)], gesichert = () => !!opt.galerie || golden();
    const serieStand = () => opt.galerie ? 0 : Math.min(ZIEL - 1, (licht[teil.id].serie || {})[goldVon(modus)] | 0);
    const serieSetzen = (n) => {
      const o = licht[teil.id];
      if (n) (o.serie || (o.serie = {}))[goldVon(modus)] = n;
      else if (o.serie) { delete o.serie[goldVon(modus)]; if (!Object.keys(o.serie).length) delete o.serie; }
      speichern(teil.id);
    };
    const vierZiehen = () => { const t = []; let n = 0; while (t.length < Math.min(4, pool.length) && n++ < 50) { const w = zieh(); if (!t.includes(w)) t.push(w); } return t; };
    let vorab = null, vorabG = null;
    const vier = () => { const t = vorab || vierZiehen(); vorab = null; return t; }, holeG = () => { const s = vorabG || ziehG(); vorabG = null; return s; };
    const vorausziehen = () => {
      if (ziehG) { if (!vorabG) vorabG = ziehG(); bilderVorladen(vorabG.wahl.map(b => b.s)); }
      if (!vorab) vorab = vierZiehen();
      bilderVorladen(vorab.map(bildSchluessel));
    };

    const box = el('div', 'at-box'), lohn = lohnRahmen(), o = ortZu(teil, 'bilder'), w = o && o.w;
    const zumOrt = opt.galerie ? null : knopf('pl-nebenknopf mit-bild at-zumort verborgen', [w ? WEG.ortBild(w.ort, 'klein', w.voegel) : sym('haus'), el('span', 'pl-wort', 'zum Ort')], () => titel(teil, { ort: w && w.id, neu: modus === 'zuordnen' ? 'bilder' : null }), 'zum Ort');
    const T = platte({ bereich: 'bilder', ort: teil.id + '|bilder',
      auswahl: ziehG ? [{ id: 'zuordnen', zeichen: 'zuordnen', wort: 'zuordnen' }, { id: 'geschichte', zeichen: 'geschichte', wort: 'Geschichte' }] : undefined, wahl: modus,
      beiWahl: (id) => { if (id === modus) return; modus = id; T.waehle(id); wechsle(inhalt); },
      serie: opt.galerie ? undefined : { ziel: ZIEL }, links: [dingFeld(WEG.dingBild('staffelei', 128))], mitte: box, rechts: [lohn.el], neben: zumOrt ? [zumOrt] : [], haupt: { wort: 'Prüfen', tu: () => {}, ruht: true } });
    const H = hauptRegie(T, (f) => _A.abbau.push(f));
    let lauf = 0;
    const wechsle = (fn) => { const ich = ++lauf; H.wach(false); const alt =  (box.firstElementChild); if (alt) geht(alt, -10, 280).then(() => { if (box.isConnected && ich === lauf) fn(); }); else fn(); };
    const zeichnen = () => {
      T.serie(golden() ? ZIEL : punkte, golden()); T.golden(golden());
      T.reiterGold((id) => !opt.galerie && !!licht[teil.id][goldVon(id)]);
    };
    const amFehler = () => { if (!gesichert() && punkte) { punkte = 0; serieSetzen(0); zeichnen(); } };
    const amEnde = (ohneFehler, bilder) => {
      let voll = false; lohn.bilder(...bilder);
      if (ohneFehler && !gesichert()) { punkte++; if (punkte >= ZIEL) { licht[teil.id][goldVon(modus)] = true; serieSetzen(0); voll = true; } else serieSetzen(punkte); }
      zeichnen(); T.golden(true); if (voll && zumOrt) zumOrt.classList.remove('verborgen');
      H.setze(voll ? 'Weiter üben' : 'weiter', () => wechsle(baue), true);
    };
    const baue = () => {
      if (zumOrt) zumOrt.classList.add('verborgen');
      lohn.leer(); zeichnen(); H.setze('Prüfen', () => spiel.pruefen(), false); const ich = lauf;
      const ctx = { bereit: (an) => { if (ich === lauf) H.wach(an); }, fehler: amFehler, fertig: amEnde };
      spiel = modus === 'geschichte' && ziehG ? geschichte({ ...ctx, sn: holeG() }) : zuordnen({ ...ctx, treffer: vier(), ablenker });
      box.replaceChildren(spiel.el); passend(box); kommt(spiel.el, 0, 16, 450);
      setTimeout(vorausziehen, 400);
    };
    const inhalt = () => { punkte = serieStand(); baue(); };
     (document.querySelector('main')).append(T.el);
    inhalt(); haltePassend(box, (f) => _A.abbau.push(f));
  }

  bilderRaum = sanft(bilderRaum, 'beiTipp'); bilderTor.auf = (teil) => bilderRaum(teil);
  return { bilderRaum };
}
