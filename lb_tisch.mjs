import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import { ruhig, anim, fertigVon, kommt, geht, tausche } from './lb_bewegung.mjs';
import { knopf } from './lb_knopf.mjs';
import { licht, speichern, einst, einstSpeichern, boegenZeigen, lies, schreib } from './lb_speicher.mjs';
import WEG from './lb_weg.mjs';
import { ding, rege, halte } from './lb_dinge.mjs';
import { wirdStein } from './lb_stein.mjs';
import { klang } from './lb_klang.mjs';
import { platte as tischplatte, nebenKnopf, rundKnopf, zeichen } from './lb_platte.mjs';
const { el, faerbe, wort, sym } = LB;
const TEILE =  (window).LAUTBUCH_TEILE;

const TISCH_KEY = 'lautbuch.tisch.v1';
const GANZ = 1;
const ANTEIL_STEIN = .3;
const ANTEIL_GOLD = .12;
const ARBEIT = 3;
const ABSTAND = 3;
const SCHWELLE_WISCHEN = 60, WISCHEN_STEIL = 1.5, SCHWUNG_MS = 300, STIFT_MS = 2000;
const SVGNS = 'http://www.w3.org/2000/svg';
export const sv = (name, attr, kinder = []) => { const e = document.createElementNS(SVGNS, name); for (const k in attr) e.setAttribute(k, String(attr[k])); e.append(...kinder); return e; };

export function zieheKarte(pool, art, gezogen, zuletzt, zufall = Math.random) {
  const rest = pool.filter(s => art(s) !== 'gold').length, gold = ANTEIL_GOLD * rest / pool.length;
  const abstand = Math.min(ABSTAND, pool.length - 1, rest ? Math.max(1, rest - 1) : ABSTAND);
  const gesperrt = abstand > 0 ? zuletzt.slice(-abstand) : [];
  const frei = pool.filter(s => !gesperrt.includes(s));
  const je = { offen: [], stein: [], gold: [] };
  for (const s of frei) je[art(s)].push(s);
  const w = zufall();
  let topf = w < ANTEIL_STEIN ? je.stein : w < ANTEIL_STEIN + gold ? je.gold : je.offen;
  if (!topf.length) topf = je.offen.length ? je.offen : je.stein.length ? je.stein : je.gold;
  const gewicht = topf.map(s => 1 / Math.pow(1 + (gezogen.get(s) || 0), 2));
  let r = zufall() * gewicht.reduce((a, b) => a + b, 0);
  for (let i = 0; i < topf.length; i++) { r -= gewicht[i]; if (r <= 0) return topf[i]; }
  return topf[topf.length - 1];
}

