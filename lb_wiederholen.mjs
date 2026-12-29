import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import './lb_bilder.mjs';
import { ruhig, anim, kommt } from './lb_bewegung.mjs';
import { knopf } from './lb_knopf.mjs';
import { platte, dingFeld, rundKnopf } from './lb_platte.mjs';
import { ding, brenne } from './lb_dinge.mjs';
import { schreib } from './lb_speicher.mjs';
import { schleife } from './lb_ton.mjs';
import WEG from './lb_weg.mjs';
import { karteForm, randMessen, textPassen, gesten, silbenLicht } from './lb_tisch.mjs';
const { el, faerbe, wort } = LB;

export const FEUER_KEY = 'lautbuch.feuer.v1';
export const heute = () => new Date().toLocaleDateString('sv');

export function wiederholenModul(_A) {
  const { hoere, leer, weiterLesen, titelZeile, mischForm, wiederholenPool, gewichtetZiehen, oben, main, lesezeichen, ortZu, TEILE, schieneSetzen, sanft } = _A;
  const ruhe = (...x) => _A.ruhe(...x), mittigAlle = (...x) => _A.mittigAlle(...x);
  const WIEDERHOLEN_KARTEN = 10;

  function wiederholen() {
    leer();
    document.body.classList.add('am-feuer', 'im-tisch', 'ohne-unten');
    oben.append(titelZeile('Am Feuer'));
    schieneSetzen('feuer');
    const pool = wiederholenPool(), karten = gewichtetZiehen(pool, WIEDERHOLEN_KARTEN);
    const mitte = el('div', 'kt-mitte'), schein = el('div', 'fe-schein'), feuer = ding('feuer', 'fe-feuer');
    schein.setAttribute('aria-hidden', 'true');
    const zurueckK = rundKnopf(LB.sym('zurueck'), () => zurueck(), 'vorige Karte', 'kt-zurueck');
    const T = platte({ bereich: 'feuer', ort: 'wiederholen', klasse: 'fe-szene', serie: { ziel: karten.length }, links: [dingFeld(feuer)], mitte, offen: true,
      haupt: { wort: 'gelesen', zeichen: 'haken', tu: () => gelesen(), klasse: 'kt-gelesen' }, neben: [zurueckK] });
    const szene = T.el; szene.prepend(schein);
    main.append(szene); brenne(feuer, () => lebt);

    let i = 0, k = null, gesperrt = false, lebt = true;
    const feuerAus = schleife('feuer', { laut: .35 }); _A.abbau.push(() => { lebt = false; feuerAus(); });
    const formen = karten.map(schl => {
      const e = pool.get(schl), a = e.prolog ? 'buchstaben' : e.art;
      const f = e.form === 'fest' || (a === 'woerter' && e.form !== 'gross' && e.text !== LB.gross(e.text)) ? e.text : e.form === 'gross' ? LB.gross(e.text) : e.form === 'klein' ? e.text.toLowerCase() : mischForm(e.text, a);
      return { f, istWort: a === 'ketten' || a === 'woerter' };
    });
    const passen = () => { if (k && k.isConnected) { textPassen(k); randMessen(k); mittigAlle(k); } };
    const standZeigen = () => {
      T.serie(karten.map((_, n) => n < i ? 'gold' : n === i ? 'jetzt' : ''));
      szene.style.setProperty('--glut', String(karten.length ? i / karten.length : 1));
      ruhe(zurueckK, i === 0);
    };
    const zeige = (richtung) => {
      const alt = k, { f, istWort } = formen[i];
      k = karteForm(istWort ? wort(f) : faerbe(f)); mitte.append(k); passen();
      if (alt) {
        alt.classList.add('geht');
        const a = ruhig() ? null : anim(alt, [{ transform: 'none', opacity: 1 }, { transform: `translate(${-28 * richtung}%, -4%) rotate(${-3 * richtung}deg)`, opacity: 0 }], { duration: 300, fill: 'forwards' });
        if (a) setTimeout(() => alt.remove(), 340); else alt.remove();
      }
      if (ruhig()) kommt(k); else anim(k, [{ transform: `translate(${24 * richtung}%, 3%) rotate(${2 * richtung}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: alt ? 90 : 0, fill: 'backwards' });
    };
    const sperre = (ms) => { gesperrt = true; setTimeout(() => { gesperrt = false; }, ruhig() ? 80 : ms); };
    function gelesen() {
      if (gesperrt || i >= karten.length) return;
      sperre(620);
      i++; standZeigen();
      if (i < karten.length) zeige(1); else ende();
    }
    function zurueck() {
      if (gesperrt || !i || i >= karten.length) return;
      sperre(460); i--; standZeigen(); zeige(-1);
    }
    function ende() {
      schreib(FEUER_KEY, heute());
      T.neben(); T.haupt({ wort: 'weiterlesen', zeichen: 'vor', tu: () => weiterLesen(), ruht: true }); setTimeout(() => T.haupt({ ruht: false }), ruhig() ? 300 : 900);
      const alt = k; k = null; szene.classList.add('brennt');
      const a = ruhig() ? null : anim(alt, [{ transform: 'none', opacity: 1 }, { transform: 'translate(0, -6%) scale(.96)', opacity: 0 }], { duration: 340, fill: 'forwards' });
      setTimeout(() => { alt.remove(); if (!lebt) return;
        const lz = lesezeichen(), t = lz && TEILE[lz.teil], lv = t && t.level.find(x => x.id === lz.level), o = lv && ortZu(t, lv.id);
        const inhalt = el('span', 'fe-ziel-bild');
        if (o) { const z = el('span', 'fe-ziel-zeichen'); z.append(faerbe(o.w.teil ? o.w.zeichen.join('') : t.zeichen)); inhalt.append(WEG.ortBild(o.w.ort, 'gross', o.w.voegel), z); }
        const w = knopf('fe-weiter', inhalt, () => weiterLesen(), 'weiterlesen');
        mitte.append(w); mittigAlle(w); kommt(w, 60, 16, 520);
      }, a ? 360 : 0);
    }
    gesten(mitte, { links: gelesen, rechts: zurueck, tipp: () => { if (k && k.isConnected) silbenLicht(k); } });
    szene.addEventListener('touchstart', (e) => { if (e.cancelable && !e.target.closest('button')) e.preventDefault(); }, { passive: false });
    hoere(document, 'keydown', (e) => {
      if (e.target.closest?.('button') && e.key === ' ') return;
      if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); gelesen(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); zurueck(); }
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(passen); ro.observe(mitte); _A.abbau.push(() => ro.disconnect()); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(passen);
    if (karten.length) { standZeigen(); zeige(1); } else { standZeigen(); weiterLesen(); }
  }

  wiederholen = sanft(wiederholen, 'beiTipp');
  return { wiederholen };
}
