import LB from './lb_schrift.mjs';
import './lb_bilder.mjs';
import LAUTBUCH_FOLGE, { serienZiel } from './lb_folge.mjs';
import WELT from './lb_welt.mjs';
import WEG from './lb_weg.mjs';
import { ruhig, anim, kommt, geht } from './lb_bewegung.mjs';
import { knopf, ziehbar } from './lb_knopf.mjs';
import { licht } from './lb_speicher.mjs';
import { ton, sprich, schweig, hoerModus, worteLaden, vorladen } from './lb_ton.mjs';
import { platte, dingFeld, nebenKnopf } from './lb_platte.mjs';
import { aufnahme, fertigStand, gibSchild, hatBild, hatSchild, hatTon, lohnRahmen, ortMerken, ortStand, ortStufen, platzMerken, platzStand, schreibplatzFrei, weitester } from './lb_fertig.mjs';
import { fliege, gleiteZurueck, hauptRegie, passend, haltePassend } from './lb_bilderspiel.mjs';
import { bilderTor } from './lb_bilderfeld.mjs';
import { boegenLegen, funken, hoerKnopf, huepfen, radioDing, radioTor, stimme, stimmenWahl, tonGeht, tonHinweis, vorlesenZeigen, zeichenVon } from './lb_radio.mjs';
const { el, faerbe, mische, bild, bildSchluessel, bildPool } = LB;
const TEILE =  (window).LAUTBUCH_TEILE, FOLGE = LAUTBUCH_FOLGE.FOLGE, TASTEN = LAUTBUCH_FOLGE.TASTEN.flat(), { zerlege, AEHNLICH } = LAUTBUCH_FOLGE;

export function vorrat(stufe, nur = null) {
  const s = fertigStand(), aus =  ([]), da = new Set();
  FOLGE.forEach((f, ort) => {
    const teil = TEILE[f.teil]; if (!teil || (nur && teil !== nur)) return;
    for (const w of bildPool(teil)) {
      if (!hatBild(teil, w)) continue;
      if (stufe === 3 && !hatTon(teil, w, s)) continue;
      const k = bildSchluessel(w); if (da.has(k)) continue; da.add(k);
      aus.push({ w, teil, ort, lang: zerlege(w).length, neu: !hatSchild(teil, w, s), ton: stufe === 3 ? aufnahme(teil, w) : null });
    }
  });
  const schritt = (x) => x.lang <= 4 ? 0 : x.lang <= 6 ? 1 : 2;
  return aus.sort((a, b) => schritt(a) - schritt(b) || a.ort - b.ort || a.lang - b.lang);
}
export function ziehe(stufe, zuletzt, nur = null) {
  const alle = vorrat(stufe, nur); if (!alle.length) return null;
  const abstand = Math.min(3, alle.length - 1), frisch = alle.filter(x => !(abstand ? zuletzt.slice(-abstand) : []).includes(x.w)), neu = frisch.filter(x => x.neu);
  const topf = neu.length ? neu.slice(0, 5) : frisch; return topf[Math.floor(Math.random() * topf.length)];
}
export function orteZurWahl() {
  return FOLGE.map(f => TEILE[f.teil]).filter((t, i, l) => t && l.indexOf(t) === i && licht[t.id].boss && bildPool(t).length).map(teil => (
    { teil, ort: WEG.teile.find(x => (x.teil || x.id) === teil.id) || null, stufen: ortStufen(teil).map(n => ortStand(teil.id, n).gold), leer: !bildPool(teil).some(w => hatBild(teil, w)) }));
}
const freieLaute = () => { const f = new Set(); for (const z of WELT.zonen) for (const l of z.laute) if (WELT.stand(l, licht) !== 'nebel') f.add(l.k); return f; };
const gross = (g) => g[0].toUpperCase() + g.slice(1);
export function kachelnFuer(stufe, ziel) {
  if (stufe === 1) { let k = mische(ziel.slice()); for (let i = 0; i < 9 && k.join('|') === ziel.join('|'); i++) k = mische(ziel.slice()); return k.map(t => ({ t, b: 'rest' })); }
  const frei = freieLaute(), g0 = ziel[0].toLowerCase(), art = (g) => /^([aeiouäöü]|ie|ei|ai|au|eu|äu)$/.test(g), ord = (g) => { const i = TASTEN.indexOf(g); return i < 0 ? 99 : i; };
  const nah = (AEHNLICH[g0] || []).filter(x => frei.has(x) && x !== g0), andere = TASTEN.filter(k => frei.has(k) && k !== g0 && art(k) === art(g0)), sonst = TASTEN.filter(k => frei.has(k) && k !== g0);
  const aehn = nah.length ? mische(nah.slice(0, 2))[0] : mische(andere.length ? andere : sonst.length ? sonst : ['a', 'o'].filter(k => k !== g0))[0];
  const brauch = ziel.slice(1).map(g => g.toLowerCase()), mehr = mische(TASTEN.filter(k => frei.has(k) && !brauch.includes(k))).slice(0, 3);
  return [...mische([gross(g0), g0, gross(aehn), aehn]).map(t => ({ t, b:  ('anfang') })), ...[...brauch, ...mehr].sort((a, b) => ord(a) - ord(b)).map(t => ({ t, b:  ('rest') }))];
}