const rueckBild = (name) => { const d = ding(name); d.setAttribute('preserveAspectRatio', 'none'); return d; };
export const karteForm = (knoten) => {
  const k = el('div', 'kt-karte'), t = el('div', 'kt-text'); t.append(knoten);
  k.append(sv('svg', { class: 'kt-rand', 'aria-hidden': 'true' }, [sv('rect', { class: 'kt-linie' }), sv('rect', { class: 'kt-goldlinie leer' })]), t, el('div', 'kt-rueck', rueckBild('rueckenblau_fein')));
  return k;
};
export const randMessen = (k) => {
  const w = k.clientWidth, h = k.clientHeight, r = Math.min(30, h * .1), i = 5, svg = k.querySelector('.kt-rand');
  if (!w || !h) return 0;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  for (const e of svg.children) for (const [a, v] of Object.entries({ x: i, y: i, width: w - 2 * i, height: h - 2 * i, rx: r })) e.setAttribute(a, String(v));
  return 2 * (w - 2 * i - 2 * r) + 2 * (h - 2 * i - 2 * r) + 2 * Math.PI * r;
};
export const textPassen = (k) => {
  const t = k.querySelector('.kt-text'), h = k.clientHeight, w = k.clientWidth; if (!h || !w) return;
  t.style.fontSize = '100px';
  t.style.fontSize = Math.floor(100 * Math.min(w * .84 / t.scrollWidth, h * .7 / t.offsetHeight, 3)) + 'px';
};
const SILBE_MS = 520, SILBE_LETZT = 700, laeufe = new WeakMap();
export const silbenLicht = (wo) => {
  const l = [...wo.querySelectorAll('.silbe')]; (laeufe.get(wo) || []).forEach(clearTimeout);
  const nur = (b) => l.forEach(x => x.classList.toggle('licht', x === b)); nur(null);
  laeufe.set(wo, l.map((b, i) => setTimeout(() => { nur(b); klang('silbe_leuchtet'); }, 20 + i * SILBE_MS)).concat(l.length ? setTimeout(() => nur(null), (l.length - 1) * SILBE_MS + SILBE_LETZT) : []));
};
const TIPP_MS = 500, TIPP_WEIT = 12;
export const gesten = (mitte, { links, rechts, tipp }) => {
  let zeiger = null, x0 = 0, y0 = 0, t0 = 0, nurZeigen = false, stiftBis = 0;
  const stift = (e) => { if (e.pointerType === 'pen') stiftBis = performance.now() + STIFT_MS; };
  mitte.addEventListener('pointerdown', (e) => { stift(e); if (zeiger !== null) return; zeiger = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); nurZeigen = e.pointerType === 'pen' || performance.now() < stiftBis; });
  mitte.addEventListener('pointermove', stift);
  for (const ev of ['pointercancel', 'pointerleave']) mitte.addEventListener(ev, (e) => { if (e.pointerId === zeiger) zeiger = null; });
  mitte.addEventListener('pointerup', (e) => {
    stift(e); if (e.pointerId !== zeiger) return; zeiger = null;
    const dx = e.clientX - x0, dy = e.clientY - y0, ms = performance.now() - t0; if (nurZeigen) return;
    if (tipp && ms <= TIPP_MS && Math.hypot(dx, dy) <= TIPP_WEIT && !e.target.closest('button')) { tipp(); return; }
    if (ms > SCHWUNG_MS) return;
    if (Math.abs(dx) < SCHWELLE_WISCHEN || Math.abs(dx) < WISCHEN_STEIL * Math.abs(dy)) return;
    if (dx < 0) links(); else rechts();
  });
};

