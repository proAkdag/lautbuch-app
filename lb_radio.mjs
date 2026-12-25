import LB from './lb_schrift.mjs';
import LAUTBUCH_FOLGE, { serienZiel } from './lb_folge.mjs';
import { ruhig } from './lb_bewegung.mjs';
import { knopf, langDruck, ziehbar } from './lb_knopf.mjs';
import { lies, schreib, einst, einstSpeichern } from './lb_speicher.mjs';
import { ton, schleife, sprich, schweig, hoerModus, worteLaden, vorladen, stimmPegel } from './lb_ton.mjs';

import WOERTER from './lb_radio_daten.mjs';
import { radioGross, radioDing } from './lb_radio_bild.mjs';
import { figur } from './lb_fig.mjs';
const { el, faerbe, mische } = LB;

export const RADIO_KEY = 'lautbuch.radio.v1';
const stand = () => lies(RADIO_KEY, {}) || {};
const merke = (ort, f) => { const s = stand(); s[ort] = Object.assign(s[ort] || {}, f); schreib(RADIO_KEY, s); };
export const radioDa = (teil) => !!(teil && WOERTER[teil.id]);
export const radioLicht = (teil) => { const s = stand()[teil.id] || {}; return s.s1 && s.s2 && s.s3 ? 'gold' : s.besucht ? '' : 'jetzt'; };
export { radioDing };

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
const form = (t) => einst.schreibung === 'gross' ? LB.gross(t) : t;

