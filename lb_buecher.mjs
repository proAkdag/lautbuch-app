import LB from './lb_schrift.mjs';
import LB_BILDDATEN from './lb_bilder_daten.mjs';
import LB_AUSGABE from './lb_ausgabe.mjs';
import folge from './lb_folge.mjs';
import { blaettere, schlageAuf, klappeZu } from './lb_buch_gang.mjs';
import { RAND, zeichnung, kante } from './lb_buch_rand.mjs';

const LB_BUECHER = (() => {
  'use strict';
  const NAME_KEY = 'lautbuch.name.v1', STAND_KEY = 'lautbuch.buecher.v1';
  const PK = (k) => window.LB_PROFIL ? window.LB_PROFIL.k(k) : k;
  const lies = (k, e) => { try { const v = localStorage.getItem(PK(k)); return v == null ? e : JSON.parse(v); } catch { return e; } };
  const schreib = (k, v) => { try { localStorage.setItem(PK(k), JSON.stringify(v)); } catch {} };
  const stand = () => Object.assign({ gefunden: {}, seite: {}, ohneName: false }, lies(STAND_KEY, {}) || {});
  const merke = (f) => { const s = stand(); f(s); schreib(STAND_KEY, s); };
  const name = () => String(lies(NAME_KEY, '') || '').trim();
  const L = () => LB;
  const daten = (k) => LB_BILDDATEN[k];
  const el = (tag, cls, inhalt) => L().el(tag, cls, inhalt);
  const knopf = (cls, inhalt, fn, label) => {
    const b = el('button', 'knopf ' + cls); b.type = 'button';
    if (inhalt != null) b.append(inhalt);
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    return b;
  };

  const reise = () => {
    const T = window.LAUTBUCH_TEILE || {}, F = folge.FOLGE.map(f => T[f.teil]).filter(Boolean);
    const seiten = [];
    for (const t of F) for (const lv of [...(t.level || []), t.boss].filter(Boolean)) {
      if (!lv.sinn) continue;
      const folge = [lv.z6, ...((lv.szene && lv.szene.saetze) || [])];
      const alle = [lv.sinn, ...(lv.sinnMehr || [])].sort((a, b) => folge.indexOf(a.satz) - folge.indexOf(b.satz));
      for (const sn of alle) {
        const b = sn.wahl.find(w => w.s === sn.richtig) || sn.wahl[0];
        if (sn !== lv.sinn && !daten(b.s)) continue;
        seiten.push({ satz: [sn.satz], sinnBild: b });
      }
    }
    return { id: 'reise', nach: 'ziel', kiste: true, titel: 'Mei-ne Rei-se', seiten };
  };
  const buch = (id) => id === 'reise' ? reise() : (window.LAUTBUCH_BUECHER || {})[id];
  const ids = () => [...Object.keys(window.LAUTBUCH_BUECHER || {}).sort(), 'reise'];
  const geschafft = (teil) => !!(lies('lautbuch.akt.' + teil + '.v1', {}) || {}).boss;

  const seitenBild = (s, cls, fassung = 'farbe') => {
    if (s.sinnBild) return daten(s.sinnBild.s) ? L().bild(s.sinnBild.s, cls, fassung) : L().szeneBild(s.sinnBild, cls);
    if (s.bild && daten(s.bild)) return L().bild(s.bild, cls, fassung);
    const p = el('div', 'buch-platzhalter ' + (cls || '')); p.setAttribute('aria-hidden', 'true');
    p.append(el('span', 'buch-platzhalter-zeichen', '❦'));
    return p;
  };
  const sv = (n, a, kinder = []) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); e.append(...kinder); return e; };
  const LINIE = { stroke: '#5a3d24', 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const MOTIV = {
    b1: () => [sv('path', Object.assign({ d: 'M68 52 q2 -14 14 -12 q9 2 7 10 q-2 6 -9 5 z', fill: '#8cbf6e' }, LINIE)),
      sv('circle', { cx: 81, cy: 46, r: 1.3, fill: '#5a3d24' }), sv('circle', { cx: 86, cy: 48, r: 1.3, fill: '#5a3d24' }),
      sv('ellipse', Object.assign({ cx: 48, cy: 62, rx: 32, ry: 5, fill: '#fffaf0' }, LINIE)),
      sv('path', Object.assign({ d: 'M24 60 V36 h48 V60 z', fill: '#e8c08f' }, LINIE)),
      sv('path', { d: 'M24 48 h48', stroke: '#fffaf0', 'stroke-width': 3 }),
      sv('path', Object.assign({ d: 'M22 36 q0 -8 26 -8 q26 0 26 8 q-4 5 -8 0 q-4 5 -8 0 q-4 5 -8 0 q-4 5 -8 0 q-4 5 -8 0 q-4 5 -8 0 q-2 3 -4 0 z', fill: '#fffaf0' }, LINIE)),
      ...[[36, 26], [48, 24], [60, 26]].map(([x, y]) => sv('circle', Object.assign({ cx: x, cy: y, r: 3.6, fill: '#b5485e' }, LINIE)))],
    b2: () => [sv('rect', Object.assign({ x: 18, y: 22, width: 64, height: 40, rx: 2, fill: '#f6e3bd' }, LINIE)),
      sv('path', Object.assign({ d: 'M18 23 L50 46 L82 23', fill: 'none' }, LINIE)),
      sv('circle', Object.assign({ cx: 50, cy: 46, r: 6, fill: '#d9705c' }, LINIE)),
      sv('circle', Object.assign({ cx: 16, cy: 14, r: 8, fill: '#fffaf0' }, LINIE)),
      sv('path', { d: 'M12 12 q3 -3 5 0 q-1 4 -5 0 M18 17 q3 -2 4 1 q-2 3 -4 -1', fill: '#2a2520' })],
    b3: () => [sv('rect', Object.assign({ x: 38, y: 16, width: 30, height: 38, fill: '#fffaf0', 'stroke-dasharray': '2.2 1.6' }, LINIE)),
      sv('path', { d: 'M42 42 q5 -6 10 0 t10 0 V50 H42 z', fill: '#6fa3c4' }),
      sv('path', Object.assign({ d: 'M48 34 q6 -10 12 -2 q-4 0 -6 3 z', fill: '#9bb6c8' }, LINIE)),
      sv('circle', { cx: 32, cy: 48, r: 10, fill: 'none', stroke: '#fffaf0', 'stroke-width': 1.6, opacity: .85 }),
      sv('path', { d: 'M18 46 q4 -3 8 0 t8 0 t8 0 M18 51 q4 -3 8 0 t8 0 t8 0', fill: 'none', stroke: '#fffaf0', 'stroke-width': 1.4, opacity: .85 })]
  };
  const umschlag = (b, cls) => {
    const k = 'buch-umschlag-' + b.id;
    if (daten(k)) return L().bild(k, cls);
    const p = el('div', 'buch-platzhalter buch-deckel deckel-' + (MOTIV[b.id] || b.id === 'reise' ? b.id : 'leer') + ' ' + (cls || ''));
    p.setAttribute('aria-hidden', 'true');
    if (b.id === 'reise') {
      const oval = el('div', 'deckel-oval'), erste = b.seiten.find(s => s.sinnBild ? daten(s.sinnBild.s) : daten(s.bild));
      if (erste) oval.append(seitenBild(erste, 'deckel-oval-bild'));
      p.append(oval, el('div', 'deckel-band'));
    } else if (MOTIV[b.id]) p.append(sv('svg', { viewBox: '0 0 100 75', class: 'deckel-motiv', 'aria-hidden': 'true' }, MOTIV[b.id]()));
    else p.append(el('span', 'buch-platzhalter-zeichen', '❦'));
    return p;
  };

  const sichtVon = (id) => { const k = document.documentElement.classList; return { boegen: k.contains('ohne-boegen') ? 'ohne' : 'mit', farben: k.contains('ohne-farben') ? 'ohne' : 'mit', ...((stand().sicht || {})[id] || {}) }; };
  const sichtSetzen = (e, s) => { for (const k of ['boegen', 'farben']) { e.classList.toggle('mit-' + k, s[k] === 'mit'); e.classList.toggle('blatt-ohne-' + k, s[k] === 'ohne'); } };
  const sichtSchalter = (sicht, um) => {
    const box = el('div', 'buch-sicht');
    for (const [k, text] of [['boegen', 'Silbenbögen'], ['farben', 'Lautfarben']]) {
      const x = knopf('buch-schalter', null, () => { um(k); x.setAttribute('aria-checked', String(sicht[k] === 'mit')); }); x.setAttribute('role', 'switch'); x.setAttribute('aria-checked', String(sicht[k] === 'mit')); x.dataset.sicht = k;
      x.append(el('span', null, text), el('span', 'buch-schieber')); box.append(x);
    }
    return box;
  };
  const titelSeite = (b, form, neu, schalter) => {
    const s = rahmen(el('div', 'buch-seite buch-titel ' + zierVon(b))), bf = el('div', 'buch-bildfeld'), t = el('div', 'buch-text'), innen = el('div', 'buch-text-innen');
    const zeile = el('div', 'buch-titelzeile', L().satz(form(b.titel)));
    if (daten('buch-umschlag-' + b.id)) { const r = el('div', 'buch-umschlag-rahmen'), schild = el('div', 'buch-schild'); schild.append(zeile); r.append(umschlag(b, 'buch-bild'), schild); bf.append(r); }
    else { bf.append(umschlag(b, 'buch-bild')); innen.append(zeile); }
    t.append(innen); s.append(bf, t);
    const n = name();
    if (n) { innen.append(el('div', 'buch-fuer', L().satz(form('Für ' + L().silbiere(n)))), schalter); return s; }
    if (stand().ohneName) { innen.append(schalter); return s; }
    const f = el('form', 'buch-name');
    const lab = el('label', 'buch-name-text', 'Für wen ist das Buch? (Name des Kindes, bleibt nur auf diesem Gerät)');
    const inp = el('input', 'buch-name-feld'); inp.type = 'text'; inp.autocomplete = 'off'; inp.maxLength = 24; inp.setAttribute('enterkeyhint', 'done');
    lab.append(inp);
    const ok = el('button', 'knopf buch-name-ok', 'Eintragen'); ok.type = 'submit';
    const ohne = knopf('buch-name-ohne', 'Ohne Namen', () => { merke(x => { x.ohneName = true; }); neu(); });
    f.append(lab, ok, ohne);
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = inp.value.trim(); if (v) { schreib(NAME_KEY, v); neu(); } });
    innen.append(f, schalter);
    return s;
  };
  const zierBild = (k, e) => { const d = daten(k); if (d && d.farbe) { e.style.backgroundImage = 'url("' + d.farbe + '")'; e.classList.add('gemalt'); } return e; };
  const glieder = (e, n) => { if (!e.classList.contains('gemalt')) for (let k = 0; k < n; k++) e.append(el('span', 'zier-glied')); return e; };
  const zierband = (b) => { const z = glieder(zierBild('buch-zierband-' + b.id, el('div', 'buch-zierband')), 12); z.setAttribute('aria-hidden', 'true'); return z; };
  const seitenzahl = (b, n) => { const z = zierBild('buch-plakette-' + b.id, el('span', 'buch-seitenzahl', String(n))); z.setAttribute('aria-hidden', 'true'); return z; };
  const vignette = (b) => { const v = glieder(zierBild('buch-vignette-' + b.id, el('div', 'buch-vignette')), 3); v.setAttribute('aria-hidden', 'true'); return v; };
  const klein = (id) => /^b0/.test(id);
  const zierVon = (b) => 'zier-' + (klein(b.id) ? 'klein' : ['b1', 'b2', 'b3'].includes(b.id) ? b.id : 'reise') + ' bz-' + b.id;
  const rahmen = (s) => { for (const w of ['links', 'rechts']) { const r = el('div', 'buch-rahmen ' + w); r.setAttribute('aria-hidden', 'true'); s.append(r); } return s; };
  const mitE = (b) => folge.FOLGE.findIndex(f => f.teil === b.nach) >= folge.FOLGE.findIndex(f => f.teil === 'e');
  const endSeite = (b, form, fertig) => {
    const s = el('div', 'buch-seite buch-ende ' + zierVon(b)), t = el('div', 'buch-text'), kranz = el('div', 'buch-kranz'), bf = el('div', 'buch-bildfeld');
    if (mitE(b)) kranz.append(el('div', 'buch-ende-wort', L().satz(form('En-de')))); else kranz.append(el('div', 'buch-ende-bild', umschlag(b, 'buch-ende-umschlag')));
    const k = knopf('buch-weglegen', null, fertig, 'Buch zumachen und weglegen'), d = el('span', 'buch-klein'); d.append(umschlag(b, 'buch-klein-bild')); k.append(d, el('span', 'buch-weglegen-wort', 'zumachen'));
    t.append(kranz); bf.append(k); s.append(bf, t); return rahmen(s);
  };
  const papierVon = (b) => getComputedStyle(blattProbe(b)).getPropertyValue('--papier').trim() || '#fffdf7';
  const blattProbe = (b) => { const e = el('i', 'bz-' + b.id); document.body.append(e); queueMicrotask(() => e.remove()); return e; };
  const bildKomp = (b, i, r, art, papier) => {
    const f = el('div', 'bk-bild'); f.append(seitenBild(b.seiten[i], 'bk-foto', art)); if (r.blick) f.classList.add('blick-' + r.blick); if (!r.alt && !r.papier) f.append(kante(papier, art === 'linie' ? '' : r.kante, i + 1)); return f;
  };
  const kompSeite = (b, i, form, r, nackt) => {
    const p = b.seiten[i], s = el('div', `buch-seite buch-komp ${r.lage} zier-b bz-${b.id}` + (r.alt ? ' alt' : '') + (r.papier ? ' p-' + r.papier : '') + (r.blick === 'fuss' ? ' fuss' : '') + (b.id.startsWith('b0') ? ' kurz' : b.id === 'b1' ? '' : ' lang')), bf = el('div', 'buch-bildfeld'), t = el('div', 'buch-text'), innen = el('div', 'buch-text-innen');
    if (!nackt) bf.append(bildKomp(b, i, r, 'farbe', papierVon(b))); for (const z of p.satz) innen.append(el('p', 'buch-satz', L().satz(form(z)))); t.append(innen);
    if (nackt) { if (r.l) s.classList.add('mit-l'); s.append(bf, t); return s; }
    s.append(bf, t, zeichnung(r, 'r')); if (r.l) { s.classList.add('mit-l'); s.append(zeichnung(r, 'ganz')); } s.append(seitenzahl(b, i + 1)); return s;
  };
  const textSeite = (b, i, form, nackt = false) => {
    const komp = RAND[b.id] && RAND[b.id][i]; if (komp) return kompSeite(b, i, form, komp, nackt);
    const p = b.seiten[i], s = el('div', 'buch-seite buch-zier ' + zierVon(b)), bf = el('div', 'buch-bildfeld'), t = el('div', 'buch-text'), innen = el('div', 'buch-text-innen');
    if (!nackt) bf.append(seitenBild(p, 'buch-bild'));
    innen.append(zierband(b));
    for (const z of p.satz) innen.append(el('p', 'buch-satz', L().satz(form(z))));
    if (i === b.seiten.length - 1 && !klein(b.id)) innen.append(vignette(b));
    t.append(innen); s.append(bf, t, seitenzahl(b, i + 1));
    return rahmen(s);
  };

  const pfeil = (zurueck) => {
    const p = daten('ding-pfeil') ? L().bild('ding-pfeil', 'buch-pfeil-bild') : el('span', 'buch-pfeil-zeichen', '➜');
    const h = el('span', 'buch-pfeil' + (zurueck ? ' zurueck' : '')); h.append(p); return h;
  };
  function oeffne(id, opt = {}) {
    const b = buch(id); if (!b) return;
    const form = opt.form || (x => x);
    document.querySelectorAll('.lb-buch').forEach(x => x.remove());
    const huelle = el('div', 'lb-buch'), koerper = el('div', 'buch-koerper bz-' + id), blatt = el('div', 'buch-blatt'), leiste = el('div', 'buch-leiste');
    koerper.append(el('div', 'buch-einband'), blatt); const ENDE = b.seiten.length + 1; let zuGeht = false;
    huelle.setAttribute('role', 'dialog'); huelle.setAttribute('aria-modal', 'true'); huelle.setAttribute('aria-label', b.titel.replace(/-/g, ''));
    let i = opt.vorn ? 0 : Math.min(stand().seite[id] || 0, b.seiten.length);
    const vor = knopf('buch-vor', pfeil(false), () => gehe(1), 'Weiter blättern');
    const zur = knopf('buch-zurueck', pfeil(true), () => gehe(-1), 'Zurück blättern');
    const zu = knopf('ikon schliessen buch-zu', '×', () => schliesse(), 'Buch schließen');
    const sicht = sichtVon(id), wahl = druckWahl(b, form, sicht), druck = knopf('buch-druck', 'Drucken', () => { if (wahl.hidden) wahl.dispatchEvent(new Event('auf')); wahl.hidden = !wahl.hidden; druck.setAttribute('aria-expanded', String(!wahl.hidden)); }, 'Buch als PDF');
    druck.setAttribute('aria-expanded', 'false'); wahl.addEventListener('zu', () => { wahl.hidden = true; druck.setAttribute('aria-expanded', 'false'); });
    const mitte = el('div', 'buch-mitte'); mitte.append(druck, wahl);
    leiste.append(zur, mitte, vor);
    huelle.append(koerper, leiste, zu);
    const passt = (s) => { const t = s && s.querySelector('.buch-text'); return !t || t.scrollHeight <= t.clientHeight + 1; };
    const schriftFinden = () => {
      const unten = blatt.clientHeight < 480 ? 16 : blatt.clientWidth < 500 ? 18 : 20, oben = 40;
      const folge = b.seiten.map((p, k) => [k, p.satz.join(' ').length]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
      const misst = (seiten, px) => { koerper.style.setProperty('--buch-schrift', px + 'px'); return seiten.every(passt); };
      const STUFEN = [40, 36, 32, 30, 28, 26, 24, 22, 20, 18, 16].filter(px => px <= oben && px >= unten);
      const baue = (k) => textSeite(b, k, form, true), lang = folge.slice(0, 3).map(baue); blatt.replaceChildren(...lang);
      let von = 0, bis = STUFEN.length - 1; while (von < bis) { const m = von + bis >> 1; if (misst(lang, STUFEN[m])) bis = m; else von = m + 1; }
      const rest = folge.slice(3, 24).map(baue); if (rest.length) { blatt.replaceChildren(...rest); while (von < STUFEN.length - 1 && !misst(rest, STUFEN[von])) von++; }
      const px = STUFEN[von];
      koerper.style.setProperty('--buch-schrift', px + 'px');
    };
    const rollHinweis = (s) => {
      const t = s.querySelector('.buch-text'); if (!t || passt(s)) return;
      t.classList.add('rollt'); const mehr = el('div', 'buch-mehr', '⌄'); mehr.setAttribute('aria-hidden', 'true'); s.append(mehr);
      const pruefe = () => { const ende = t.scrollTop + t.clientHeight >= t.scrollHeight - 2; t.classList.toggle('am-ende', ende); mehr.hidden = ende; };
      t.addEventListener('scroll', pruefe, { passive: true }); pruefe();
    };
    const fussZeigen = (s) => {
      const t = s.classList.contains('buch-zier') && s.querySelector('.buch-text'), innen = t && t.querySelector('.buch-text-innen'); if (!innen) return;
      const frei = t.clientHeight - parseFloat(getComputedStyle(t).paddingTop) - parseFloat(getComputedStyle(t).paddingBottom) - innen.offsetHeight; if (frei < 124 || t.querySelector('.buch-vignette')) return;
      innen.style.marginBottom = '0'; const f = el('div', 'buch-fuss'); f.setAttribute('aria-hidden', 'true'); t.append(f);
    };
    sichtSetzen(huelle, sicht);
    let einmal = false;
    const umschalten = (k) => { einmal = false; sicht[k] = sicht[k] === 'mit' ? 'ohne' : 'mit'; delete gewaehlt[k]; merke((x) => { ((x.sicht = x.sicht || {})[id] = x.sicht[id] || {})[k] = sicht[k]; }); sichtSetzen(huelle, sicht); };
    const nochmal = (s) => {
      if (einmal || sicht.boegen === 'ohne' || i !== ENDE) return;
      const k = knopf('buch-nochmal', 'noch einmal ohne Bögen', () => { einmal = true; sichtSetzen(huelle, { ...sicht, boegen: 'ohne' }); i = 1; zeige(-1); });
      (s.querySelector('.buch-text') || s).append(k);
    };
    let bereit = []; const vorholen = () => { bereit = [i, i - 2].map((k) => b.seiten[k]).filter(Boolean).map((p) => { const d = daten(p.sinnBild ? p.sinnBild.s : p.bild); if (!d || !d.farbe) return null; const im = new Image(); im.src = d.farbe; im.decode().catch(() => {}); return im; }); };
    const zeige = (richtung = 0) => {
      const s = i === 0 ? titelSeite(b, form, () => zeige(), sichtSchalter(sicht, umschalten)) : i === ENDE ? endSeite(b, form, () => schliesse()) : textSeite(b, i - 1, form), alt = blatt.querySelector('.buch-seite');
      nochmal(s);
      if (einmal && i === 0) { einmal = false; if (alt) alt.classList.add('buch-einmal'); sichtSetzen(huelle, sicht); }
      blatt.replaceChildren(s);
      fussZeigen(s);
      rollHinweis(s);
      if (richtung && alt) blaettere(blatt, alt, s, richtung);
      setTimeout(vorholen, 60); zur.setAttribute('aria-disabled', String(i === 0));
      merke(x => { x.seite[id] = i === ENDE ? 0 : i; if (i >= b.seiten.length) (x.gelesen = x.gelesen || {})[id] = true; });
    };
    const gehe = (d) => { if (zuGeht) return; const n = i + d; if (n < 0) return; if (n > ENDE) { schliesse(); return; } i = n; zeige(d); };
    let uhr = 0;
    const neuMessen = () => { clearTimeout(uhr); uhr = setTimeout(() => { if (!huelle.isConnected) return; schriftFinden(); zeige(); }, 160); };
    const aussen = () => { const a = el('div', 'buch-aussen'), schild = el('div', 'buch-schild'); schild.append(el('div', 'buch-titelzeile', L().satz(form(b.titel)))); a.append(umschlag(b, 'buch-deckel-bild'), schild); return a; };
    const platz = () => (opt.von && opt.von.isConnected ? opt.von : document.querySelector('.schienen-knopf[data-ziel="zimmer"] .schienen-bild, .schienen-knopf[data-ziel="zimmer"]'));
    function schliesse() {
      if (zuGeht) return; zuGeht = true; document.removeEventListener('keydown', taste); removeEventListener('resize', neuMessen); clearTimeout(uhr);
      klappeZu({ huelle, koerper, blatt, deckel: aussen(), platz: platz() }).then(() => { huelle.remove(); if (opt.zu) opt.zu(); });
    }
    const taste = (e) => { if (e.key === 'ArrowRight') gehe(1); else if (e.key === 'ArrowLeft') gehe(-1); else if (e.key === 'Escape') schliesse(); };
    document.addEventListener('keydown', taste);
    let x0 = null;
    blatt.addEventListener('pointerdown', (e) => { if (!e.target.closest('input, button')) x0 = e.clientX; });
    blatt.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) gehe(dx < 0 ? 1 : -1); });
    huelle.addEventListener('click', (e) => { if (e.target === huelle) schliesse(); });
    document.body.append(huelle);
    schriftFinden();
    zeige();
    addEventListener('resize', neuMessen);
    zu.focus({ preventScroll: true });
    schlageAuf({ huelle, koerper, blatt, deckel: aussen(), platz: opt.von && opt.von.isConnected ? opt.von : null });
  }

  function regalAuf(form = (x) => x) {
    document.querySelectorAll('.lb-regal').forEach(x => x.remove());
    const h = el('div', 'lb-regal'), bretter = el('div', 'regal-bretter');
    h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-label', 'Meine Bücher');
    for (const id of ids().filter(id => stand().gefunden[id])) {
      const b = buch(id), k = knopf('regal-buch', null, () => oeffne(id, { form, von: k.querySelector('.regal-deckel > *'), zu: () => k.focus({ preventScroll: true }) }), b.titel.replace(/-/g, ''));
      const deckel = el('span', 'regal-deckel'); deckel.append(umschlag(b, 'regal-bild')); k.append(deckel, el('span', 'regal-titel', L().satz(form(b.titel)))); bretter.append(k);
    }
    const schliesse = () => { h.remove(); document.body.classList.remove('am-regal'); document.removeEventListener('keydown', taste); document.removeEventListener('click', leiste, true); removeEventListener('resize', lage); };
    const leiste = (e) => { if (e.target.closest && e.target.closest('.schienen-knopf')) schliesse(); };
    const lage = () => { const s = document.querySelector('.schiene'), r = s && s.getBoundingClientRect(), hoch = r && r.height > r.width; h.style.left = r && r.width && hoch ? r.right + 'px' : '0px'; h.style.bottom = r && r.width && !hoch ? innerHeight - r.top + 'px' : '0px'; };
    document.addEventListener('click', leiste, true); addEventListener('resize', lage); lage();
    const taste = (e) => { if (e.key === 'Escape' && !document.querySelector('.lb-buch')) schliesse(); };
    document.addEventListener('keydown', taste);
    const zu = knopf('ikon schliessen buch-zu', '×', schliesse, 'Regal schließen');
    h.append(bretter, zu); document.body.append(h); document.body.classList.add('am-regal'); zu.focus({ preventScroll: true });
  }

  const AUSSCHNITT = { b2: [0, 1200], b3: [430, 770], reise: [115, 870] }, DB = 1191, DH = 1685;
  async function deckelBild(b, art, hinten) {
    const d = daten('buch-umschlag-' + b.id), src = d && ((art === 'linie' && d.linie) || d.farbe); if (!src) return null;
    const im = new Image(); im.src = src; try { await im.decode(); } catch { return null; }
    const k = im.naturalWidth / 1200, [x, w] = AUSSCHNITT[b.id] || [210, 780], m = DB / w, c = document.createElement('canvas'); c.width = DB; c.height = DH; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, DB, DH);
    let y = 0; if (!hinten) { g.drawImage(im, x * k, 0, w * k, 870 * k, 0, 0, DB, 870 * m); y = 870 * m; }
    for (let i = 0; y < DH; i++, y += 170 * m) { g.save(); if (i % 2 === 0) { g.translate(0, y + 170 * m); g.scale(1, -1); } else g.translate(0, y); g.drawImage(im, x * k, 700 * k, w * k, 170 * k, 0, 0, DB, 170 * m + 1); g.restore(); }
    if (hinten) {
      const mx = DB / 2, my = DH * .44; g.beginPath(); g.arc(mx, my, 300, 0, 7); g.fillStyle = '#fffdf7'; g.fill(); g.save(); g.beginPath(); g.arc(mx, my, 188, 0, 7); g.clip();
      const [ax, aw] = { b2: [390, 420], b3: [760, 380], reise: [330, 540] }[b.id] || [300, 600], ay = { b2: 230, b3: 60, reise: 110 }[b.id] ?? 40; g.drawImage(im, ax * k, ay * k, aw * k, aw * k, mx - 188, my - 188, 376, 376); g.restore();
    }
    const r = g.createLinearGradient(hinten ? DB : 0, 0, hinten ? DB - 62 : 62, 0);
    [[0, 'rgb(42 26 16 / .5)'], [.7, 'rgb(42 26 16 / .14)'], [.86, 'rgb(255 255 255 / .22)'], [1, 'rgb(255 255 255 / 0)']].forEach(([s, f]) => r.addColorStop(s, f)); g.fillStyle = r; g.fillRect(hinten ? DB - 62 : 0, 0, 62, DH);
    const aus = el('img', 'buch-pdf-deckelbild'); aus.alt = ''; aus.src = c.toDataURL('image/jpeg', .9); c.width = c.height = 0; return aus;
  }

  const ZIER = { b0a: ['start/bz-b0a-muster.svg', 'start/bz-b0a-kranz.svg'], b0b: ['start/bz-b0b-muster.svg', 'start/bz-b0b-kranz.svg'], b0c: ['start/bz-b0c-muster.svg', 'start/bz-b0c-kranz.svg'], b0d: ['start/bz-b0d-muster.svg', 'start/bz-b0d-kranz.svg'], b0e: ['start/bz-b0e-muster.svg', 'start/bz-b0e-kranz.svg'],
    b1: ['start/bz-b1-muster.svg', 'start/bz-b1-kranz.svg'], b2: ['start/bz-b2-muster.svg', 'start/bz-b2-kranz.svg'], b3: ['start/bz-b3-muster.svg', 'start/bz-b3-kranz.svg'], reise: ['start/bz-reise-muster.svg', 'start/bz-reise-kranz.svg'] };
  const kranzBild = (b) => { const d = el('div', 'buch-pdf-kranz'), i = el('img'); i.alt = ''; i.src = ZIER[b.id][1]; d.append(i); return d; };
  async function musterBild(b) {
    const im = new Image(); im.src = ZIER[b.id][0]; try { await im.decode(); } catch { return null; }
    const c = document.createElement('canvas'); c.width = DB; c.height = DH; const g = c.getContext('2d'), s = 198; g.fillStyle = papierVon(b); g.fillRect(0, 0, DB, DH);
    for (let y = 0; y < DH; y += s) for (let x = 0; x < DB; x += s) g.drawImage(im, x, y, s, s);
    const aus = el('img', 'buch-pdf-deckelbild'); aus.alt = ''; aus.src = c.toDataURL('image/jpeg', .9); c.width = c.height = 0; return aus;
  }

  const passeDruck = (komps) => {
    if (!komps.length) return; const buehne = el('div', 'lb-pdf-buehne'); buehne.style.width = '794px';
    for (const s of komps) { const a4 = el('div', 'lb-pdf-seite'); a4.style.width = '794px'; a4.style.height = '1123px'; a4.append(s); buehne.append(a4); } document.body.append(buehne);
    const hoch = () => komps.map((s) =>  (s.querySelector('.buch-pdf-text')).offsetHeight); let texte = [], bild = 0;
    suche: for (const schrift of [34, 32, 30, 28, 26, 24]) { komps.forEach((s) => s.style.setProperty('--ps', schrift + 'px')); texte = hoch(); for (bild of [595, 555, 515, 475]) if (Math.max(...texte) + bild + 27 + 104 + 34 <= 1123) break suche; }
    komps.forEach((s, i) => { s.style.setProperty('--pb', bild + 'px'); s.style.setProperty('--pr', Math.min(190, 1123 - bild - texte[i] - 27 - 8 - 34) + 'px'); }); buehne.remove();
  };
  const MALFRAGE = { b0a: 'Was tanzt da?', b0b: 'Wo ist das Schaf?', b0c: 'Was tut das Ze-bra nun?', b0d: 'Was ist nun im Korb?', b0e: 'Wer kommt noch zu Le-o?',
    b1: 'Was ist auf dei-nem Ku-chen?', b2: 'Wer kommt noch zum Fest?', b3: 'Was malst du für den Del-fin?', reise: 'Wo-hin geht die Rei-se wei-ter?' };
  const malSeite = (b, form, art) => {
    const s = el('div', 'buch-pdf bl-malen ' + zierVon(b) + (art === 'linie' ? ' linie' : '')), kopf = el('div', 'bl-malfrage');
    kopf.append(sv('svg', { viewBox: '0 0 48 48', width: 58, height: 58, fill: 'none', stroke: '#2c1810', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': 'true' }, [
      sv('path', { d: 'M7 41l3-11L33 7l8 8-23 23z', fill: art === 'linie' ? '#fff' : '#f2c14e' }), sv('path', { d: 'M10 30l8 8M28 12l8 8' }), sv('path', { d: 'M7 41l1.4-5 3.6 3.6z', fill: '#2c1810' })]), L().satz(form(MALFRAGE[b.id])));
    s.append(kopf, el('div', 'bl-malrahmen')); return s;
  };
  const gewaehlt =  ({});
  function druckWahl(b, form, sicht) {
    const box = el('div', 'buch-druck-wahl'); box.hidden = true; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Drucken');
    const ZEILEN = [['form', 'Größe', [['seite', 'ganze Seiten'], ['falt', 'Faltheft']]], ['bild', 'Bilder', [['farbe', 'farbig'], ['linie', 'zum Ausmalen']]],
      ['boegen', 'Silbenbögen', [['mit', 'mit'], ['ohne', 'ohne']]], ['farben', 'Lautfarben', [['mit', 'mit'], ['ohne', 'ohne']]]].filter(([k]) => k !== 'form' || b.id !== 'reise');
    const jetzt = () => ({ form: 'seite', bild: 'farbe', boegen: sicht.boegen, farben: sicht.farben, ...gewaehlt, ...(b.id === 'reise' ? { form: 'seite' } : {}) });
    const knoepfe = ZEILEN.flatMap(([k, , w]) => w.map(([wert, text]) => { const x = knopf('buch-druck-art', text, () => { gewaehlt[k] = wert; zeig(); }); x.dataset.druck = k + ':' + wert; return x; }));
    const zeig = () => { const j = jetzt(); knoepfe.forEach((x) => { const [k, w] = x.dataset.druck.split(':'); x.setAttribute('aria-pressed', String(j[k] === w)); }); };
    for (const [k, text] of ZEILEN) { const g = el('div', 'buch-druck-paar'), z = el('div', 'buch-druck-zeile'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', text); g.append(...knoepfe.filter((x) => x.dataset.druck.startsWith(k + ':'))); z.append(el('span', null, text), g); box.append(z); }
    box.append(knopf('buch-druck-los', 'PDF erstellen', () => { const j = jetzt(); box.dispatchEvent(new Event('zu')); drucken(b, form, j.bild, j.form === 'falt', j); }));
    box.addEventListener('auf', zeig); return box;
  }
  let druckt = false;
  async function drucken(b, form, art, falt = false, { boegen = 'mit', farben = 'mit' } = {}) {
    if (druckt) return; druckt = true; let vorn = null, hinten = null, muster = null;
    try { vorn = await deckelBild(b, art, false); hinten = await deckelBild(b, art, true); muster = await musterBild(b); } finally { druckt = false; }
    const seite = (inhalt) => { const s = el('div', 'buch-pdf'); s.append(inhalt); return s; };
    const titel = el('div', 'buch-pdf-titel');
    titel.append(umschlag(b, 'buch-pdf-bild'), el('div', 'buch-pdf-titelzeile', L().satz(form(b.titel))));
    const fuer = () => (name() ? el('div', 'buch-pdf-fuer', L().satz(form('Für ' + L().silbiere(name())))) : null);
    const aussen = (bildE, ...rest) => { const s = el('div', 'buch-pdf buch-pdf-aussen ' + zierVon(b)); s.append(bildE, ...rest); return s; };
    const vorsatz = (mitName) => { const s = el('div', 'buch-pdf buch-pdf-vorsatz ' + zierVon(b) + (art === 'linie' ? ' linie' : '')), f = mitName && fuer(); if (muster && art !== 'linie') s.append(muster.cloneNode()); s.append(el('div', 'buch-pdf-vorsatz-rand')); if (f) { const sch = el('div', 'buch-pdf-schild'); sch.append(f); s.append(sch); } return s; };
    const schlussblatt = () => { const s = el('div', 'buch-pdf buch-pdf-ende ' + zierVon(b)), kr = kranzBild(b); if (mitE(b)) kr.append(el('div', 'buch-ende-wort', L().satz(form('En-de')))); s.append(kr); return s; };
    const seiten = [], komps = [];
    if (vorn) { const sch = el('div', 'buch-pdf-schild unten'); sch.append(el('div', 'buch-pdf-titelzeile', L().satz(form(b.titel)))); seiten.push(aussen(vorn, sch)); if (falt || name()) seiten.push(vorsatz(true)); }
    else { const f = fuer(); if (f) titel.append(f); seiten.push(seite(titel)); }
    const kleiner = b.seiten.some(p => p.satz.join(' ').length > 140);
    b.seiten.forEach((p, k) => {
      const komp = RAND[b.id] && RAND[b.id][k];
      if (komp) {
        const g = el('div', `buch-pdf buch-pdf-komp ${komp.lage} ${zierVon(b)}` + (komp.alt || komp.papier ? ' rand' : '') + (art === 'linie' ? '' : komp.alt ? ' alt' : komp.papier ? ' p-' + komp.papier : '')), tx = el('div', 'buch-pdf-text');
        for (const z of p.satz) tx.append(el('p', 'buch-pdf-satz', L().satz(form(z)))); g.append(bildKomp(b, k, komp, art, '#ffffff'), tx, zeichnung(komp, 'r', art === 'linie'), seitenzahl(b, k + 1)); seiten.push(g); komps.push(g); return;
      }
      const s = el('div', 'buch-pdf-inhalt');
      s.append(seitenBild(p, 'buch-pdf-bild', art)); if (!klein(b.id)) s.append(zierband(b));
      for (const z of p.satz) s.append(el('p', 'buch-pdf-satz', L().satz(form(z))));
      if (k === b.seiten.length - 1 && !klein(b.id)) s.append(vignette(b));
      const pdf = seite(s); pdf.classList.add('buch-zier', ...zierVon(b).split(' ')); if (kleiner) pdf.classList.add('klein');
      pdf.append(seitenzahl(b, k + 1));
      seiten.push(pdf);
    });
    const malen = MALFRAGE[b.id] ? malSeite(b, form, art) : null; if (malen) seiten.push(malen);
    if (hinten) {
      if (falt) {
        const fehlt = (4 - (seiten.length + 1) % 4) % 4; if (!fehlt && malen && mitE(b)) malen.append(el('div', 'bl-ende', L().satz(form('En-de'))));
        if (fehlt >= 1) seiten.push(schlussblatt()); if (fehlt >= 2) seiten.push(vorsatz(false)); if (fehlt >= 3) seiten.splice(2, 0, seite(titel));
      } else seiten.push(schlussblatt());
      seiten.push(aussen(hinten, kranzBild(b)));
    }
    for (const s of seiten) sichtSetzen(s, { boegen, farben });
    passeDruck(komps);
    const zusatz = [falt && 'Faltheft', art === 'linie' && 'zum Ausmalen', boegen === 'ohne' && 'ohne Bögen', farben === 'ohne' && 'ohne Lautfarben'].filter(Boolean).join(', ');
    LB_AUSGABE.pdf(seiten, b.titel.replace(/-/g, '') + (zusatz ? ' ' + zusatz : '') + '.pdf', { falt });
  }

  return {
    liste: () => ids().map(id => { const b = buch(id); const s = stand(); return { id, nach: b.nach, titel: b.titel, kiste: !!b.kiste, gefunden: !!s.gefunden[id], gelesen: !!(s.gelesen || {})[id] }; }),
    amOrt: (teil) => ids().filter(id => { const b = buch(id); return b && b.nach === teil && geschafft(teil) && !stand().gefunden[id]; }),
    aufheben: (id) => merke(s => { s.gefunden[id] = true; }),
    gefunden: () => ids().filter(id => stand().gefunden[id]),
    oeffne, regalAuf,
    regal: (id) => { const b = buch(id); return b ? umschlag(b, 'buch-regal-bild') : null; },
    titel: (id) => (buch(id) || {}).titel
  };
})();

window.LB_BUECHER = LB_BUECHER;
export default LB_BUECHER;