export function tischModul(_A) {
  const { hoere, main, ortZu, einpassen, inForm, schreibSchalter, gruppe, setzeLesezeichen, stolper } = _A;
  const ruhe = (...x) => _A.ruhe(...x);
  const mittigAlle = (...x) => _A.mittigAlle(...x);
  const level = (...x) => _A.level(...x);

  function tisch(teil, lv, wechsel, startBlatt) {
    document.body.classList.add('im-tisch', 'ohne-unten');
    const steine = stolper(teil, lv);
    const blaetter = (lv.blaetter || teil.blaetter).concat([['stolper', 'Stolpersteine']]);
    let art = blaetter.some(b => b[0] === startBlatt) ? startBlatt : blaetter[0][0];
    let umfang = 'lektion';
    let pool = [], gezogen = new Map(), zuletzt = [], verlauf = [], jetzt = null, gesperrt = false, heil = new Set();

    const alles = lies(TISCH_KEY, {}) || {};
    const fach = () => [teil.id, lv.id, art, teil.festerFall ? 'fest' : einst.schreibung].join('|');
    const stufe = (s) => (alles[fach()] || {})[s] || 0;
    const setzeStufe = (s, n) => { const f = alles[fach()] ||= {}; if (n) f[s] = n; else delete f[s]; schreib(TISCH_KEY, alles); };

    const listen = () => teil.level.map(l => (licht[teil.id].stolper || {})[l.id] || []);
    const alleSteine = () => [...new Set(listen().flat())];
    const steinName = (s) => !teil.festerFall ? s : (alleSteine().concat((lv[art] || []).flat()).find(x => x.toLowerCase() === s) || s);
    const istStein = (s) => (art === 'stolper' && umfang === 'alle' ? alleSteine() : steine).includes(steinName(s));
    const steinRaus = (s) => { const n = steinName(s); const wo = listen().filter(l => l.includes(n)); wo.forEach(l => l.splice(l.indexOf(n), 1)); speichern(teil.id); return wo.length > 0; };
    const steinRein = (s) => { const n = steinName(s); if (!steine.includes(n)) { steine.push(n); speichern(teil.id); } };

    const istGold = (s) => art === 'stolper' ? heil.has(s) : stufe(s) >= GANZ;
    const sorte = (s) => art === 'stolper' ? (heil.has(s) ? 'gold' : 'offen') : istStein(s) ? 'stein' : istGold(s) ? 'gold' : 'offen';
    const poolBauen = () => {
      const roh = art === 'stolper' ? (umfang === 'alle' ? alleSteine() : steine.slice()) : lv[art].flat();
      return [...new Set(teil.festerFall ? roh.map(s => s.toLowerCase()) : roh)];
    };
    const istWort = () => art === 'ketten' || art === 'woerter' || (art === 'stolper' && teil.art !== 'prolog');
    const formVon = (s) => inForm(s, art === 'stolper' ? (teil.art === 'prolog' ? 'buchstaben' : 'woerter') : art, true);
    const setzen = (f) => istWort() ? wort(f) : faerbe(f);

    const stapel = knopf('kt-stapel', [ding('ablage_fein', 'kt-ablage'), el('span', 'kt-lagen')], () => tafelAuf(), 'alle Karten ansehen');
    const gold = el('div', 'kt-gold'); gold.append(ding('ablage_fein', 'kt-ablage'), el('span', 'kt-lagen')); gold.setAttribute('aria-hidden', 'true');
    const mitte = el('div', 'kt-mitte');
    const schaleB = ding('schale', 'kt-schale-bild');
    const schale = nebenKnopf('gestolpert', () => gestolpert(), schaleB, 'kt-schale');
    const zurueckK = rundKnopf(sym('zurueck'), () => zurueck(), 'vorige Karte', 'kt-zurueck');
    const weiterK = nebenKnopf('Weiter üben', () => { weiterUeben = true; ruheAus(); naechste(); }, sym('stapel'), 'kt-weiter');
    const werkzeugK = rundKnopf(sym('fall'), () => werkzeugAuf(), 'Schrift', 'kt-werkzeug-knopf');
    werkzeugK.setAttribute('aria-expanded', 'false');
    const BILD = { tafel: 'silben', ketten: 'ketten', gemischt: 'ketten', woerter: 'woerter', stolper: 'stein' };
    const LESEN = { wort: 'gelesen', zeichen: 'haken', tu: () => gelesen(), ruht: false };
    const T = tischplatte({ bereich: 'lesen', ort: teil.id + '|' + lv.id, klasse: 'kt-platte', wechsel,
      auswahl: blaetter.map(([k, name]) => ({ id: k, zeichen: BILD[k] || 'silben', wort: name, klasse: k === 'stolper' ? 'stolper-reiter' : '' })), wahl: art,
      beiWahl: (k) => { if (k !== art || uebersicht) { art = k; blatt(); } },
      links: [stapel], mitte, offen: true, rechts: [gold], haupt: { ...LESEN, klasse: 'kt-gelesen' }, neben: [zurueckK, schale, weiterK], extra: [werkzeugK] });
    const platte = T.el;
    main.append(platte);
    let hauptUhr = 0;
    const hauptWechsel = (h) => { clearTimeout(hauptUhr); T.haupt({ ...h, ruht: true }); hauptUhr = setTimeout(() => T.haupt({ ruht: false }), ruhig() ? 300 : 700); };
    const lesenAn = (da = true) => { clearTimeout(hauptUhr); T.haupt({ ...LESEN, ruht: !da }); };
    const ruheAus = () => { platte.classList.remove('alles-gold', 'ziel-zeigen'); mitte.querySelectorAll('.kt-gold-ruhe').forEach(x => x.remove()); lesenAn(); };

    const karteBauen = (s, f) => {
      const k = karteForm(setzen(f));
      if (art === 'stolper' && umfang === 'alle') {
        const n = steinName(s), von = teil.level.find(l => ((licht[teil.id].stolper || {})[l.id] || []).includes(n)), o = von && von !== lv ? ortZu(teil, von.id) : null;
        if (o) { const h = el('span', 'herkunft'); h.setAttribute('aria-hidden', 'true'); h.append(WEG.ortBild(o.w.ort, 'klein', o.w.voegel)); k.append(h); }
      }
      k.classList.toggle('stein', art !== 'stolper' && istStein(s));
      return k;
    };
    const randSetzen = (k, n, vorher) => {
      const L = randMessen(k), g = k.querySelector('.kt-goldlinie'); if (!L) return null;
      const an = (x) => L * (1 - Math.min(GANZ, x) / GANZ);
      g.style.strokeDasharray = `${L} ${L}`; g.style.strokeDashoffset = String(an(n));
      g.classList.toggle('leer', !n); k.classList.toggle('ganz', n >= GANZ);
      return vorher === undefined || ruhig() || vorher === n ? null
        : anim(g, [{ strokeDashoffset: String(an(vorher)) }, { strokeDashoffset: String(an(n)) }], { duration: 420, easing: 'cubic-bezier(.4,0,.3,1)' });
    };
    const passen = (k) => { if (!k || !k.isConnected) return; textPassen(k); mittigAlle(k); randSetzen(k, art === 'stolper' ? 0 : stufe(jetzt.s)); };

    const lagen = (wo, n, von, farbe) => {
      const l = wo.querySelector('.kt-lagen'), z = n ? Math.max(1, Math.round(n / Math.max(1, von) * 9)) : 0;
      while (l.children.length < z) l.append(el('i', 'kt-lage'));
      while (l.children.length > z) l.lastChild.remove();
      [...l.children].forEach((x, i) => {
        const art = farbe + (i === z - 1 ? '_fein' : '');
        if (x.dataset.art !== art) { x.dataset.art = art; x.replaceChildren(ding(art)); }
        x.style.transform = `translate(${(i % 3 - 1) * .8}px, ${-i * 2.6}px)`;
      });
      wo.classList.toggle('leer', !z);
    };
    const steinOffen = () => !jetzt ? 0 : Number(art === 'stolper' ? !heil.has(jetzt.s) : steine.includes(steinName(jetzt.s)));
    const steinZahl = () => Math.max(0, Math.min(7, (art === 'stolper' ? pool.length - heil.size : steine.length) - steinOffen() - fluege.size));
    const mengenZeigen = () => {
      const liegt = pool.filter(s => !jetzt || s !== jetzt.s), fertig = liegt.filter(s => sorte(s) === 'gold').length;
      lagen(stapel, liegt.length - fertig, pool.length, 'rueckenblau'); lagen(gold, fertig, pool.length, 'rueckengold');
      halte(schaleB, steinZahl());
      ruhe(zurueckK, !verlauf.length); T.reiterGold(blattGold);
    };

    const blattGold = (k) => {
      if (k === 'stolper' || !lv[k]) return false;
      const karten = [...new Set(lv[k].flat().map(s => teil.festerFall ? s.toLowerCase() : s))], vor = [teil.id, lv.id, k, ''].join('|');
      return Object.keys(alles).some(f => f.startsWith(vor) && karten.every(s => (alles[f][s] || 0) >= GANZ));
    };

    const lage = (von, k) => {
      const a = von.getBoundingClientRect(), b = k.getBoundingClientRect(), mx = b.width ? a.width / b.width : .2, my = b.height ? a.height / b.height : .2;
      return `translate(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px, ${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px) scale(${mx.toFixed(3)}, ${my.toFixed(3)})`;
    };
    const fliegt = (k, ziel, dauer = 360) => {
      k.classList.add('geht');
      const a = ruhig() ? null : anim(k, [{ transform: 'none', opacity: 1 }, { transform: lage(ziel, k), opacity: 1, offset: .85 }, { transform: lage(ziel, k), opacity: 0 }], { duration: dauer, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'forwards' });
      return (a ? fertigVon(a, dauer) : Promise.resolve()).then(() => k.remove());
    };
    const legtHin = (k, von) => {
      if (ruhig() || !von) return kommt(k, 0, 0, 160);
      klang('karte_zieht', 460);
      const l = lage(von.querySelector('.kt-lagen') || von, k), rueck = k.querySelector('.kt-rueck');
      if (von === gold) rueck.replaceChildren(rueckBild('rueckengold_fein'));
      anim(rueck, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .501 }, { opacity: 0 }], { duration: 460, easing: 'linear' });
      return anim(k, [{ transform: l }, { transform: 'translate(-22%, -3%) scale(.02, .72)', offset: .5 }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.1,.3,1)' });
    };
    const zeigeKarte = (s, f, von) => {
      jetzt = { s, f, k: karteBauen(s, f) };
      mitte.append(jetzt.k); passen(jetzt.k); mengenZeigen(); legtHin(jetzt.k, von);
    };
    const naechste = () => {
      if (pool.length && pool.every(istGold) && pool.every(s => sorte(s) === 'gold') && !weiterUeben) { allesGold(); return; }
      const s = zieheKarte(pool, sorte, gezogen, zuletzt);
      gezogen.set(s, (gezogen.get(s) || 0) + 1); zuletzt.push(s);
      zeigeKarte(s, formVon(s), sorte(s) === 'gold' ? gold : stapel);
    };
    const sperre = (ms) => { gesperrt = true; setTimeout(() => { gesperrt = false; }, ruhig() ? 80 : ms); };
    const lebt = (d) => d === durchgang && platte.isConnected;
    let durchgang = 0, weiterUeben = false, uebersicht = false; const fluege = new Set();

    let getan = 0;
    const gearbeitet = () => { getan++; if (getan >= ARBEIT && art !== 'stolper') setzeLesezeichen(teil, lv, art); };
    function gelesen() {
      if (gesperrt || !jetzt || uebersicht) return;
      const { s, k, f } = jetzt, vor = art === 'stolper' ? 0 : stufe(s), stein = istStein(s), d = durchgang;
      verlauf.push({ s, f, vor, stein }); gearbeitet();
      let warte = 0; const wirdGold = art === 'stolper' || vor + 1 === GANZ;
      if (art === 'stolper') { heil.add(s); steinRaus(s); k.classList.add('ganz'); }
      else {
        if (stein) { steinRaus(s); k.classList.remove('stein'); }
        if (vor < GANZ) { setzeStufe(s, vor + 1); randSetzen(k, vor + 1, vor); warte = 380; }
      }
      const ziel = sorte(s) === 'gold' ? gold : stapel;
      sperre(warte + 620);
      setTimeout(() => {
        if (!lebt(d)) return;
        klang(wirdGold ? 'karte_gold' : 'karte_weg', 306);
        jetzt = null; fliegt(k, ziel.querySelector('.kt-lagen')).then(() => { if (lebt(d)) mengenZeigen(); });
        setTimeout(() => { if (lebt(d)) naechste(); }, ruhig() ? 0 : 170);
      }, ruhig() ? 0 : warte);
    }
    function gestolpert() {
      if (gesperrt || !jetzt || uebersicht) return;
      const { s, k, f } = jetzt, d = durchgang;
      verlauf.push({ s, f, vor: art === 'stolper' ? 0 : stufe(s), stein: istStein(s) }); gearbeitet();
      if (art !== 'stolper') steinRein(s);
      sperre(860); jetzt = null; const n = Math.min(7, steinZahl() + 1), flug = { ...wirdStein({ platte, karte: k, schale: schaleB, n }) }; fluege.add(flug);
      klang('stein_faellt', 780 + 300);
      flug.da.then(() => { fluege.delete(flug); if (!lebt(d)) return flug.weg(); if (!steinZahl()) return flug.weg(); rege(schaleB, steinZahl()); setTimeout(() => flug.weg(), ruhig() ? 0 : 60); });
      setTimeout(() => { if (lebt(d)) naechste(); }, ruhig() ? 0 : 420);
    }
    function zurueck() {
      if (gesperrt || !verlauf.length || uebersicht) return;
      const v = verlauf.pop(); getan = Math.max(0, getan - 1);
      if (jetzt) {
        const { k, s } = jetzt; gezogen.set(s, gezogen.get(s) - 1); zuletzt.pop();
        jetzt = null; fliegt(k, stapel, 240);
      }
      if (platte.classList.contains('alles-gold')) ruheAus();
      if (art === 'stolper') { heil.delete(v.s); steinRein(v.s); }
      else { setzeStufe(v.s, v.vor); if (v.stein) steinRein(v.s); else steinRaus(v.s); }
      sperre(420);
      zeigeKarte(v.s, v.f, null);
    }
    function allesGold() {
      platte.classList.add('alles-gold');
      const i = blaetter.findIndex(b => b[0] === art), folgt = blaetter[i + 1] && blaetter[i + 1][0] !== 'stolper' && art !== 'stolper' ? blaetter[i + 1] : null;
      const r = el('div', 'kt-gold-ruhe'); r.append(sym('haken', 'gross'));
      hauptWechsel(folgt ? { wort: folgt[1], zeichen: zeichen(BILD[folgt[0]] || 'silben'), tu: () => { art = folgt[0]; blatt(); } } : { wort: 'Zeigen', zeichen: 'boss', tu: () => level(teil, lv, 'zeigen') });
      platte.classList.toggle('ziel-zeigen', !folgt);
      platte.classList.toggle('nur-steine', art === 'stolper');
      mitte.append(r); mengenZeigen(); kommt(r, 60, 10, 460);
    }

    function tafelAuf() {
      if (gesperrt || !pool.length) return;
      uebersicht = true; platte.classList.add('mit-uebersicht');
      const t = el('div', 'tafel kt-tafel ' + (art === 'stolper' ? 'woerter' : art) + (teil.art === 'prolog' ? ' buchstaben' : ''));
      const reihen = art === 'stolper' ? pool.reduce((r, s, i) => (i % 4 ? r[r.length - 1].push(s) : r.push([s]), r), []) : lv[art];
      for (const r of reihen) {
        const zeile = el('div', 'reihe');
        for (const s of r) {
          const schl = teil.festerFall ? s.toLowerCase() : s, z = el('div', 'zelle kt-zelle' + (art !== 'stolper' && istGold(schl) ? ' ist-gold' : '') + (art !== 'stolper' && istStein(schl) ? ' stein' : ''));
          z.append(setzen(teil.festerFall ? s : inForm(s, art === 'stolper' ? 'woerter' : art, false)));
          z.addEventListener('click', (e) => { e.stopPropagation(); const an = !z.classList.contains('zeig'); t.querySelectorAll('.zeig').forEach(x => x.classList.remove('zeig')); z.classList.toggle('zeig', an); if (an) silbenLicht(z); });
          zeile.append(z);
        }
        t.append(zeile);
      }
      const u = el('div', 'kt-uebersicht'), feld = el('div', 'kt-uebersicht-feld'); feld.append(t);
      u.append(feld); hauptWechsel({ wort: 'zum Tisch', zeichen: 'stapel', tu: () => tafelZu() });
      T.tuch.append(u); einpassen(t); mittigAlle(t); kommt(u, 0, 12, 320);
    }
    function tafelZu() {
      const u = platte.querySelector('.kt-uebersicht'); uebersicht = false; platte.classList.remove('mit-uebersicht');
      if (platte.classList.contains('alles-gold')) { const r = mitte.querySelector('.kt-gold-ruhe'); if (r) r.remove(); allesGold(); } else lesenAn();
      if (u) geht(u, 10, 200).then(() => u.remove());
    }

    const werkzeugAuf = () => {
      const offen = platte.querySelector('.kt-werkzeug');
      werkzeugK.setAttribute('aria-expanded', String(!offen));
      if (offen) { geht(offen, -6, 160).then(() => offen.remove()); return; }
      const w = el('div', 'kt-werkzeug');
      w.append(schreibSchalter(() => blatt(), () => true));
      w.append(gruppe('Silbenbögen', [['an', 'mit Bögen'], ['aus', 'ohne Bögen']], einst.boegen === false ? 'aus' : 'an', (x) => { einst.boegen = x === 'an'; einstSpeichern(); boegenZeigen(); }));
      w.append(gruppe('Farben', [['an', 'mit Farben'], ['aus', 'ohne Farben']], einst.farben === false ? 'aus' : 'an', (x) => { einst.farben = x === 'an'; einstSpeichern(); boegenZeigen(); }));
      if (art === 'stolper' && alleSteine().length) w.append(gruppe('Stolpersteine', [['lektion', 'diese Lektion'], ['alle', 'alle Lektionen']], umfang, (x) => { umfang = x; blatt(); }));
      platte.append(w); kommt(w, 0, -8, 220);
    };
    hoere(document, 'pointerdown', (e) => { if (platte.querySelector('.kt-werkzeug') && e.target.closest && !e.target.closest('.kt-werkzeug, .kt-werkzeug-knopf')) werkzeugAuf(); });

    function blatt() {
      durchgang++; fluege.forEach(f => f.weg()); fluege.clear(); jetzt = null; verlauf = []; gezogen = new Map(); zuletzt = []; heil = new Set(); weiterUeben = false; uebersicht = false; gesperrt = false;
      T.waehle(art);
      pool = poolBauen();
      const u = platte.querySelector('.kt-uebersicht'); if (u) geht(u, 0, 200).then(() => u.remove());
      tausche(mitte, () => {
        platte.classList.remove('alles-gold', 'mit-uebersicht', 'nur-steine', 'ziel-zeigen'); mitte.replaceChildren();
        if (!pool.length) mitte.append(el('div', 'kt-leer', 'Hier sammeln sich die Stolpersteine.'));
      }, { ruhend: true });
      lesenAn(!!pool.length); for (const b of [schale, stapel]) ruhe(b, !pool.length);
      if (!pool.length) mengenZeigen();
      if (!pool.length) return;
      mengenZeigen();
      const d = durchgang;
      setTimeout(() => { if (lebt(d)) naechste(); }, ruhig() ? 0 : 160);
    }

    gesten(mitte, { links: gelesen, rechts: zurueck, tipp: () => { if (jetzt && !uebersicht) silbenLicht(jetzt.k); } });
    platte.addEventListener('touchstart', (e) => { if (e.cancelable && !e.target.closest('button, .kt-uebersicht')) e.preventDefault(); }, { passive: false });

    hoere(document, 'keydown', (e) => {
      if (e.target.closest?.('button, textarea, input') && e.key === ' ') return;
      if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); gelesen(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); zurueck(); }
      else if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); gestolpert(); }
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (jetzt) passen(jetzt.k); const t = platte.querySelector('.kt-tafel'); if (t) einpassen(t); }); ro.observe(mitte); _A.abbau.push(() => ro.disconnect()); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (jetzt) passen(jetzt.k); });
    _A.abbau.push(() => { durchgang++; });
    blatt();
  }
  return { tisch };
}