function setzkasten({ silben, stufe, stand }) {
  const ziel = silben.flat(), gewicht = ziel.reduce((n, g) => n + [1, 1.24, 1.62][Math.min(3, g.length) - 1], 0), felder =  ([]), heim = new Map(), kacheln =  ([]); let fest = false;
  const breite = (g) => ' g' + Math.min(3, g.length);
  const gruppen = silben.map(s => { const box = el('div', 'sr-silbe'); for (const g of s) { const f = el('span', 'sr-feld' + breite(g) + (stufe > 1 && !felder.length ? ' anfang' : '')); felder.push(f); box.append(f); } return box; });
  const passtIn = (c, f) => stufe === 1 || (c.dataset.b === 'anfang') === (f === felder[0]), imFeld = (c) => felder.includes(c.parentElement), inhalt = (f) =>  (f.firstElementChild);
  const melde = () => { felder.forEach(f => f.classList.toggle('voll', !!inhalt(f))); heim.forEach((p, c) => p.classList.toggle('leer', c.parentElement !== p)); stand(!fest && felder.every(inhalt)); };
  const nachHause = (c) => { const p = fliege(c, heim.get(c)); melde(); return p; };
  const setzen = (c, f) => {
    const alt = inhalt(f), von = imFeld(c) ? c.parentElement : null; if (alt === c) { gleiteZurueck(c); return; }
    if (alt) fliege(alt, von || heim.get(alt));
    fliege(c, f); ton('kachel_tipp'); melde();
  };
  const tippe = (c) => {
    if (fest) return; if (imFeld(c)) { ton('kachel_weg'); nachHause(c); return; }
    const f = felder.find(x => !inhalt(x) && passtIn(c, x)); if (f) { setzen(c, f); return; }
    if (!ruhig()) anim(c, [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 220 });
  };
  const sperre = (an) => { fest = an; kacheln.forEach(c => c.classList.toggle('fest', an)); };
  const abgelegt = (c, unter) => { const f = unter && unter.closest('.sr-feld'); if (fest) gleiteZurueck(c); else if (f && felder.includes(f) && passtIn(c, f)) setzen(c, f); else if (imFeld(c)) { ton('kachel_weg'); nachHause(c); } else gleiteZurueck(c); };
  const kasten = el('div', 'sr-kasten'), bereiche = { anfang: el('div', 'sr-reihe anfang'), rest: el('div', 'sr-reihe') };
  bereiche.anfang.setAttribute('role', 'group'); bereiche.anfang.setAttribute('aria-label', 'Anfangsbuchstabe'); bereiche.rest.setAttribute('role', 'group'); bereiche.rest.setAttribute('aria-label', stufe > 1 ? 'weitere Buchstaben' : 'Buchstaben');
  for (const { t, b } of kachelnFuer(stufe, ziel)) {
    const p = el('span', 'sr-platz' + breite(t)), c = el('span', 'sr-kachel' + (b === 'anfang' ? ' anfang' : ''), faerbe(t)); c.dataset.t = t; c.dataset.b = b;
    c.setAttribute('role', 'button'); c.setAttribute('aria-label', (t === t.toLowerCase() ? 'klein ' : 'groß ') + t.toLowerCase()); p.append(c); heim.set(c, p); kacheln.push(c); ziehbar(c, tippe, abgelegt); bereiche[b].append(p);
  }
  kasten.append(...(stufe > 1 ? [bereiche.anfang] : []), bereiche.rest);
  return { gruppen, felder, kasten, melde, gewicht,
    richtig: () => felder.every((f, i) => { const c = inhalt(f); return !!c && c.dataset.t === (i && stufe > 1 ? ziel[i].toLowerCase() : ziel[i]); }),
    gold() { sperre(true); felder.forEach(f => f.classList.add('gold')); kasten.classList.add('fertig'); stand(false); },
    asche(danach) {
      sperre(true); stand(false); felder.forEach(f => f.classList.add('asche'));
      setTimeout(() => {
        if (!felder[0].isConnected) return; ton('kachel_weg'); if (danach) danach();
        Promise.all(kacheln.filter(imFeld).map(c => fliege(c, heim.get(c)))).then(() => { felder.forEach(f => f.classList.remove('asche')); sperre(false); melde(); });
      }, ruhig() ? 200 : 900);
    } };
}

