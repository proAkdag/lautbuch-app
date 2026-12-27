import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import './lb_bilder.mjs';
import { ruhig, kommt, tausche } from './lb_bewegung.mjs';
import { knopf } from './lb_knopf.mjs';
import { platte, nebenKnopf } from './lb_platte.mjs';
import { licht, speichern } from './lb_speicher.mjs';
import WEG from './lb_weg.mjs';
import { klang } from './lb_klang.mjs';
const { el, faerbe, wort, satz, mische, anlauf, sym, bild } = LB;

export function bossModul(_A) {
  const { hoere, leer, main, setzeLesezeichen, ortZu, hinweisZu, stolper, herkunft, steinFlug, zeilenSteine, kopfLeiste, waehleSinn, sinnVorladen, sammleSzene, sanft } = _A;
  const titel = (...x) => _A.titel(...x);
  const level = (...x) => _A.level(...x);
  const weg = (...x) => _A.weg(...x);
  const mittigAlle = (...x) => _A.mittigAlle(...x);
  function bossRaum(teil) {
    leer();
    document.body.classList.add('boss');
    kopfLeiste(teil, 'boss', teil.boss);
     sinnVorladen(teil, teil.boss);
    lauf(teil, teil.boss, null, true);
  }

  const zahlBlock2 = (lv) => lv.pruefung ? lv.pruefung.length : lv.z4.length + lv.z5.length + 1 + ((lv.szene && lv.szene.saetze) || []).length;

  function eingang(lv, istBoss) {
    const box = el('div', 'eingang');
    box.append(sym(istBoss ? 'boss' : 'raute', 'gross'), el('h2', null, 'Jetzt du.'),
      el('p', null, 'Die letzten ' + zahlBlock2(lv) + ' ohne Stocken – dann leuchtet der Stern.'));
    return box;
  }

  function lauf(teil, lv, schalter, istBoss) {
    const seite = el('div', 'seite');
    const zeilen = [];
    for (const r of anlauf(lv.anlauf)) {
      const z = el('div', 'zeile anlauf');
      for (const s of r) z.append(el('span', null, faerbe(s)));
      z.dataset.block = '1';
      zeilen.push(z); seite.append(z);
    }
    seite.append(el('hr', 'trenner'));
    if (lv.pruefung) {
      for (const r of mische(lv.pruefung)) {
        const z = el('div', 'zeile buchstaben');
        for (const s of r) z.append(el('span', null, faerbe(s)));
        z.dataset.block = '2'; z.dataset.art = 'buchstaben'; z.dataset.text = r.join(' ');
        zeilen.push(z); seite.append(z);
      }
    } else {
      const zahlWoerter = lv.z4.length + lv.z5.length;
      for (const w of mische([...lv.z4, ...lv.z5, ...(lv.zMehr || [])]).slice(0, zahlWoerter)) { const z = el('div', 'zeile', wort(w)); z.dataset.block = '2'; z.dataset.text = w; zeilen.push(z); seite.append(z); }
      const sz = el('div', 'zeile ist-satz', satz(lv.z6)); sz.dataset.block = '2'; sz.dataset.text = lv.z6; zeilen.push(sz); seite.append(sz);
      for (const t of (lv.szene && lv.szene.saetze) || []) { const z = el('div', 'zeile ist-satz szene-satz', satz(t)); z.dataset.block = '2'; z.dataset.text = t; zeilen.push(z); seite.append(z); }
    }
    seite.classList.add('einzeln');
    const gewertet = zeilen.filter(z => z.dataset.block === '2'), id = istBoss ? 'boss' : lv.id;
    const stand = gewertet.map(() => ''), punktSetzen = (z, art) => { const n = gewertet.indexOf(z); if (n >= 0) { stand[n] = art; T.serie(stand); } };
    const mitte = el('div', 'la-mitte'); mitte.append(seite);
    const lohn = el('div', 'pl-lohn' + (licht[teil.id][id] ? ' da' : '')); lohn.append(sym(istBoss ? 'boss' : 'stern')); lohn.setAttribute('aria-hidden', 'true');
    const vorgezeigt = nebenKnopf('vorgezeigt', () => naechste(false));
    const T = platte({ bereich: istBoss ? 'station' : 'lesen', ort: teil.id + '|' + id, klasse: 'lauf-tisch vor-start', schalter, serie: { ziel: gewertet.length }, mitte, rechts: [lohn],
      haupt: { wort: 'weiter', tu: () => tun(), klasse: 'gelesen' }, neben: [vorgezeigt] });
    main.append(T.el);
    const zeilenEinpassen = () => {
      if (!seite.isConnected) return;
      const B = T.karte.clientWidth, H = T.karte.clientHeight, w = Math.min(B * .88, seite.clientWidth), h = Math.min(H * .74, seite.clientHeight); if (B < 60 || H < 40) return;
      for (const z of zeilen) {
        const s = z.style, satzart = z.classList.contains('ist-satz');
        if (!satzart) {
          s.flexWrap = 'nowrap'; s.width = 'max-content'; s.maxWidth = 'none'; s.fontSize = '100px';
          const g = 100 * Math.min(w / z.offsetWidth, h / z.offsetHeight, 3);
          if (g >= 44 || z.children.length < 2) { s.fontSize = Math.floor(g) + 'px'; continue; }
        }
        s.flexWrap = 'wrap'; s.width = '100%'; s.maxWidth = Math.floor(w) + 'px';
        for (let g = satzart ? Math.min(76, Math.max(40, H * .17)) : 96; g >= 16; g -= 2) { s.fontSize = g + 'px'; if (z.scrollHeight <= h + 1 && z.scrollWidth <= w + 1) break; }
      }
      mittigAlle(seite);
    };
    const feldEinpassen = () => {
      const f = mitte.firstElementChild; if (!f || f === seite || !f.matches('.sinn, .szene')) return;
      for (let z = 1.15; z >= .4; z -= .05) { f.style.setProperty('--zs', z.toFixed(2)); if (f.scrollHeight <= mitte.clientHeight + 1 && f.scrollWidth <= mitte.clientWidth + 1) break; }
    };
    if (window.ResizeObserver) { let b0 = ''; const ro = new ResizeObserver(() => { const b = T.karte.clientWidth + '|' + T.karte.clientHeight; if (b !== b0) { b0 = b; zeilenEinpassen(); feldEinpassen(); } }); ro.observe(T.karte); _A.abbau.push(() => ro.disconnect()); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { zeilenEinpassen(); feldEinpassen(); });
    zeilenEinpassen();

    let i = 0, ohneStocken = true, wechselt = false, nachLesen = null, inSchwelle = false, los = null;
    const tun = () => { if (los) los(); else if (nachLesen) nachLesen(); else naechste(true); };
    const kartenlicht = (art) => { T.golden(art === 'gold'); T.karte.classList.toggle('asche', art === 'asche'); };
    const gleichWach = () => setTimeout(() => { if (T.el.isConnected) T.haupt({ ruht: false }); }, ruhig() ? 300 : 700);
    const zeige = () => {
      zeilen.forEach((z, k) => z.classList.toggle('jetzt', k === i));
      kartenlicht('');
      if (zeilen[i].dataset.block === '2') punktSetzen(zeilen[i], 'jetzt');
      const b2 = zeilen[i].dataset.block === '2';
      T.haupt(b2 ? { wort: 'gelesen', zeichen: 'haken', ruht: false } : { wort: 'weiter', zeichen: null, ruht: false });
      vorgezeigt.classList.toggle('verborgen', !b2);
    };
    const steinOrt = (s) => stolper(teil, istBoss ? herkunft(teil, s) : lv);
    const schwelle = (alt) => {
      inSchwelle = true; vorgezeigt.classList.add('verborgen'); kartenlicht('');
      const box = eingang(lv, istBoss);
      los = () => { los = null; hinweisZu(); tausche(mitte, () => {
        box.remove(); if (alt) alt.classList.remove('nachklang');
        T.el.classList.remove('vor-start'); mitte.append(seite);
        inSchwelle = false; zeige(); zeilenEinpassen();
      }); };
      T.haupt({ wort: 'Los', zeichen: null, ruht: true }); gleichWach();
      tausche(mitte, () => { seite.remove(); mitte.append(box); });
      T.hauptKnopf.focus({ preventScroll: true });
    };
    const naechste = (gut) => {
      if (i >= zeilen.length || wechselt || inSchwelle) return;
      const z = zeilen[i];
      z.classList.remove('jetzt'); z.classList.add('nachklang');
      punktSetzen(z, gut ? 'gold' : 'asche');
      if (z.dataset.block === '2') {
        z.classList.add(gut ? 'gold' : 'erloschen'); kartenlicht(gut ? 'gold' : 'asche');
        const neu = [];
        for (const s of zeilenSteine(teil, z)) {
          const liste = steinOrt(s), k = liste.indexOf(s);
          if (gut && k >= 0) liste.splice(k, 1);
          if (!gut && k < 0) { liste.push(s); neu.push(s.replace(/-/g, '')); }
        }
        speichern(teil.id);
        if (!gut) steinFlug(z, neu.join(' '));
      } else z.classList.add('fertig');
      if (!gut) ohneStocken = false;
      i++;
      if (i >= zeilen.length) { if (lv.sinn) sinnprobe(); else if (lv.szene && lv.szene.aufgaben) szene(); else ende(); return; }
      if (z.dataset.block === '1' && zeilen[i].dataset.block === '2') { inSchwelle = true; setTimeout(() => { if (seite.isConnected) schwelle(z); }, ruhig() ? 0 : 200); return; }
      wechselt = true;
      setTimeout(() => {
        wechselt = false;
        if (!seite.isConnected) return;
        z.classList.remove('nachklang'); zeige(); kommt(zeilen[i], ruhig() ? 0 : 200, ruhig() ? 0 : 16, 340);
      }, ruhig() ? 120 : (z.dataset.block === '2' ? 340 : 100));
    };
    hoere(document, 'keydown', (e) => {
      if (e.target.closest?.('button')) return;
      if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); if (T.hauptKnopf.getAttribute('aria-disabled') !== 'true') tun(); }
      if ((e.key === 'v' || e.key === 'V' || e.key === 'ArrowDown') && zeilen[i]?.dataset.block === '2') { e.preventDefault(); naechste(false); }
    });
    zeige();
    if (zeilen[0] && zeilen[0].dataset.block === '2') schwelle(null);

    const nochmalLesen = (wahl, fehl, neu) => {
      if (fehl >= 2) ohneStocken = false;
      setTimeout(() => {
        if (!wahl.isConnected) return;
        wahl.classList.add('lesen');
        T.haupt({ wort: 'gelesen', zeichen: 'haken', ruht: false });
        nachLesen = () => { nachLesen = null; T.haupt({ ruht: true }); neu(); wahl.classList.remove('lesen'); };
      }, ruhig() ? 250 : 700);
    };
    const zumBild = (feld) => {
      T.haupt({ wort: 'gelesen', zeichen: 'haken', ruht: true }); vorgezeigt.classList.add('verborgen');
      setTimeout(() => { if (!seite.isConnected) return; tausche(T.tuch, () => { T.el.classList.add('breit'); kartenlicht(''); mitte.replaceChildren(feld); }, { ruhend: true }); feldEinpassen(); }, ruhig() ? 0 : 420);
    };
    const szene = () => {
      const feld = el('div', 'szene');
      const aufgaben = lv.szene.ziehe ? Array.from({ length: lv.szene.ziehe }, () => lv.szene.aufgaben[Math.floor(Math.random() * lv.szene.aufgaben.length)])
        : mische(lv.szene.aufgaben);
      let k = 0;
      const stelle = () => {
        const a = aufgaben[k];
        const frage = el('div', 'szene-frage');
        frage.append(a.wort ? wort(a.wort) : bild(a.bild, 'szene-vorlage'), el('span', 'szene-zeichen', '?'));
        const wahl = el('div', 'szene-wahl');
        let fertig = false, fehl = 0;
        const bilder = () => {
          fertig = false; wahl.replaceChildren();
          for (const b of mische(a.wahl.slice())) {
            const kn = knopf('szene-bild', bild(b), () => {
              if (fertig || kn.classList.contains('erloschen')) return;
              if (b !== a.richtig) { kn.classList.add('erloschen'); kn.setAttribute('aria-disabled', 'true'); fertig = true; nochmalLesen(wahl, ++fehl, bilder); return; }
              fertig = true; kn.classList.add('gold');
              setTimeout(() => { if (!feld.isConnected) return; k++; if (k < aufgaben.length) { tausche(feld, stelle); T.haupt({ ruht: true }); feldEinpassen(); } else ende(); }, ruhig() ? 250 : 900);
            });
            kn.dataset.b = b; wahl.append(kn);
          }
        };
        bilder();
        feld.replaceChildren(frage, wahl);
      };
      stelle();
      zumBild(feld);
    };
    const sinnprobe = () => {
      const sn = waehleSinn(teil, lv), feld = el('div', 'sinn');
      const wahl = el('div', 'sinn-wahl');
      let fertig = false, fehl = 0;
      const bilder = () => {
        fertig = false; wahl.replaceChildren();
        for (const b of mische(sn.wahl.slice())) {
          const kn = knopf('sinn-bild', LB.szeneBild(b, '', true), () => {
            if (fertig || kn.classList.contains('erloschen')) return;
            if (b.s !== sn.richtig) { kn.classList.add('erloschen'); kn.setAttribute('aria-disabled', 'true'); fertig = true; nochmalLesen(wahl, ++fehl, bilder); return; }
            fertig = true; kn.classList.add('gold'); wahl.classList.add('entschieden'); sammleSzene(sn.richtig);
            setTimeout(() => { if (feld.isConnected) ende(); }, ruhig() ? 250 : 1100);
          });
          kn.dataset.s = b.s; kn.setAttribute('aria-label', 'Bild ' + (wahl.children.length + 1));
          wahl.append(kn);
        }
      };
      bilder();
      feld.append(el('div', 'sinn-satz', satz(sn.satz)), wahl);
      zumBild(feld);
    };
    const ende = () => {
      const o = ortZu(teil, id), w = o && o.w;
      if (ohneStocken) {
        const schonGold = !!licht[teil.id][id];
        const wirdMeister = !istBoss && !schonGold && o && !o.ids.includes('boss') && o.ids.every(x => x === id || licht[teil.id][x]);
        if (!istBoss) setzeLesezeichen(teil, lv, (lv.blaetter || teil.blaetter)[0][0]);
        licht[teil.id][id] = true; speichern(teil.id);
        const stern = el('div', 'stern-gross'); const st = sym('stern'); stern.append(st);
        mitte.classList.add('ruht'); T.golden(true); T.karte.append(stern);
        setTimeout(() => lohn.classList.add('da'), ruhig() ? 0 : 700);
        kommt(stern, 0, 30, 700); klang('stern', 700);
        requestAnimationFrame(() => requestAnimationFrame(() => st.classList.add('an')));
        const zumWegNun = istBoss || wirdMeister;
        const ziel = zumWegNun ? () => weg() : () => titel(teil, schonGold ? { ort: w && w.id } : { ort: w && w.id, neu: id });
        const inhalt = zumWegNun ? sym('welt') : w ? WEG.ortBild(w.ort, 'klein', w.voegel) : sym('haus');
        T.neben(); T.haupt({ wort: 'weiter', zeichen: inhalt, tu: ziel, ruht: true }); T.hauptKnopf.classList.add('weiter-knopf'); gleichWach();
      } else {
        T.haupt({ wort: 'Nochmal', zeichen: null, tu: () => istBoss ? bossRaum(teil) : level(teil, lv, 'zeigen'), ruht: true }); gleichWach();
        T.neben(...(!istBoss && stolper(teil, lv).length ? [nebenKnopf('Stolpersteine', () => level(teil, lv, 'ueben', 'stolper'), sym('stein'))] : []));
        T.extra(nebenKnopf('zum Ort', () => titel(teil, { ort: w && w.id }), w ? WEG.ortBild(w.ort, 'klein', w.voegel) : sym('haus')));
      }
      if (lv.frage) { const fr = el('p', 'frage-begleitung'); fr.append(sym('mehr'), el('span', null, 'Frage: ' + lv.frage)); T.wahlFeld.replaceChildren(fr); kommt(fr, 200, 0); }
    };
  }

  bossRaum = sanft(bossRaum, 'beiTipp');
  return { bossRaum, lauf };
}