export function radioModul(_A) {
  const { leer, ortZu, ortChip, main, oben, sanft } = _A;
  const tonGeht = () => !!(window.AudioContext ||  (window).webkitAudioContext);

  function radio(teil, opt = {}) {
    leer();
    merke(teil.id, { besucht: true });
    document.body.classList.add('ohne-unten', 'auf-radio');
    oben.append(ortChip(ortZu(teil, 'boss'), null));
    const ort = teil.id, liste = WOERTER[ort], ZIEL = serienZiel(ort);
    worteLaden(ort);
    vorladen('radio_an', 'radio_sucht', 'radio_da', 'radio_aus', 'bogen_setzt', 'kachel_tipp', 'kachel_weg');

    let weg = false, sucht = null, stufe = Math.min(3, Math.max(1, opt.stufe || 1)), beutel = [], wortJetzt = null, fehlerHier = false, gehoert = false, geloest = null, punkte = 0, gesichert = false, tonFehlt = false;
    const uhren = new Set();
    const nach = (fn, ms, lesezeit = false) => { const u = window.setTimeout(() => { uhren.delete(u); if (!weg) fn(); }, ruhig() && !lesezeit ? Math.min(ms, 200) : ms); uhren.add(u); return u; };
    const sag = async (w) => { if (weg) return 0; const s = stufe, d = await sprich(ort, w[0], einst.stimme === 'mia' ? 'mia' : 'leo'); if (weg || stufe !== s || (wortJetzt !== w && geloest !== w)) { schweig(); return 0; } if (!d) { tonFehlt = true; ohneTon(true); } else if (!ruhig()) mitSchwingen(w, d); return d; };
    _A.abbau.push(() => { weg = true; uhren.forEach(clearTimeout); uhren.clear(); if (sucht) sucht(); schweig(); hoerModus(false); });

    const box = el('div', 'radio-raum'); box.dataset.ort = 'radio'; box.dataset.haupt = '';
    const wahl = el('div', 'r-wahl'); wahl.setAttribute('role', 'group'); wahl.setAttribute('aria-label', 'Stufe');
    const NAMEN = ['sehen und schneiden', 'hören und Bögen legen', 'hören und schreiben'];
    const stufenKnoepfe = [1, 2, 3].map((n) => { const k = knopf('r-stufe', stufenZeichen(n), () => { if (n !== stufe) beginne(n); }, NAMEN[n - 1]); k.dataset.stufe = String(n); wahl.append(k); return k; });

    const radioBox = el('div', 'r-radio'), bild = radioGross(); radioBox.append(bild);
    const ecke = el('div', 'r-ecke'), oben2 = el('div', 'r-oben'); oben2.append(radioBox, stueck('vase'));
    ecke.append(stueck('rahmen'), oben2, stueck('deckchen'), stueck('kommode'));
    const wer = el('div', 'r-stimmen'); wer.setAttribute('role', 'group'); wer.setAttribute('aria-label', 'Wer spricht?');
    const stimmen = [['leo', 'Leo'], ['mia', 'Mia']].map(([id, name]) => { const k = knopf('r-stimme', form(name), () => { einst.stimme = id; einstSpeichern(); werZeigen(); nochmalHoeren(); }, name + ' spricht'); k.dataset.stimme = id; wer.append(k); return k; });
    const werZeigen = () => stimmen.forEach(k => { const an = k.dataset.stimme === (einst.stimme === 'mia' ? 'mia' : 'leo'); k.classList.toggle('hier', an); k.setAttribute('aria-pressed', String(an)); });
    werZeigen(); oben2.append(wer);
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
    const hoerText = el('span', 'r-hoeren-text', 'hören');
    const hoerenK = knopf('r-hoeren', [svgVon('0 0 64 64', LAUTSPRECHER, 'r-hoeren-bild'), hoerText], () => hoeren(), 'hören');
    const radioK = knopf('r-radio-k', [], () => hoeren()); radioK.tabIndex = -1; radioK.setAttribute('aria-hidden', 'true'); radioBox.append(radioK);
    [hoerenK, radioK].forEach(k => langDruck(k, () => { if (tonFehlt) vorlesen(); else hoeren(); }));

    const bank = el('div', 'r-bank'), wortZeile = el('div', 'r-wort'), boegen = el('div', 'r-boegen'), werkzeug = el('div', 'r-werkzeug'),
      kacheln = el('div', 'r-kacheln'), pruefPlatz = el('div', 'r-pruef'), serie = el('div', 'serie-kopf r-serie'), hinweis = el('div', 'r-hinweis');
    serie.append(el('span', 'serie-name', 'Serie')); const punktEl = Array.from({ length: ZIEL }, () => serie.appendChild(el('i', 'serie-punkt')));
    const blatt = el('div', 'r-blatt'); blatt.append(wortZeile, boegen, kacheln);
    const platz = el('div', 'r-platz'), tasten = el('div', 'r-tasten'); platz.append(blatt); tasten.append(werkzeug, hoerenK, pruefPlatz);
    bank.append(serie, platz, tasten);
    const buehne = el('div', 'r-buehne'); buehne.append(ecke, bank);
    const breite = (e) => { if (!e) return 0; const cs = getComputedStyle(e), g = parseFloat(cs.columnGap) || 0; let s = 0; for (const c of e.children) s += c.getBoundingClientRect().width; return s + g * Math.max(0, e.children.length - 1) + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight); };
    const passen = () => {
      if (!blatt.isConnected || blatt.hidden) return; blatt.style.removeProperty('--r-skala');
      const cs = getComputedStyle(blatt), rand = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4;
      const w = Math.max(breite(wortZeile.firstElementChild), breite(boegen.querySelector('.r-bogenreihe'))) + rand, frei = bank.clientWidth - 8;
      let skala = w > frei && frei > 0 ? frei / w * .97 : 1; if (skala < 1) blatt.style.setProperty('--r-skala', skala.toFixed(3));
      while (blatt.offsetHeight > platz.clientHeight && platz.clientHeight > 0 && skala > .4) { skala -= .04; blatt.style.setProperty('--r-skala', skala.toFixed(3)); }
    };
    const passenBald = () => requestAnimationFrame(passen);
    if (window.ResizeObserver) { const ro = new ResizeObserver(passenBald); ro.observe(bank); ro.observe(platz); _A.abbau.push(() => ro.disconnect()); }
    box.append(wahl, buehne, hinweis);
    main.append(box);

    const pruef = knopf('pruefen-knopf r-pruefen', 'Prüfen', () => { if (!pruef.classList.contains('licht-ruht')) urteil(); }, 'Prüfen');
    const ruhe = (an) => { pruef.classList.toggle('licht-ruht', an); if (an) pruef.setAttribute('aria-disabled', 'true'); else pruef.removeAttribute('aria-disabled'); };
    pruefPlatz.append(pruef);
    const bogenK = knopf('r-bogen-k r-stapel', [0, 1, 2].map(i => { const k = el('span', 'r-stapel-blatt s' + i); k.append(bogenSvg('r-bogen-gezeichnet wachse')); return k; }), () => bogenLegen(), 'einen Bogen nehmen');
    werkzeug.append(bogenK);
    let urteil = () => {};

    const licht = (k, an) => k.classList.toggle('jetzt', !!an);
    const radioZustand = (phase) => {
      box.dataset.phase = phase;
      licht(hoerenK, phase === 'aus' || phase === 'bereit');
      const wieder = phase === 'hoeren' || (phase === 'sehen' && gehoert); const naechst = phase === 'bereit' && geloest; hoerText.textContent = naechst ? 'weiter' : wieder ? 'noch einmal' : 'hören'; hoerenK.setAttribute('aria-label', naechst ? 'weiter zum nächsten Wort' : wieder ? 'noch einmal hören' : 'hören');
    };
    function ohneTon(an) {
      hinweis.replaceChildren(); box.classList.toggle('ohne-ton', !!an);
      if (!an || stufe === 1) return;
      hinweis.append(el('p', null, 'Hier fehlt der Ton. Die Begleitung drückt lange auf „hören“ und liest das Wort vor.'));
    }
    function vorlesen() {
      if (!wortJetzt || stufe === 1 || !tonFehlt) return;
      const k = el('div', 'r-vorlesen'); k.append(el('span', null, wortJetzt[1].replace(/-/g, ''))); box.append(k); nach(() => k.remove(), 2600, true);
    }

    function ziehe() {
      if (beutel.length) return beutel.pop();
      const mehr = mische(liste.filter(w => w[1].includes('-'))), eins = mische(liste.filter(w => !w[1].includes('-')));
      const halt = mehr.findIndex(w => w[2]); if (halt > 4) mehr.unshift(mehr.splice(halt, 1)[0]);
      beutel = mische([...mehr.slice(0, 5), ...eins.slice(0, 3)]); return beutel.pop();
    }
    const serieMerken = () => merke(ort, { ['p' + stufe]: punkte });
    function punkteZeigen(gold) { punktEl.forEach((p, i) => { p.classList.toggle('an', i < punkte && !gold); p.classList.toggle('gold', !!gold); }); }
    function amFehler() { fehlerHier = true; if (!gesichert && punkte) { punkte = 0; serieMerken(); punkteZeigen(); } }
    function beginne(n) {
      stufe = n; uhren.forEach(clearTimeout); uhren.clear(); if (sucht) { sucht(); sucht = null; } schweig();
      box.dataset.stufe = String(n); box.classList.remove('am-ziel'); stufenKnoepfe.forEach(k => { k.classList.toggle('hier', +k.dataset.stufe === n); k.classList.toggle('gold', !!(stand()[ort] || {})['s' + k.dataset.stufe]); });
      gesichert = false; punkte = Math.min(ZIEL - 1, (stand()[ort] || {})['p' + n] | 0); punkteZeigen(); goldenZeigen(); geloest = null; blatt.classList.remove('geloest'); box.querySelectorAll('.r-ende').forEach(x => x.remove());
      hoerModus(true); bild.classList.remove('an');
      tonFehlt = !tonGeht(); ohneTon(tonFehlt);
      wortJetzt = ziehe(); fehlerHier = false;
      if (n === 1) wortSehen(); else { radioZustand('aus'); leerBank(); }
    }
    const leerBank = () => { geloest = null; blatt.classList.remove('geloest'); blatt.hidden = true; wortZeile.replaceChildren(); boegen.replaceChildren(); kacheln.replaceChildren(); werkzeug.hidden = true; ruhe(true); pruefPlatz.hidden = true; };
    function weiter() {
      const zaehlt = !fehlerHier && !gesichert; fehlerHier = false;
      if (zaehlt) { punkte++; if (punkte >= ZIEL) { gold(); return; } serieMerken(); lichtFlug(); }
      if (stufe === 1) { nach(() => { schweig(); radioZustand('suchen'); einziehen(() => { wortJetzt = ziehe(); wortSehen(); }); }, 500); return; }
      const w = wortJetzt; wortJetzt = ziehe(); geloest = w; blatt.classList.add('geloest'); pruefPlatz.hidden = true; radioZustand('bereit');
    }

    const teileJetzt = () => (stufe === 1 ? [...wortZeile.querySelectorAll('.silbe')] : gelegt);
    async function jubel(w) {
      const d = (await sag(w)) || 0, teile = teileJetzt(); if (weg || ruhig() || !teile.length) return;
      const takt = Math.max(190, Math.min(420, (d || 340 * teile.length) / teile.length));
      teile.forEach((e, i) => e.animate([{ translate: '0 0', scale: '1 1' }, { translate: '0 2px', scale: '1.05 .92', offset: .18 }, { translate: '0 -20px', scale: '.97 1.06', offset: .5 }, { translate: '0 0', scale: '1.05 .94', offset: .8 }, { translate: '0 0', scale: '1 1' }], { duration: 460, delay: i * takt, easing: 'ease-out' }));
      radioBox.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '-2deg' }, { rotate: '0deg' }], { duration: Math.max(700, takt * teile.length + 300), easing: 'ease-in-out' });
      const lied = melodie(); lied.classList.add('kurz'); radioBox.append(lied); nach(() => lied.remove(), 2600);
    }
    function funken() {
      if (ruhig()) return; const p = platz.getBoundingClientRect(), b = blatt.getBoundingClientRect(), n = 14;
      for (let i = 0; i < n; i++) {
        const f = el('i', 'r-funke' + (i % 3 === 0 ? ' gross' : '')), x = b.left - p.left + b.width * (.08 + .84 * (i + .5) / n), y = b.top - p.top + b.height * .45; f.style.left = x + 'px'; f.style.top = y + 'px'; platz.append(f);
        const dx = (i + .5 - n / 2) * 9 + (Math.random() - .5) * 40, dy = -50 - Math.random() * 70;
        f.animate([{ translate: '0 0', scale: .3, opacity: 0 }, { opacity: 1, scale: 1, offset: .2 }, { translate: `${dx}px ${dy}px`, scale: 1, opacity: 1, offset: .6 }, { translate: `${dx * 1.25}px ${dy + 46}px`, scale: .2, opacity: 0 }], { duration: 1000 + Math.random() * 400, delay: Math.random() * 160, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }); nach(() => f.remove(), 1700);
      }
    }
    function zusammenruecken() {
      const a = blatt.getBoundingClientRect(); kacheln.replaceChildren(); passen(); const b = blatt.getBoundingClientRect(); if (ruhig() || !b.width) return;
      blatt.animate([{ scale: `${a.width / b.width} ${a.height / b.height}` }, { scale: '1 1' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
    function lichtFlug() {
      const p = punktEl[punkte - 1]; if (ruhig() || !p) { punkteZeigen(); return; }
      const a = blatt.getBoundingClientRect(), z = p.getBoundingClientRect(), l = el('i', 'r-licht'); box.append(l);
      const x0 = a.left + a.width / 2, y0 = a.top + a.height * .4, x1 = z.left + z.width / 2, y1 = z.top + z.height / 2;
      l.animate([{ translate: `${x0}px ${y0}px`, scale: .4, opacity: 0 }, { translate: `${x0 + (x1 - x0) * .3 + 46}px ${y0 + (y1 - y0) * .5}px`, scale: 1.4, opacity: 1, offset: .5 }, { translate: `${x1}px ${y1}px`, scale: .7, opacity: 1 }], { duration: 560, easing: 'ease-in-out' });
      nach(() => { l.remove(); punkteZeigen(); p.animate([{ scale: 1 }, { scale: 2.1 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, 540);
    }
    function einziehen(fn) {
      if (ruhig() || blatt.hidden) { fn(); return; }
      const r = bild.getBoundingClientRect(), b = blatt.getBoundingClientRect(); blatt.classList.remove('geloest', 'kommt'); ton('bogen_setzt', { laut: .5 });
      blatt.animate([{ translate: '0 0', scale: 1, rotate: '0deg', opacity: 1 }, { opacity: 1, offset: .7 }, { translate: `${r.left + r.width / 2 - b.left - b.width / 2}px ${r.top + r.height * .4 - b.top - b.height / 2}px`, scale: .12, rotate: '-8deg', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
      radioBox.animate([{ scale: '1 1' }, { scale: '1.06 .95' }, { scale: '.98 1.03' }, { scale: '1 1' }], { duration: 360, delay: 360, easing: 'ease-out' });
      nach(() => { blatt.getAnimations().forEach(x => x.cancel()); fn(); }, 430);
    }
    const kommen = () => { if (ruhig()) return; blatt.classList.remove('kommt'); void blatt.offsetWidth; blatt.classList.add('kommt'); };
    blatt.addEventListener('click', () => { if (geloest && /^(bereit|gold)$/.test(box.dataset.phase)) { schweig(); jubel(geloest); } });
    const goldenZeigen = () => box.classList.toggle('golden', !!(stand()[ort] || {})['s' + stufe]);
    function gold() {
      const w = wortJetzt; punkte = 0; merke(ort, { ['s' + stufe]: true, ['p' + stufe]: 0 }); gesichert = true; punkteZeigen(true); goldenZeigen();
      stufenKnoepfe[stufe - 1].classList.add('gold'); if (!ruhig()) punktEl.forEach((p, i) => p.animate([{ scale: 1 }, { scale: 1.9 }, { scale: 1 }], { duration: 420, delay: i * 90, easing: 'cubic-bezier(.3,1.6,.5,1)' }));
      geloest = w; blatt.classList.add('geloest'); box.classList.add('am-ziel'); radioZustand('gold'); funken();
      ton('stern'); bild.classList.add('an', 'singt'); const lied = melodie(); radioBox.append(lied);
      const szene = el('div', 'r-szene'), leute = [((lies('lautbuch.figur.v1', {}) || {}).wer), ...(teil.bewohner || []).map(b => b.s)].filter(Boolean).slice(0, 2).map((s, i) => { const pl = el('div', 'r-hoerer h' + i); szene.append(pl); return figur(pl, s, { fein: false, saat: i + 1 }); }).filter(Boolean);
      const szeneWeg = () => { leute.forEach(f => f.zu()); szene.remove(); }; _A.abbau.push(szeneWeg);
      const chip = oben.querySelector('.ort-chip'), ortBild = chip && chip.querySelector('svg, img');
      const ende = el('div', 'r-ende'); ende.append(szene, knopf('r-weiter', 'Weiter üben', () => {
        szeneWeg(); ende.remove(); lied.remove(); bild.classList.remove('singt'); box.classList.remove('am-ziel'); punkteZeigen(); schweig(); radioZustand('suchen');
        einziehen(() => { wortJetzt = ziehe(); if (stufe === 1) { geloest = null; wortSehen(); } else { leerBank(); radioZustand('bereit'); senderSuchen(); } });
      }, 'Weiter üben'), knopf('r-zum-ort', [...(ortBild ? [ortBild.cloneNode(true)] : []), el('span', null, 'zum Ort')], () => { if (chip) chip.click(); }, 'zum Ort'));
      bank.append(ende);
    }

    function wortSehen() {
      const w = wortJetzt; const z = zeichenVon(w[1]); gehoert = false; radioZustand('sehen');
      boegen.replaceChildren(); kacheln.replaceChildren(); werkzeug.hidden = true; pruefPlatz.hidden = false; ruhe(false);
      const streifen = el('div', 'r-streifen'); streifen.dataset.wort = w[1];
      z.forEach((c, i) => {
        const vor = z.slice(0, i).map(x => x.t).join('');
        streifen.append(el('span', 'r-zeichen', faerbe(form(c.t), vor)));
        if (i + 1 < z.length) {
          const l = knopf('r-luecke', el('i', 'r-schnitt'), () => { l.classList.toggle('geschnitten'); ton('kachel_tipp', { laut: .6 }); }, 'hier schneiden');
          l.dataset.i = String(i); streifen.append(l);
        }
      });
      wortZeile.replaceChildren(streifen); blatt.hidden = false; passen(); kommen();
      urteil = () => {
        const gesetzt = [...streifen.querySelectorAll('.r-luecke.geschnitten')].map(l => +( (l).dataset.i));
        ruhe(true);
        const teile = []; let von = 0; for (const i of [...gesetzt].sort((a, b) => a - b)) { teile.push([von, i]); von = i + 1; } teile.push([von, z.length - 1]);
        const richtig = gleich(gesetzt, schnitteVon(w[1]));
        boegenUnter(streifen, teile, richtig ? 'gold' : 'asche');
        if (richtig) {
          streifen.classList.add('fertig'); nach(() => { wortZeile.replaceChildren(fertigWort(w)); boegen.replaceChildren(); passen(); funken(); vorsagen(w, true); }, 1100); nach(weiter, 2700);
        } else {
          amFehler();
          nach(() => { boegen.replaceChildren(); streifen.querySelectorAll('.geschnitten').forEach(l => l.classList.remove('geschnitten')); ruhe(false); vorsagen(w); }, 1300);
        }
      };
    }
    function vorsagen(w, froh = false) {
      if (tonFehlt) { if (froh) jubel(w); return; } bild.classList.add('an'); gehoert = true; if (box.dataset.phase === 'sehen') radioZustand('sehen'); schweig(); if (froh) jubel(w); else sag(w);
    }
    function boegenUnter(streifen, teile, art) {
      boegen.replaceChildren(); const r0 = boegen.getBoundingClientRect(), zs = streifen.querySelectorAll('.r-zeichen');
      teile.forEach(([a, b], k) => {
        const ra = zs[a].getBoundingClientRect(), rb = zs[b].getBoundingClientRect();
        const g = bogenSvg('r-bogen-gezeichnet ' + art); g.style.left = (ra.left - r0.left) + 'px'; g.style.width = Math.max(24, rb.right - ra.left) + 'px';
        boegen.append(g); nach(() => { g.classList.add('wachse'); ton('bogen_setzt'); }, 120 + k * 260);
      });
    }
    const fertigWort = (w) => { const b = el('div', 'r-fertig'); b.append(LB.wort(form(w[1]))); return b; };

    function hoeren() {
      const phase = box.dataset.phase;
      if (phase === 'hoeren') { nochmalHoeren(); return; }
      if (phase === 'sehen') { const w = wortJetzt; if (bild.classList.contains('an') || ruhig()) vorsagen(w); else { ton('radio_an'); bild.classList.add('an'); nach(() => { if (wortJetzt === w && box.dataset.phase === 'sehen') vorsagen(w); }, 320); } return; }
      if (phase === 'aus') { ton('radio_an'); bild.classList.add('an'); hoerModus(true); radioZustand('geht_an'); nach(() => { radioZustand('bereit'); senderSuchen(); }, ruhig() ? 0 : 320); return; }
      if (phase === 'bereit' && geloest) { schweig(); radioZustand('suchen'); einziehen(() => { leerBank(); radioZustand('bereit'); senderSuchen(); }); return; }
      if (phase === 'bereit') senderSuchen();
    }
    function senderSuchen() {
      if (box.dataset.phase !== 'bereit') return;
      radioZustand('suchen'); box.querySelectorAll('.r-ende').forEach(x => x.remove());
      const von = bild.nadel(), bis = (0.15 + Math.random() * 0.7 + von) % 1, dauer = ruhig() ? 0 : 900;
      if (dauer) {
        sucht = schleife('radio_sucht', { laut: .7 });
        const t0 = performance.now(); const takt = (t) => { if (weg) return; const u = Math.min(1, (t - t0) / dauer), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; bild.setzeNadel(von + (bis - von) * e + Math.sin(u * 18) * .015 * (1 - u)); if (u < 1) requestAnimationFrame(takt); }; requestAnimationFrame(takt);
      } else bild.setzeNadel(bis);
      nach(() => { if (sucht) { sucht(); sucht = null; } ton('radio_da'); nach(() => { wortHoeren(); }, 260); }, dauer);
    }
    function nochmalHoeren() { if (geloest && box.dataset.phase === 'bereit') { schweig(); jubel(geloest); } else if ((box.dataset.phase === 'hoeren' || (box.dataset.phase === 'sehen' && gehoert)) && wortJetzt) { schweig(); sag(wortJetzt); } }
    let gelegt = [];
    function wortHoeren() {
      const w = wortJetzt; radioZustand('hoeren'); sag(w);
      kommen(); kacheln.classList.remove('ruht');
      wortZeile.replaceChildren(); kacheln.replaceChildren(); boegen.replaceChildren(); gelegt = [];
      werkzeug.hidden = false; pruefPlatz.hidden = false; ruhe(true); blatt.hidden = false;
      const reihe = el('div', 'r-bogenreihe'); boegen.append(reihe);
      urteil = () => {
        ruhe(true); const n = w[1].split('-').length;
        if (gelegt.length === n) {
          werkzeug.hidden = true;
          if (stufe === 2) { gelegt.forEach((g, i) => { g.classList.add('gold'); g.querySelector('.r-bogen-text').append(faerbe(form(w[1].split('-')[i]), w[1].split('-').slice(0, i).join(''))); }); passen(); ausDemRadio(gelegt.map(g => g.querySelector('.r-bogen-text'))); nach(() => { funken(); jubel(w); }, 640); nach(weiter, 2500); }
          else { gelegt.forEach(g => g.classList.add('fest')); schreiben(w); }
        } else {
          amFehler(); gelegt.forEach(g => g.classList.add('asche'));
          nach(() => { reihe.replaceChildren(); gelegt = []; sag(w); }, 1100);
        }
      };
    }
    function bogenLegen() {
      if (box.dataset.phase !== 'hoeren' || gelegt.length >= 4) return;
      const reihe = boegen.querySelector('.r-bogenreihe'); if (!reihe) return;
      const g = knopf('r-leer', [bogenSvg('r-bogen-gezeichnet'), el('span', 'r-bogen-text')], () => {
        if (g.classList.contains('fest') || g.classList.contains('gold') || g.classList.contains('asche')) return;
        gelegt.splice(gelegt.indexOf(g), 1); g.remove(); ton('kachel_weg'); ruhe(!gelegt.length);
      }, 'Bogen wegnehmen');
      reihe.append(g); gelegt.push(g); ton('bogen_setzt'); ruhe(false); passen();
      requestAnimationFrame(() => g.querySelector('.r-bogen-gezeichnet').classList.add('wachse'));
    }

    function schreiben(w) {
      const z = zeichenVon(w[1]), nomen = /^[A-ZÄÖÜ]/.test(w[1]), g0 = z[0].t.toLowerCase();
      const felder = z.map((c, i) => { const f = el('span', 'tipp-feld r-feld' + (i === 0 ? ' anfang' : '') + ' g' + Math.min(3, c.t.length)); gelegt[c.s].querySelector('.r-bogen-text').append(f); return f; });
      const vorrat = [...new Set(liste.flatMap(x => zeichenVon(x[1]).map(c => c.t.toLowerCase())))];
      const nah = (LAUTBUCH_FOLGE.AEHNLICH[g0] || []).filter(x => vorrat.includes(x) && x !== g0);
      const aehn = nah.length ? nah[0] : mische(vorrat.filter(x => x !== g0))[0];
      const brauch = z.slice(1).map(c => c.t.toLowerCase()), mehr = mische(vorrat.filter(x => !brauch.includes(x))).slice(0, 3);
      const TASTEN = LAUTBUCH_FOLGE.TASTEN.flat(), ord = (x) => { const i = TASTEN.indexOf(x); return i < 0 ? 99 : i; };
      const heim = new Map(), alle = [];
      const kachel = (g, k, b) => {
        const platz = el('span', 'kachel-platz g' + Math.min(3, g.length)), c = el('span', 'kachel'); c.dataset.g = g; c.dataset.k = k; c.dataset.b = b;
        c.setAttribute('role', 'button'); c.setAttribute('aria-label', (k === 'G' ? 'groß ' : 'klein ') + g);
        c.append(faerbe(k === 'G' ? g[0].toUpperCase() + g.slice(1) : g)); platz.append(c); heim.set(c, platz); alle.push(c);
        ziehbar(c, tippe, abgelegt); return platz;
      };
      const anfang = el('div', 'kachel-bereich anfang'), rest = el('div', 'kachel-bereich rest');
      anfang.append(...mische([[g0, 'G'], [g0, 'k'], [aehn, 'G'], [aehn, 'k']]).map(([g, k]) => kachel(g, k, 'anfang')));
      rest.append(...[...brauch, ...mehr].sort((a, b) => ord(a) - ord(b)).map(g => kachel(g, 'k', 'rest')));
      kacheln.replaceChildren(anfang, rest); passen();
      const voll = () => { felder.forEach(f => f.classList.toggle('voll', !!f.firstElementChild)); ruhe(!felder.every(f => f.firstElementChild)); };
      const imFeld = (c) => felder.includes(c.parentElement);
      function tippe(c) {
        if (box.dataset.phase !== 'hoeren' || c.classList.contains('fest')) return;
        if (imFeld(c)) { heim.get(c).append(c); ton('kachel_weg'); voll(); return; }
        const frei = felder.find((f, i) => !f.firstElementChild && (i === 0) === (c.dataset.b === 'anfang'));
        if (!frei) { c.classList.remove('ruettel'); void c.offsetWidth; c.classList.add('ruettel'); return; }
        frei.append(c); ton('kachel_tipp'); voll();
      }
      function abgelegt(c, unter) {
        const f = unter && unter.closest('.r-feld'), von = c.parentElement, vor = c.getBoundingClientRect(); c.style.transform = '';
        if (box.dataset.phase !== 'hoeren' || c.classList.contains('fest')) return;
        if (f && f !== von && felder.includes(f) && (f === felder[0]) === (c.dataset.b === 'anfang')) {
          const alt = f.firstElementChild; if (alt) (imFeld(c) ? von : heim.get(alt)).append(alt); f.append(c); ton('kachel_tipp');
        } else if (f !== von && imFeld(c)) { heim.get(c).append(c); ton('kachel_weg'); }
        voll(); const jetzt = c.getBoundingClientRect();
        if (!ruhig()) c.animate([{ translate: `${vor.left + vor.width / 2 - jetzt.left - jetzt.width / 2}px ${vor.top + vor.height / 2 - jetzt.top - jetzt.height / 2}px` }, { translate: '0 0' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' });
      }
      voll();
      urteil = () => {
        ruhe(true);
        const erste = felder[0].firstElementChild;
        const ok = erste && erste.dataset.g === g0 && erste.dataset.k === (nomen ? 'G' : 'k') && felder.slice(1).map(f => f.firstElementChild.dataset.g).join('') === brauch.join('');
        if (ok) { alle.forEach(c => c.classList.add('fest')); felder.forEach(f => f.classList.add('gold')); gelegt.forEach(g => g.classList.add('gold')); kacheln.classList.add('ruht'); nach(() => { zusammenruecken(); funken(); jubel(w); }, 320); nach(weiter, 2500); }
        else { amFehler(); felder.forEach(f => f.classList.add('erloschen')); nach(() => { felder.forEach(f => { f.classList.remove('erloschen'); if (f.firstElementChild) heim.get(f.firstElementChild).append(f.firstElementChild); }); ton('kachel_weg'); voll(); ruhe(true); sag(w); }, 900); }
      };
    }

    beginne(stufe);
    if ( (window).LB_PROBE)  (window).LB_RADIO = { get w() { return wortJetzt; }, get punkte() { return punkte; }, get stufe() { return stufe; }, get gesichert() { return gesichert; } };
  }

  radio = sanft(radio, 'beiTipp');
  return { radio };
}

const NS = 'http://www.w3.org/2000/svg';
const svgVon = (vb, inner, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); s.innerHTML = inner; return s; };
const LAUTSPRECHER = '<path d="M8 25h11l15-12v38L19 39H8z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M42 23q7 9 0 18M50 16q13 16 0 32" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>';
const BOGEN = '<path d="M4 6Q50 46 96 6" fill="none" stroke-width="7" stroke-linecap="round" pathLength="100"/>';
function bogenSvg(cls) { const s = svgVon('0 0 100 34', BOGEN, cls); s.setAttribute('preserveAspectRatio', 'none'); return s; }
const STUECKE = { rahmen: ['start/radio-rahmen.svg', 120, 100], vase: ['start/radio-vase.svg', 80, 140], deckchen: ['start/radio-deckchen.svg', 220, 40], kommode: ['start/radio-kommode.svg', 320, 150] };
function stueck(name) { const [src, b, h] = STUECKE[name], i = document.createElement('img'); i.width = b; i.height = h; i.style.aspectRatio = b + ' / ' + h; i.src = src; i.alt = ''; i.className = 'r-stueck ' + name; i.draggable = false; return i; }
function melodie() {
  const m = document.createElement('div'); m.className = 'r-melodie'; m.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 7; i++) { const n = svgVon('0 0 24 30', i % 3 === 2 ? '<path d="M8 22V6l12-3v16" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="5.5" cy="22" r="4" fill="currentColor"/><circle cx="17.5" cy="19" r="4" fill="currentColor"/>' : '<path d="M12 22V4c3 2 7 3 8 8" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="8.5" cy="22" r="4.2" fill="currentColor"/>', 'r-note n' + i); m.append(n); }
  return m;
}
function stufenZeichen(n) {
  const auge = '<path d="M6 30Q32 6 58 30Q32 54 6 30Z" fill="#fffaf0" stroke="#2c1810" stroke-width="4"/><circle cx="32" cy="30" r="8" fill="#4f7598" stroke="#2c1810" stroke-width="3"/>';
  const ohr = '<path d="M20 44C14 34 12 18 26 10C40 2 54 14 50 28C47 38 38 38 38 48C38 56 28 58 24 52" fill="#f0d0b0" stroke="#2c1810" stroke-width="4"/><path d="M28 24C30 16 42 16 42 26C42 32 34 32 34 38" fill="none" stroke="#2c1810" stroke-width="3"/>';
  const extra = n === 1 ? '<path d="M62 20l14 22M76 20L62 42" stroke="#2c1810" stroke-width="4"/><circle cx="60" cy="46" r="4.5" fill="none" stroke="#2c1810" stroke-width="3"/><circle cx="78" cy="46" r="4.5" fill="none" stroke="#2c1810" stroke-width="3"/>'
    : n === 2 ? '<path d="M58 26Q70 46 82 26" fill="none" stroke="#2c1810" stroke-width="4.5"/>'
      : '<path d="M60 48l16-30 6 3-16 30-7 3z" fill="#f6d36b" stroke="#2c1810" stroke-width="3.5" stroke-linejoin="round"/>';
  return svgVon('0 0 88 60', (n === 1 ? auge : ohr) + extra, 'r-stufe-bild');
}