export function schreibenModul(_A) {
  const { leer, main, oben, sanft } = _A;
  let stufe = 1;

  const zeichenBild = (o) => { const z = el('span', 'sr-ort-zeichen'); z.append(faerbe(o.ort && !o.ort.ziel ? o.ort.zeichen.join(' ').trim() || o.teil.zeichen || '' : o.teil.zeichen || '')); return [o.ort ? WEG.ortBild(o.ort.ort, 'klein', o.ort.voegel) : null, z].filter(Boolean); };
  const punkteVon = (stufen) => { const p = el('span', 'sr-punkte'); p.setAttribute('aria-hidden', 'true'); for (const g of stufen) p.append(el('i', g ? 'gold' : '')); return p; };
  const mischBild = () => svg(MISCHUNG, '0 0 120 96', 'sr-misch');

  function auswahl() {
    leer(); platzMerken({ besucht: true }); ton('pult_auf');
    const kopf = el('div', 'kruemel sr-kopf'); kopf.append(svg(HAUS, '0 0 230 226', 'sr-haus'), el('span', 'sr-titel', 'Schreiben')); oben.append(kopf);
    const box = el('div', 'at-box'), feld = el('div', 'at-in sr-orte'); feld.setAttribute('role', 'group'); feld.setAttribute('aria-label', 'Womit möchtest du schreiben?');
    for (const o of orteZurWahl()) { const fertig = o.stufen.every(Boolean), ohneBild = !fertig && o.leer, b = knopf('sr-ort' + (fertig ? ' gold' : ohneBild ? ' leer' : ''), [...zeichenBild(o), ohneBild ? el('span', 'sr-staffelei', WEG.dingBild('staffelei', 26)) : punkteVon(o.stufen)], () => auf(o), 'Schreiben ' + (o.teil.zeichen || 'Leuchtturm') + (fertig ? ', geschafft' : ohneBild ? ', zuerst Bilder sammeln' : '')); b.dataset.teil = o.teil.id; feld.append(b); }
    const alle = [1, 2, 3].map(n => platzStand(n).gold), m = knopf('sr-ort sr-mischung' + (alle.every(Boolean) ? ' gold' : ''), [mischBild(), el('span', 'sr-ort-wort', 'Mischung'), punkteVon(alle)], () => auf('mischung'), 'Mischung aus allen Orten'); m.dataset.teil = 'mischung'; feld.append(m);
    box.append(feld); main.append(platte({ bereich: 'schreiben', ort: 'schreiben', klasse: 'sr-auswahl', mitte: box }).el); haltePassend(box, (f) => _A.abbau.push(f)); passend(box);
  }

  function raum(wahl) {
    if (!wahl) { auswahl(); return; }
    leer(); const NUR = wahl === 'mischung' ? null : wahl.teil;
    const kopf = el('div', 'kruemel sr-kopf'), hier = el('span', 'sr-hier'); hier.append(...(wahl === 'mischung' ? [mischBild(), el('span', 'sr-ort-wort', 'Mischung')] : zeichenBild(wahl))); hier.dataset.teil = NUR ? NUR.id : 'mischung';
    kopf.append(knopf('ort-chip sr-hinauf', [svg(HAUS, '0 0 230 226', 'sr-haus'), el('span', 'sr-titel', 'Schreiben')], () => auf(), 'zur Auswahl'), el('span', 'krume', '›'), hier); oben.append(kopf);
    const ZIEL = serienZiel(NUR ? NUR.id : weitester() || 'ei');
    const standVon = (n) => NUR ? ortStand(NUR.id, n) : platzStand(n), merken = (f) => NUR ? ortMerken(NUR.id, f) : platzMerken(f);
    const box = el('div', 'at-box'), lohn = lohnRahmen({ schild: true }), zuletzt =  ([]), uhren = new Set();
    let weg = false, jetzt =  (null), fehlerHier = false, punkte = 0, gesichert = false, tonFehlt = !tonGeht(), phase = '', laufNr = 0, urteil = () => {}, blatt = el('div', 'at-in');
    const nach = (fn, ms) => { const u = window.setTimeout(() => { uhren.delete(u); if (!weg) fn(); }, ruhig() ? Math.min(ms, 200) : ms); uhren.add(u); };
    _A.abbau.push(() => { weg = true; uhren.forEach(clearTimeout); schweig(); hoerModus(false); });
    vorladen('bogen_setzt', 'kachel_tipp', 'kachel_weg', 'stern');

    const hoerenK = hoerKnopf(() => hoeren(), () => { if (tonFehlt && jetzt && jetzt.ton) vorlesenZeigen(T.tuch, jetzt.ton.silben); else hoeren(); });
    const boegen = boegenLegen({ darf: () => phase === 'boegen', stand: (n) => { passend(box); H.wach(!!n); } });
    const pult = dingFeld(svg(PULT, '0 0 320 300', 'sr-pult')), stimmen = stimmenWahl(() => { if (phase !== 'warten') sag(); });
    const T = platte({ bereich: 'schreiben', ort: 'schreiben', auswahl: [{ id: '1', zeichen: 'ordnen', wort: 'ordnen' }, { id: '2', zeichen: 'fremd', wort: 'mehr Buchstaben' }, { id: '3', zeichen: 'gehoer', wort: 'nach Gehör' }], wahl: String(stufe),
      beiWahl: (id) => { if (+id !== stufe) { stufe = +id; beginne(); } }, serie: { ziel: ZIEL }, links: [pult], mitte: box, rechts: [lohn.el], haupt: { wort: 'Prüfen', tu: () => urteil(), ruht: true } });
    const H = hauptRegie(T, (f) => _A.abbau.push(f)); main.append(T.el); haltePassend(box, (f) => _A.abbau.push(f));

    const zustand = (p) => { phase = T.el.dataset.phase = p; hoerenK.classList.toggle('jetzt', p === 'warten'); };
    const zeichnen = () => { T.serie(gesichert ? ZIEL : punkte, gesichert); T.golden(gesichert); T.reiterGold((id) => standVon(+id).gold); };
    const legeBlatt = (cls, ...teile) => { blatt = el('div', 'at-in ' + cls); blatt.append(...teile); box.replaceChildren(blatt); passend(box); kommt(blatt, 0, 16, 450); };
    const amFehler = () => { fehlerHier = true; if (!gesichert && punkte) { punkte = 0; merken({ ['p' + stufe]: 0 }); zeichnen(); } };
    const sag = async () => {
      const x = jetzt, s = stufe; if (weg || !x || !x.ton) return 0; const d = await sprich(x.ton.ort, x.ton.k, stimme()); if (weg || jetzt !== x || stufe !== s) { schweig(); return 0; }
      if (!d) { tonFehlt = true; if (phase === 'boegen' && !blatt.querySelector('.r-hinweis')) { blatt.prepend(tonHinweis()); passend(box); } } return d;
    };

    function beginne() {
      schweig(); uhren.forEach(clearTimeout); uhren.clear(); T.waehle(String(stufe)); T.el.dataset.stufe = String(stufe); hoerModus(stufe === 3);
      const s = standVon(stufe); gesichert = s.gold; punkte = s.gold ? 0 : Math.min(ZIEL - 1, s.punkte);
      T.links(pult, ...(stufe === 3 ? [stimmen] : [])); T.extra(...(stufe === 3 ? [hoerenK] : [])); naechstes(true);
    }
    function naechstes(frisch = false) {
      const ich = ++laufNr, alt =  (box.firstElementChild), los = () => { if (!weg && ich === laufNr) baue(frisch); };
      jetzt = null; H.wach(false); if (alt) geht(alt, -10, 280).then(los); else los();
    }
    function baue(frisch) {
      fehlerHier = false; jetzt = ziehe(stufe, zuletzt, NUR); lohn.leer(); zeichnen(); T.neben(); H.setze('Prüfen', () => urteil(), false);
      if (!jetzt) { leererPlatz(); return; }
      zuletzt.push(jetzt.w);
      if (stufe === 3) {
        boegen.leeren(); if (jetzt.ton) worteLaden(jetzt.ton.ort); T.neben(boegen.stapel); boegen.sperre(true);
        if (frisch) { box.replaceChildren(); zustand('warten'); } else boegenRunde(); return;
      }
      zustand('schreiben'); const ich = laufNr, k = setzkasten({ silben: jetzt.w.split('-').map(s => zerlege(s)), stufe, stand: (voll) => { if (ich === laufNr) H.wach(voll); } });
      const paar = el('div', 'sr-paar'), felder = el('div', 'sr-felder'); felder.append(...k.gruppen); paar.append(LB.weichEin(bild(bildSchluessel(jetzt.w), 'sr-bild')), felder);
      legeBlatt('sr-blatt stufe-' + stufe, paar, k.kasten); blatt.style.setProperty('--n', k.gewicht.toFixed(2)); passend(box); blatt.dataset.wort = jetzt.w; urteil = () => pruefe(k); k.melde();
    }
    function pruefe(k) {
      if (!k.richtig()) { amFehler(); k.asche(stufe === 3 ? sag : null); return; }
      k.gold(); const voll = verbuche(); nach(() => geschafft(k, voll), 320);
    }
    function verbuche() {
      gibSchild( (jetzt).w); if (fehlerHier || gesichert) return false;
      punkte++; if (punkte < ZIEL) { merken({ ['p' + stufe]: punkte }); return false; }
      gesichert = true; merken({ ['s' + stufe]: true, ['p' + stufe]: 0 }); return true;
    }
    function geschafft(k, voll) {
      const x =  (jetzt); zustand('geloest'); lohn.zeige(x.teil, x.w); if (voll) ton('stern');
      zeichnen(); T.golden(true); funken(T.tuch, blatt);
      if (stufe === 3) sag().then((d) => { if (!weg && jetzt === x) huepfen(k.gruppen.map((g) => g.closest('.r-leer') || g), d); }); else huepfen(k.gruppen, 0);
      if (gesichert) T.neben(nebenKnopf('andere Orte', () => auf(), svg(HAUS, '0 0 230 226', 'sr-haus'), 'sr-orte-knopf'));
      H.setze(voll ? 'Weiter üben' : 'weiter', () => { schweig(); naechstes(); }, true);
    }

    function hoeren() { if (phase === 'warten') { hoerModus(true); boegenRunde(); } else if (jetzt && jetzt.ton) { schweig(); sag(); } }
    function boegenRunde() {
      const x =  (jetzt); zustand('boegen'); boegen.sperre(false); legeBlatt('r-blatt', ...(tonFehlt ? [tonHinweis()] : []), boegen.reihe); blatt.dataset.wort = x.ton.silben; sag();
      urteil = () => {
        const g = boegen.gelegt, n = x.ton.silben.split('-').length; boegen.sperre(true);
        if (g.length !== n) { amFehler(); g.forEach(b => b.classList.add('asche')); nach(() => { boegen.leeren(); boegen.sperre(false); passend(box); sag(); }, 1100); return; }
        g.forEach(b => b.classList.add('fest')); T.neben(); blatt.querySelectorAll('.r-hinweis').forEach(h => h.remove());
        const z = zeichenVon(x.ton.silben), silben = Array.from({ length: n }, (_, i) => z.filter(c => c.s === i).map(c => c.t));
        const ich = laufNr, k = setzkasten({ silben, stufe, stand: (voll) => { if (ich === laufNr) H.wach(voll); } });
        zustand('schreiben'); k.gruppen.forEach((grp, i) =>  (g[i].querySelector('.r-bogen-text')).append(grp));
        blatt.classList.add('sr-blatt', 'stufe-3'); blatt.style.setProperty('--n', k.gewicht.toFixed(2)); blatt.append(k.kasten); passend(box); kommt(k.kasten, 0, 14, 420); urteil = () => pruefe(k); k.melde();
      };
    }

    function leererPlatz() {
      zustand('leer'); T.extra(); const s = fertigStand(), orte = FOLGE.map(f => TEILE[f.teil]).filter(t => t && (!NUR || t === NUR) && licht[t.id].boss && bildPool(t).length);
      const stumm = stufe === 3 && orte.find(t => bildPool(t).some(w => hatBild(t, w) && aufnahme(t, w) && !hatTon(t, w, s)));
      const ohneBild = orte.find(t => (stufe < 3 || bildPool(t).some(w => aufnahme(t, w))) && bildPool(t).some(w => !hatBild(t, w))) || orte[0]; if (!stumm && !ohneBild) return;
      const k = knopf('sr-hin', stumm ? radioDing(160) : WEG.dingBild('staffelei', 160), () => { if (stumm) radioTor.auf(stumm); else bilderTor.auf(ohneBild); }, stumm ? 'zum Radio' : 'zu den Bildern');
      k.dataset.teil = (stumm || ohneBild).id; legeBlatt('sr-leer', k);
    }

    beginne();
    if ( (window).LB_PROBE)  (window).LB_SCHREIBEN = { get jetzt() { return jetzt; }, get punkte() { return punkte; }, get stufe() { return stufe; }, get phase() { return phase; } };
  }

  const auf = sanft(raum, 'beiTipp');
  return { schreiben: () => { if (schreibplatzFrei()) auf(); } };
}

