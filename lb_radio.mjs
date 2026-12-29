import LB from './lb_schrift.mjs';
import './lb_bilder.mjs';
import LAUTBUCH_FOLGE, { serienZiel } from './lb_folge.mjs';
import { ruhig } from './lb_bewegung.mjs';
import { knopf, langDruck } from './lb_knopf.mjs';
import { lies, schreib, einst, einstSpeichern } from './lb_speicher.mjs';
import { ton, schleife, sprich, schweig, hoerModus, worteLaden, vorladen, stimmPegel } from './lb_ton.mjs';
import WOERTER from './lb_radio_daten.mjs';
import { radioGross, radioDing } from './lb_radio_bild.mjs';
import { platte, dingFeld, ruhen } from './lb_platte.mjs';
import { gibTon, lohnRahmen, objekt, radioFrei } from './lb_fertig.mjs';
import { hauptRegie, passend, haltePassend } from './lb_bilderspiel.mjs';
const { el, faerbe, mische } = LB;

export const RADIO_KEY = 'lautbuch.radio.v1';
const stand = () => objekt(lies(RADIO_KEY, {}));
const merke = (ort, f) => { const s = stand(); s[ort] = Object.assign(s[ort] || {}, f); schreib(RADIO_KEY, s); };
const istVokal = (teil) => LAUTBUCH_FOLGE.FOLGE.some(f => f.teil === teil.id && f.art === 'vokal');
const hatAufnahmen = (teil) => !!(teil && WOERTER[teil.id]);
export const radioDa = (teil) => hatAufnahmen(teil) && !istVokal(teil);
export const radioImZimmer = (teil) => radioDa(teil) || !!(teil && radioFrei() && istVokal(teil));
export const radioLicht = (teil) => { const s = stand()[teil.id] || {}; return s.gold || (s.s1 && s.s2) ? 'gold' : s.besucht ? '' : 'jetzt'; };
export { radioDing };
const woerterVon = (teil) => WOERTER[teil.id] || [...new Map([...teil.level.flatMap(l => (l.woerter || []).flat()), ...LB.bildPool(teil)].map(w => [LB.bildSchluessel(w), [LB.bildSchluessel(w), w, 0]])).values()];

export function zeichenVon(silben) {
  const teile = silben.split('-'), roh = LAUTBUCH_FOLGE.zerlege(silben), aus = [];
  let s = 0, rest = teile[0].length;
  for (const t of roh) {
    while (rest <= 0 && s < teile.length - 1) { s++; rest = teile[s].length; }
    const vor = aus[aus.length - 1];
    if (vor && vor.s === s && vor.t.toLowerCase() === 'c' && t.toLowerCase() === 'k') vor.t += t; else aus.push({ t, s });
    rest -= t.length;
  }
  return aus;
}
export const schnitteVon = (silben) => { const z = zeichenVon(silben), r = []; for (let i = 0; i + 1 < z.length; i++) if (z[i].s !== z[i + 1].s) r.push(i); return r; };
export const gleich = (a, b) => a.length === b.length && [...a].sort((x, y) => x - y).every((x, i) => x === [...b].sort((p, q) => p - q)[i]);
export const form = (t) => einst.schreibung === 'gross' ? LB.gross(t) : t;