function svg(inner, vb, cls) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.innerHTML = inner; return s; }
const PULT = '<path transform="translate(6 8)" fill="#2a2520" fill-opacity=".24" d="M40 150H280L300 214V284H20V214Z"/><path fill="#7d4a26" stroke="#2c1810" stroke-width="5" d="M34 222H60L56 290H40ZM260 222H286L280 290H264Z"/><path fill="#8f5a30" stroke="#2c1810" stroke-width="4.5" d="M56 262H264V274H56Z"/><path fill="#a8683a" stroke="#2c1810" stroke-width="5" d="M22 206H298V246H22Z"/><rect x="104" y="214" width="112" height="24" rx="5" fill="#b77a45" stroke="#2c1810" stroke-width="4"/><circle cx="160" cy="226" r="5" fill="#f0d9a8" stroke="#2c1810" stroke-width="2.5"/><path fill="none" stroke="#7d4a26" stroke-width="2" opacity=".6" d="M34 218c18-2 36 2 58 0M230 234c18 2 36-2 56 0"/><path fill="#b77a45" stroke="#2c1810" stroke-width="5" d="M42 112H278V130H42Z"/><path fill="#c98f55" stroke="#2c1810" stroke-width="5" d="M42 130H278L302 206H18Z"/><path fill="none" stroke="#a8683a" stroke-width="2.2" opacity=".7" d="M48 146c30-3 40 3 56 0M250 150c10 0 20 2 30-1M34 188c14-2 26 2 40 0M252 192c14 2 26-2 38 0"/><path transform="translate(3 4)" fill="#2a2520" fill-opacity=".24" d="M112 138L216 134L228 194L100 198Z"/><path fill="#fffdf4" stroke="#2c1810" stroke-width="4" d="M112 138L216 134L228 194L100 198Z"/><path fill="none" stroke="#8AABCC" stroke-width="2.4" d="M118 152L212 149M114 167L216 164M110 182L220 179"/><path fill="none" stroke="#5a4a3c" stroke-width="4" d="M122 164c4-14 10-12 9 0c1-8 10-10 10 0M148 163c8-10 10 4 1 1c8 4 12-2 14-6"/><g transform="translate(236 146) rotate(24)"><path fill="#f0b93a" stroke="#2c1810" stroke-width="3.5" d="M0 11V54H11V11L5.5 0Z"/><path fill="#f3dcae" stroke="#2c1810" stroke-width="3" d="M0 11L5.5 0L11 11Z"/><path fill="#2c1810" d="M3.6300000000000003 3.96L5.5 0L7.37 3.96Z"/></g><g><path fill="#7fa7a0" stroke="#2c1810" stroke-width="4.5" d="M62 78H98L94 114H66Z"/></g><g transform="translate(66 34) rotate(-6)"><path fill="#c98a68" stroke="#2c1810" stroke-width="3.5" d="M0 10V46H10V10L5 0Z"/><path fill="#f3dcae" stroke="#2c1810" stroke-width="3" d="M0 10L5 0L10 10Z"/><path fill="#2c1810" d="M3.3000000000000003 3.5999999999999996L5 0L6.7 3.5999999999999996Z"/></g><g transform="translate(78 28) rotate(0)"><path fill="#f0b93a" stroke="#2c1810" stroke-width="3.5" d="M0 10V52H10V10L5 0Z"/><path fill="#f3dcae" stroke="#2c1810" stroke-width="3" d="M0 10L5 0L10 10Z"/><path fill="#2c1810" d="M3.3000000000000003 3.5999999999999996L5 0L6.7 3.5999999999999996Z"/></g><g transform="translate(88 36) rotate(8)"><path fill="#7da35a" stroke="#2c1810" stroke-width="3.5" d="M0 10V44H10V10L5 0Z"/><path fill="#f3dcae" stroke="#2c1810" stroke-width="3" d="M0 10L5 0L10 10Z"/><path fill="#2c1810" d="M3.3000000000000003 3.5999999999999996L5 0L6.7 3.5999999999999996Z"/></g><path fill="#7fa7a0" stroke="#2c1810" stroke-width="4.5" d="M60 76H100L95 114H65Z"/><path fill="none" stroke="#5c857e" stroke-width="3" d="M66 90H94"/><g><path fill="none" stroke="#2c1810" stroke-width="10" d="M236 112V74L218 48"/><path fill="none" stroke="#c99a5b" stroke-width="4.5" d="M236 112V74L218 48"/><path fill="#c99a5b" stroke="#2c1810" stroke-width="4.5" d="M216 104H256V114H216Z"/><path fill="#5f8f9a" stroke="#2c1810" stroke-width="5" d="M186 72L206 32C212 24 226 28 228 36L230 58Z"/><path fill="#ffe39a" stroke="#2c1810" stroke-width="3.5" d="M188 72C196 82 222 74 229 59Z"/></g>';
const MISCHUNG = [[8, 34, -9, '#efd9b4'], [70, 32, 9, '#cfdcc4'], [38, 14, 0, '#fffdf6']].map(([x, y, w, f]) => `<rect x="${x}" y="${y}" width="44" height="48" rx="9" fill="${f}" stroke="#2c1810" stroke-width="4" transform="rotate(${w} ${x + 22} ${y + 24})"/>`).join('') + '<path fill="none" stroke="#8a4a10" stroke-width="5" d="M50 52L60 24L70 52M54 43H66"/>';
const HAUS = '<path transform="translate(5 7)" fill="#2a2520" fill-opacity=".24" d="M74 104H200V204H74ZM52 112L92 52H182L222 112ZM24 74L46 34L68 74V204H24Z"/><path fill="#f6e6c0" stroke="#2c1810" stroke-width="5.3" d="M66 104H198V204H66Z"/><path fill="#ffe39a" stroke="#2c1810" stroke-width="4.6" d="M142 140H182V174H142Z"/><path stroke="#2c1810" stroke-width="3.0" d="M162 142V172M144 157H180"/><path fill="#b77a45" stroke="#2c1810" stroke-width="3.4" d="M137 174H187V182H137Z"/><path fill="#8f5a30" stroke="#2c1810" stroke-width="4.6" d="M88 204V154C88 132 124 132 124 154V204Z"/><circle cx="115" cy="176" r="4" fill="#f3bf3f"/><path fill="#5f8f9a" stroke="#2c1810" stroke-width="5.7" d="M46 112L88 50H178L220 112Z"/><path fill="none" stroke="#457480" stroke-width="3.8" d="M72 84H194"/><path fill="#f0b93a" stroke="#2c1810" stroke-width="5.3" d="M20 82H66V204H20Z"/><path fill="none" stroke="#c8902a" stroke-width="3.4" d="M35 90V198M51 90V198"/><path fill="#c9c2b2" stroke="#2c1810" stroke-width="3.8" d="M18 180H68V192H18Z"/><path fill="#f3dcae" stroke="#2c1810" stroke-width="5.3" d="M20 82L43 26L66 82C58 90 51 76 43 84C35 76 28 90 20 82Z"/><path fill="#2c1810" d="M34 48L43 26L52 48C47 52 39 52 34 48Z"/><g transform="rotate(-3 134 82)"><path fill="#fffdf4" stroke="#2c1810" stroke-width="3.8" d="M104 62H164V102H104Z"/><path stroke="#8AABCC" stroke-width="2.0" d="M110 92H158"/><path fill="none" stroke="#5a4a3c" stroke-width="3.8" d="M116 90c2-20 14-20 14-6c0 8-12 8-11-2M130 76v15M140 90V68M140 82c8-10 15 0 8 7c-3 2-6 2-8 0"/></g>';