export const tonGeht = () => !!(window.AudioContext ||  (window).webkitAudioContext);
export const stimme = () => einst.stimme === 'mia' ? 'mia' : 'leo';
export function hoerKnopf(tu, lang) { const k = knopf('r-hoeren', svgVon('0 0 64 64', LAUTSPRECHER, 'r-hoeren-bild'), tu, 'hören'); langDruck(k, lang); return k; }
export function stimmenWahl(danach) {
  const wer = el('div', 'r-stimmen'); wer.setAttribute('role', 'group'); wer.setAttribute('aria-label', 'Wer spricht?');
  const ks = [['leo', 'Leo'], ['mia', 'Mia']].map(([id, name]) => { const k = knopf('r-stimme', form(name), () => { einst.stimme = id; einstSpeichern(); zeigen(); danach(); }, name + ' spricht'); k.dataset.stimme = id; wer.append(k); return k; });
  const zeigen = () => ks.forEach(k => { const an = k.dataset.stimme === stimme(); k.classList.toggle('hier', an); k.setAttribute('aria-pressed', String(an)); });
  zeigen(); return wer;
}
export function boegenLegen(o) {
  const reihe = el('div', 'r-bogenreihe'); let gelegt =  ([]), zu = false;
  const stapel = knopf('r-stapel', [0, 1, 2].map(i => { const k = el('span', 'r-stapel-blatt s' + i); k.append(bogenSvg('r-bogen-gezeichnet wachse')); return k; }), () => {
    if (zu || !o.darf() || gelegt.length >= 4) return;
    const g = knopf('r-leer', [bogenSvg('r-bogen-gezeichnet'), el('span', 'r-bogen-text')], () => {
      if (zu || /fest|gold|asche/.test(g.className)) return;
      gelegt.splice(gelegt.indexOf(g), 1); g.remove(); ton('kachel_weg'); o.stand(gelegt.length);
    }, 'Bogen wegnehmen');
    g.addEventListener('click', (e) => { if (g.classList.contains('fest')) e.stopImmediatePropagation(); }, true);
    reihe.append(g); gelegt.push(g); ton('bogen_setzt'); o.stand(gelegt.length);
    requestAnimationFrame(() =>  (g.querySelector('.r-bogen-gezeichnet')).classList.add('wachse'));
  }, 'einen Bogen nehmen');
  return { reihe, stapel, get gelegt() { return gelegt; }, sperre(an) { zu = an; ruhen(stapel, an); },
     leeren() { reihe.replaceChildren(); gelegt = []; } };
}
export function vorlesenZeigen(box, silben) { box.querySelectorAll('.r-vorlesen').forEach(x => x.remove()); const k = el('div', 'r-vorlesen', el('span', null, silben.replace(/-/g, ''))); box.append(k); setTimeout(() => k.remove(), 2600); }
export const tonHinweis = () => { const h = el('p', 'r-hinweis', 'Hier fehlt der Ton. Die Begleitung drückt lange auf den Lautsprecher und liest das Wort vor.'); return h; };
export function funken(tuch, blatt) {
  if (ruhig()) return; const p = tuch.getBoundingClientRect(), b = blatt.getBoundingClientRect(), n = 14;
  for (let i = 0; i < n; i++) {
    const f = el('i', 'r-funke' + (i % 3 === 0 ? ' gross' : '')); f.style.left = b.left - p.left + b.width * (.08 + .84 * (i + .5) / n) + 'px'; f.style.top = b.top - p.top + b.height * .45 + 'px'; tuch.append(f);
    const dx = (i + .5 - n / 2) * 9 + (Math.random() - .5) * 40, dy = -50 - Math.random() * 70;
    f.animate([{ translate: '0 0', scale: .3, opacity: 0 }, { opacity: 1, scale: 1, offset: .2 }, { translate: `${dx}px ${dy}px`, scale: 1, opacity: 1, offset: .6 }, { translate: `${dx * 1.25}px ${dy + 46}px`, scale: .2, opacity: 0 }], { duration: 1000 + Math.random() * 400, delay: Math.random() * 160, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
    setTimeout(() => f.remove(), 1700);
  }
}
export function huepfen(teile, dauer) {
  if (ruhig() || !teile.length) return 0; const takt = Math.max(190, Math.min(420, (dauer || 340 * teile.length) / teile.length));
  teile.forEach((e, i) => e.animate([{ translate: '0 0', scale: '1 1' }, { translate: '0 2px', scale: '1.05 .92', offset: .18 }, { translate: '0 -20px', scale: '.97 1.06', offset: .5 }, { translate: '0 0', scale: '1.05 .94', offset: .8 }, { translate: '0 0', scale: '1 1' }], { duration: 460, delay: i * takt, easing: 'ease-out' }));
  return takt;
}

export const radioTor = { auf: ( _teil) => {} };

export function radioModul(_A) {
  const { leer, ortZu, ortChip, main, oben, sanft } = _A;

  function radio(teil, opt = {}) {
    leer();
    merke(teil.id, { besucht: true });
    const kopf = el('div', 'kruemel'); kopf.append(ortChip(ortZu(teil, 'boss'), null), el('span', 'krume', '›'), el('span', 'lektion-titel', 'Radio')); oben.append(kopf);
    const ort = teil.id, liste = woerterVon(teil), klingt = hatAufnahmen(teil), ZIEL = serienZiel(ort);
    if (klingt) worteLaden(ort);
    vorladen('radio_an', 'radio_sucht', 'radio_da', 'radio_aus', 'bogen_setzt', 'kachel_tipp', 'kachel_weg');

    let weg = false, sucht =  (null), stufe = klingt && opt.stufe === 2 ? 2 : 1, beutel = [], wortJetzt =  (null), fehlerHier = false, gehoert = false, geloest =  (null), punkte = 0, gesichert = false, tonFehlt = !klingt || !tonGeht();
    const uhren = new Set();
    const nach = (fn, ms) => { const u = window.setTimeout(() => { uhren.delete(u); if (!weg) fn(); }, ruhig() ? Math.min(ms, 200) : ms); uhren.add(u); return u; };
    const sag = async (w) => { if (weg || !klingt) return 0; const s = stufe, d = await sprich(ort, w[0], stimme()); if (weg || stufe !== s || wortJetzt !== w) { schweig(); return 0; } if (!d) ohneTon(); else if (!ruhig()) mitSchwingen(w, d); return d; };
    _A.abbau.push(() => { weg = true; uhren.forEach(clearTimeout); uhren.clear(); if (sucht) sucht(); schweig(); hoerModus(false); });

    const bild = radioGross(), radioBox = dingFeld(bild); radioBox.classList.add('r-radio');
    let schwingt = 0;
    async function mitSchwingen(w, dauer) {
      const ich = ++schwingt, t0 = performance.now(); let welle = 0, g = 0, hoch = 0, vor = t0;
      bild.classList.add('spricht');
      const takt = (t) => {
        if (weg || ich !== schwingt) return; const dt = Math.min(50, t - vor); vor = t;
        g += (stimmPegel() - g) * (1 - Math.exp(-dt / 120)); hoch = Math.max(hoch, g);
        const u2 = Math.min(1, (t - t0) / Math.max(300, dauer)), form = Math.sin(Math.PI * u2);
        const v = Math.min(1, hoch * 1.6) * form; bild.style.setProperty('--pegel', v.toFixed(3));
        if (v > .12 && t - welle > 200) { welle = t; const b = bogenSvg('r-welle'); radioBox.append(b); b.addEventListener('animationend', () => b.remove()); }
        if (t - t0 < Math.max(300, dauer) + 60) requestAnimationFrame(takt); else { bild.classList.remove('spricht'); bild.style.removeProperty('--pegel'); }
      };
      requestAnimationFrame(takt);
    }
    function ausDemRadio(teile) {
      if (ruhig()) return; const q = bild.getBoundingClientRect(), qx = q.left + q.width / 2, qy = q.top + q.height * .38;
      teile.forEach((e, i) => { const r = e.getBoundingClientRect(); e.animate([{ translate: `${qx - r.left - r.width / 2}px ${qy - r.top - r.height / 2}px`, scale: .25, opacity: 0 }, { opacity: 1, offset: .3 }, { translate: '0 0', scale: 1, opacity: 1 }], { duration: 620, delay: i * 120, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); });
    }
    const hoerenK = hoerKnopf(() => hoeren(), () => { if (tonFehlt && wortJetzt && stufe === 2) vorlesenZeigen(T.tuch, wortJetzt[1]); else hoeren(); });
    const radioK = knopf('r-radio-k', [], () => { if (klingt) hoeren(); }); radioK.tabIndex = -1; radioK.setAttribute('aria-hidden', 'true'); radioBox.append(radioK);
    const boegen = boegenLegen({ darf: () => phase === 'hoeren', stand: (n) => { passend(box); H.wach(!!n); } });
    const chip =  (kopf.querySelector('.ort-chip')), ortBild = chip && chip.querySelector('svg, img');
    const zumOrt = knopf('pl-nebenknopf mit-bild at-zumort', [...(ortBild ? [ortBild.cloneNode(true)] : []), el('span', 'pl-wort', 'zum Ort')], () => { if (chip) chip.click(); }, 'zum Ort');
    const box = el('div', 'at-box'), lohn = lohnRahmen({ ton: klingt });
    const T = platte({ bereich: 'radio', ort: 'radio', klasse: 'r-raum', auswahl: [{ id: '1', zeichen: 'schneiden', wort: 'schneiden' }, { id: '2', zeichen: 'boegen', wort: 'Bögen legen' }], wahl: String(stufe),
      beiWahl: (id) => { if (+id !== stufe) beginne(+id); }, serie: { ziel: ZIEL }, links: [radioBox, ...(klingt ? [stimmenWahl(() => nochmalHoeren())] : [])], mitte: box, rechts: [lohn.el], extra: klingt ? [hoerenK] : [], haupt: { wort: 'Prüfen', tu: () => urteil(), ruht: true } });
    if (!klingt) ruhen( (T.wahlFeld.querySelector('[data-wahl="2"]')), true);
    const H = hauptRegie(T, (f) => _A.abbau.push(f)); main.append(T.el); haltePassend(box, (f) => _A.abbau.push(f));
    const punktEl =  ([...T.el.querySelectorAll('.pl-punkt')]);

    let phase = '', urteil = () => {}, blatt =  (el('div', 'at-in'));
    const zustand = (p) => {
      phase = T.el.dataset.phase = p; hoerenK.classList.toggle('jetzt', p === 'aus');
      hoerenK.setAttribute('aria-label', p === 'aus' || (p === 'sehen' && !gehoert) ? 'hören' : 'noch einmal hören');
    };
    const legeBlatt = (cls, ...teile) => { blatt = el('div', 'at-in ' + cls); blatt.append(...teile); box.replaceChildren(blatt); passend(box); if (!ruhig() && teile.length) blatt.animate([{ translate: '-38% 10%', scale: .35, rotate: '-5deg', opacity: 0 }, { opacity: 1, offset: .6 }, { translate: '0 0', scale: 1, rotate: '0deg', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
    function ohneTon() { tonFehlt = true; T.el.classList.add('ohne-ton'); if (stufe === 2 && !blatt.querySelector('.r-hinweis')) { blatt.prepend(tonHinweis()); passend(box); } }

    function ziehe() {
      if (beutel.length) return beutel.pop();
      const da = stufe === 2 ? liste.filter(w => w[1].split('-').length <= 4) : liste;
      const mehr = mische(da.filter(w => w[1].includes('-'))), eins = mische(da.filter(w => !w[1].includes('-')));
      const halt = mehr.findIndex(w => w[2]); if (halt > 4) mehr.unshift(mehr.splice(halt, 1)[0]);
      beutel = mische([...mehr.slice(0, 5), ...eins.slice(0, 3)]);
      if (beutel.length > 1 && beutel[beutel.length - 1] === wortJetzt) beutel.unshift(beutel.pop());
      return beutel.pop();
    }
    const goldStufe = (n) => !!(stand()[ort] || {})['s' + n];
    const zeichnen = () => { T.serie(goldStufe(stufe) ? ZIEL : punkte, goldStufe(stufe)); T.golden(goldStufe(stufe) || !!geloest); T.reiterGold((id) => goldStufe(id)); };
    function amFehler() { fehlerHier = true; if (!gesichert && punkte) { punkte = 0; merke(ort, { ['p' + stufe]: 0 }); zeichnen(); } }
    const pruefenRuht = (ruht) => H.setze('Prüfen', () => urteil(), !ruht);
    const reste = () => T.el.querySelectorAll('.r-licht, .r-melodie, .r-funke, .r-welle').forEach(x => x.remove());
    function beginne(n) {
      stufe = n; beutel = []; uhren.forEach(clearTimeout); uhren.clear(); if (sucht) { sucht(); sucht = null; } schweig(); reste(); T.waehle(String(n)); T.el.dataset.stufe = String(n);
      gesichert = goldStufe(n); punkte = gesichert ? 0 : Math.min(ZIEL - 1, (stand()[ort] || {})['p' + n] | 0); hoerModus(true); bild.classList.remove('an');
      naechstes(true);
    }
    function naechstes(frisch = false) {
      fehlerHier = false; geloest = null; wortJetzt = ziehe(); lohn.leer(); zeichnen(); pruefenRuht(true); T.neben(...(stufe === 2 ? [boegen.stapel] : [])); boegen.sperre(true);
      if (stufe === 1) { wortSehen(); return; }
      boegen.leeren(); legeBlatt('r-blatt'); if (tonFehlt) ohneTon(); zustand('aus'); if (!frisch) senderSuchen();
    }
    function verbuche(w) {
      const zaehlt = !fehlerHier && !gesichert; let voll = false; gibTon(w[1]);
      if (zaehlt) { punkte++; if (punkte >= ZIEL) { voll = gesichert = true; merke(ort, { ['s' + stufe]: true, ['p' + stufe]: 0, ...(klingt ? {} : { gold: true }) }); } else merke(ort, { ['p' + stufe]: punkte }); }
      return { zaehlt, voll };
    }
    function geschafft(w, { zaehlt, voll }) {
      geloest = w; zustand('geloest'); lohn.zeige(teil, w[1]); blatt.classList.add('geloest');
      if (zaehlt) {
        if (!voll) lichtFlug(); else { ton('stern'); punktEl.forEach((p, i) => { if (!ruhig()) p.animate([{ scale: 1 }, { scale: 1.9 }, { scale: 1 }], { duration: 420, delay: i * 90, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }); }
      }
      if (voll || !zaehlt || ruhig()) zeichnen(); else T.golden(true);
      funken(T.tuch, blatt); jubel(w); if (voll) T.neben(zumOrt);
      H.setze(voll ? 'Weiter üben' : 'weiter', () => { schweig(); zustand('suchen'); einziehen(() => naechstes()); }, true);
    }

    async function jubel(w) {
      const d = (await sag(w)) || 0, teile = [...blatt.querySelectorAll('.r-fertig .silbe, .r-leer')]; if (weg || ruhig() || geloest !== w) return;
      const takt = huepfen(teile, d); if (!takt) return;
      radioBox.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: Math.max(700, takt * teile.length + 300), easing: 'ease-in-out' });
      const lied = melodie(); radioBox.append(lied); nach(() => lied.remove(), 2600);
    }
    function lichtFlug() {
      const p = punktEl[punkte - 1]; if (ruhig() || !p) return;
      const a = blatt.getBoundingClientRect(), z = p.getBoundingClientRect(), g = T.el.getBoundingClientRect(), l = el('i', 'r-licht'); T.el.append(l);
      const x0 = a.left - g.left + a.width / 2, y0 = a.top - g.top + a.height * .4, x1 = z.left - g.left + z.width / 2, y1 = z.top - g.top + z.height / 2;
      l.animate([{ translate: `${x0}px ${y0}px`, scale: .4, opacity: 0 }, { translate: `${x0 + (x1 - x0) * .3 + 46}px ${y0 + (y1 - y0) * .5}px`, scale: 1.4, opacity: 1, offset: .5 }, { translate: `${x1}px ${y1}px`, scale: .7, opacity: 1 }], { duration: 560, easing: 'ease-in-out' });
      nach(() => { l.remove(); zeichnen(); p.animate([{ scale: 1 }, { scale: 2.1 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, 540);
    }
    function einziehen(fn) {
      if (ruhig()) { fn(); return; }
      const r = bild.getBoundingClientRect(), b = blatt.getBoundingClientRect(); ton('bogen_setzt', { laut: .5 });
      blatt.animate([{ translate: '0 0', scale: 1, rotate: '0deg', opacity: 1 }, { opacity: 1, offset: .7 }, { translate: `${r.left + r.width / 2 - b.left - b.width / 2}px ${r.top + r.height * .4 - b.top - b.height / 2}px`, scale: .12, rotate: '-8deg', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
      radioBox.animate([{ scale: '1 1' }, { scale: '1.06 .95' }, { scale: '.98 1.03' }, { scale: '1 1' }], { duration: 360, delay: 360, easing: 'ease-out' });
      nach(fn, 430);
    }
    box.addEventListener('click', () => { if (geloest) { schweig(); jubel(geloest); } });

    function wortSehen() {
      const w = wortJetzt, z = zeichenVon(w[1]); gehoert = false; zustand('sehen');
      const streifen = el('div', 'r-streifen'), unter = el('div', 'r-boegen'); streifen.dataset.wort = w[1];
      z.forEach((c, i) => {
        streifen.append(el('span', 'r-zeichen', faerbe(form(c.t), z.slice(0, i).map(x => x.t).join(''))));
        if (i + 1 < z.length) {
          const l = knopf('r-luecke', el('i', 'r-schnitt'), () => { if (streifen.classList.contains('fertig')) return; l.classList.toggle('geschnitten'); passend(box); ton('kachel_tipp', { laut: .6 }); }, 'hier schneiden');
          l.dataset.i = String(i); streifen.append(l);
        }
      });
      legeBlatt('r-blatt', streifen, unter); pruefenRuht(false);
      urteil = () => {
        const gesetzt = [...streifen.querySelectorAll('.r-luecke.geschnitten')].map(l => +( (l).dataset.i));
        streifen.classList.add('fertig');
        const teile = []; let von = 0; for (const i of [...gesetzt].sort((a, b) => a - b)) { teile.push([von, i]); von = i + 1; } teile.push([von, z.length - 1]);
        const richtig = gleich(gesetzt, schnitteVon(w[1]));
        boegenUnter(streifen, unter, teile, richtig ? 'gold' : 'asche');
        if (richtig) { const buch = verbuche(w); nach(() => { blatt.replaceChildren(fertigWort(w)); passend(box); bild.classList.toggle('an', klingt); geschafft(w, buch); }, 1100); }
        else { amFehler(); nach(() => { unter.replaceChildren(); streifen.querySelectorAll('.geschnitten').forEach(l => l.classList.remove('geschnitten')); streifen.classList.remove('fertig'); passend(box); pruefenRuht(false); vorsagen(w); }, 1300); }
      };
    }
    function vorsagen(w) { if (tonFehlt) return; bild.classList.add('an'); gehoert = true; if (phase === 'sehen') zustand('sehen'); schweig(); sag(w); }
    function boegenUnter(streifen, unter, teile, art) {
      unter.replaceChildren(); const r0 = unter.getBoundingClientRect(), zs = streifen.querySelectorAll('.r-zeichen');
      teile.forEach(([a, b], k) => {
        const ra = zs[a].getBoundingClientRect(), rb = zs[b].getBoundingClientRect(), g = bogenSvg('r-bogen-gezeichnet ' + art);
        g.style.left = (ra.left - r0.left) + 'px'; g.style.width = Math.max(24, rb.right - ra.left) + 'px'; unter.append(g); nach(() => { g.classList.add('wachse'); ton('bogen_setzt'); }, 120 + k * 260);
      });
    }
    const fertigWort = (w) => { const b = el('div', 'r-fertig'); b.append(LB.wort(form(w[1]))); return b; };

    function hoeren() {
      if (phase === 'hoeren' || phase === 'geloest') { nochmalHoeren(); return; }
      if (phase === 'sehen') { const w = wortJetzt; if (bild.classList.contains('an') || ruhig()) vorsagen(w); else { ton('radio_an'); bild.classList.add('an'); nach(() => { if (wortJetzt === w && phase === 'sehen') vorsagen(w); }, 320); } return; }
      if (phase === 'aus') { ton('radio_an'); bild.classList.add('an'); hoerModus(true); zustand('geht_an'); nach(senderSuchen, 320); }
    }
    function senderSuchen() {
      zustand('suchen'); bild.classList.add('an'); const von = bild.nadel(), bis = (0.15 + Math.random() * 0.7 + von) % 1, dauer = ruhig() ? 0 : 900;
      if (dauer) {
        sucht = schleife('radio_sucht', { laut: .7 });
        const t0 = performance.now(); const takt = (t) => { if (weg) return; const u = Math.min(1, (t - t0) / dauer), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; bild.setzeNadel(von + (bis - von) * e + Math.sin(u * 18) * .015 * (1 - u)); if (u < 1) requestAnimationFrame(takt); }; requestAnimationFrame(takt);
      } else bild.setzeNadel(bis);
      nach(() => { if (sucht) { sucht(); sucht = null; } ton('radio_da'); nach(wortHoeren, 260); }, dauer);
    }
    function nochmalHoeren() { if (geloest) { schweig(); jubel(geloest); } else if (phase === 'hoeren' || (phase === 'sehen' && gehoert)) { schweig(); sag(wortJetzt); } }
    function wortHoeren() {
      const w = wortJetzt; zustand('hoeren'); sag(w); boegen.leeren(); legeBlatt('r-blatt', ...(tonFehlt ? [tonHinweis()] : []), boegen.reihe); pruefenRuht(true); boegen.sperre(false);
      urteil = () => {
        const g = boegen.gelegt, silben = w[1].split('-'); boegen.sperre(true);
        if (g.length === silben.length) {
          const buch = verbuche(w); blatt.querySelectorAll('.r-hinweis').forEach(x => x.remove()); const texte = g.map((x, i) => { x.classList.add('gold'); const t =  (x.querySelector('.r-bogen-text')); t.append(faerbe(form(silben[i]), silben.slice(0, i).join(''))); return t; });
          passend(box); ausDemRadio(texte); nach(() => geschafft(w, buch), 640);
        } else { amFehler(); g.forEach(x => x.classList.add('asche')); nach(() => { boegen.leeren(); boegen.sperre(false); passend(box); sag(w); }, 1100); }
      };
    }

    beginne(stufe);
    if ( (window).LB_PROBE)  (window).LB_RADIO = { get w() { return wortJetzt; }, get punkte() { return punkte; }, get stufe() { return stufe; }, get phase() { return phase; }, liste, setze(w) { uhren.forEach(clearTimeout); uhren.clear(); if (sucht) { sucht(); sucht = null; } beutel = [w]; naechstes(); }, lege(w) { beutel.push(w); } };
  }

  radio = sanft(radio, 'beiTipp'); radioTor.auf = (teil) => radio(teil);
  return { radio };
}

const NS = 'http://www.w3.org/2000/svg';
export const svgVon = (vb, inner, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); s.innerHTML = inner; return s; };
const LAUTSPRECHER = '<path d="M8 25h11l15-12v38L19 39H8z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M42 23q7 9 0 18M50 16q13 16 0 32" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>';
const BOGEN = '<path d="M4 6Q50 46 96 6" fill="none" stroke-width="7" stroke-linecap="round" pathLength="100"/>';
export function bogenSvg(cls) { const s = svgVon('0 0 100 34', BOGEN, cls); s.setAttribute('preserveAspectRatio', 'none'); return s; }
function melodie() {
  const m = document.createElement('div'); m.className = 'r-melodie'; m.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 7; i++) { const n = svgVon('0 0 24 30', i % 3 === 2 ? '<path d="M8 22V6l12-3v16" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="5.5" cy="22" r="4" fill="currentColor"/><circle cx="17.5" cy="19" r="4" fill="currentColor"/>' : '<path d="M12 22V4c3 2 7 3 8 8" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="8.5" cy="22" r="4.2" fill="currentColor"/>', 'r-note n' + i); m.append(n); }
  return m;
}
