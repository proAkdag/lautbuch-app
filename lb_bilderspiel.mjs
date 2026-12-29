import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import './lb_bilder.mjs';
import { ruhig, anim, fertigVon } from './lb_bewegung.mjs';
import { knopf, ziehbar } from './lb_knopf.mjs';
import { ton } from './lb_ton.mjs';
const { el, wort, satz, mische, bild, bildSchluessel } = LB;

export function fliege(c, ziel, vor = c.getBoundingClientRect()) {
  c.style.transform = ''; ziel.append(c);
  const nach = c.getBoundingClientRect(); if (ruhig() || !nach.width || !vor.width) return Promise.resolve();
  c.classList.add('fliegt');
  return fertigVon(anim(c, [{ transform: `translate(${(vor.left + vor.width / 2) - (nach.left + nach.width / 2)}px,${(vor.top + vor.height / 2) - (nach.top + nach.height / 2)}px) scale(${vor.width / nach.width})` },
    { transform: 'translate(0px,0px) scale(1)' }], { duration: 420 }), 420).then(() => { c.classList.remove('fliegt'); });
}
export function gleiteZurueck(c) { const t = c.style.transform; c.style.transform = ''; if (t && !ruhig()) anim(c, [{ transform: t }, { transform: 'translate(0px, 0px)' }], { duration: 300 }); }

export function passend(box) {
  const w = box.clientWidth, h = box.clientHeight; if (w < 40 || h < 40 || !box.firstElementChild) return 1;
  const passt = () => {
    const b = box.getBoundingClientRect();
    for (const e of box.querySelectorAll('*')) {
      if (!(e instanceof HTMLElement) || e.closest('.zieht, .fliegt, .sr-bild')) continue;
      const r = e.getBoundingClientRect(); if (r.width && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1)) return false;
    }
    return true;
  };
  let s = 1; for (; s > .36; s -= .04) { box.style.setProperty('--s', s.toFixed(2)); if (passt()) break; }
  return s;
}
export function haltePassend(box, abbau) {
  const los = () => { if (box.isConnected) passend(box); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(los); ro.observe(box); abbau(() => ro.disconnect()); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(los);
}

export const RUHE = 900, SALVE = 500;
export function hauptRegie(T, abbau) {
  let will = false, bis = 0, uhr = 0;
  const zeige = () => T.haupt({ ruht: !will || performance.now() < bis });
  const ruhen = (ms) => { bis = Math.max(bis, performance.now() + ms); clearTimeout(uhr); uhr = window.setTimeout(() => { bis = 0; zeige(); }, bis - performance.now()); };
  T.el.addEventListener('pointerdown', (e) => { if (performance.now() < bis &&  (e.target).closest('.pl-mittefuss')) ruhen(SALVE); }, true);
  abbau(() => clearTimeout(uhr));
  return {
    setze(wort, tu, wach) { will = wach; bis = 0; ruhen(RUHE); T.haupt({ wort, tu: () => { will = false; zeige(); tu(); }, ruht: true }); },
    wach(an) { will = an; zeige(); }
  };
}

document.addEventListener('click', (e) => { const z =  (e.target), k = z.closest && z.closest('.licht-ruht'); if (k) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

export function bilderSpielModul(_A) {
  const { sammle, sammleSzene } = _A;
  const ruhe = (k, an) => { k.classList.toggle('licht-ruht', an); if (an) k.setAttribute('aria-disabled', 'true'); else k.removeAttribute('aria-disabled'); };

  const geschichteZiel = new Map();
  const zielVon = (sn) => {
    const moeglich = sn.wahl.filter(b => b.s === sn.richtig || b.satz), letztes = geschichteZiel.get(sn.richtig);
    const frei = moeglich.length > 1 ? moeglich.filter(b => b.s !== letztes) : moeglich;
    const b = frei[Math.floor(Math.random() * frei.length)];
    geschichteZiel.set(sn.richtig, b.s);
    return { b, satz: b.s === sn.richtig ? sn.satz : b.satz };
  };
  function geschichte(ctx) {
    const sn = ctx.sn, ziel = zielVon(sn), feld = el('div', 'at-in at-geschichte'), wahl = el('div', 'at-szenen');
    let fehler = false, fest = false, gewaehlt = null;
    for (const b of mische(sn.wahl.slice())) {
      const kn = knopf('at-szene', LB.szeneBild(b, '', true), () => {
        if (fest) return;
        gewaehlt = gewaehlt === kn ? null : kn;
        wahl.querySelectorAll('.at-szene').forEach(x => { x.classList.toggle('gewaehlt', x === gewaehlt); x.setAttribute('aria-pressed', String(x === gewaehlt)); });
        ctx.bereit(!!gewaehlt);
      });
      kn.dataset.s = b.s; kn.setAttribute('aria-label', 'Bild ' + (wahl.children.length + 1)); kn.setAttribute('aria-pressed', 'false'); wahl.append(kn);
    }
    const pause = (ms) => new Promise(ok => setTimeout(ok, ruhig() ? 0 : ms));
    const neuMischen = async () => {
      const alt =  ([...wahl.children]); let neu = mische(alt.slice());
      for (let i = 0; i < 20 && alt.length > 1 && neu.some((x, n) => x === alt[n]); i++) neu = mische(alt.slice());
      const zurMitte = (x) => { const w = wahl.getBoundingClientRect(), r = x.getBoundingClientRect(); return `translate(${w.left + w.width / 2 - r.left - r.width / 2}px,${w.top + w.height / 2 - r.top - r.height / 2}px)`; };
      wahl.classList.add('verdeckt'); await pause(280); alt.forEach(x => x.classList.remove('erloschen'));
      if (!ruhig()) ton('karten_stapel');
      if (!ruhig()) await Promise.all(alt.map(x => fertigVon(anim(x, [{ transform: 'translate(0px,0px)' }, { transform: zurMitte(x) }], { duration: 340, fill: 'forwards' }), 340)));
      alt.forEach(x => x.getAnimations().forEach(a => a.cancel())); wahl.append(...neu); neu.forEach((x, n) => x.setAttribute('aria-label', 'Bild ' + (n + 1)));
      if (!ruhig()) await Promise.all(neu.map(x => fertigVon(anim(x, [{ transform: zurMitte(x) }, { transform: 'translate(0px,0px)' }], { duration: 380 }), 380)));
      wahl.classList.remove('verdeckt'); await pause(260);
    };
    feld.append(el('div', 'at-satz', satz(ziel.satz)), wahl); feld.dataset.ziel = ziel.b.s;
    return { el: feld, pruefen() {
      if (!gewaehlt || fest) return; const k = gewaehlt; gewaehlt = null; k.classList.remove('gewaehlt'); k.setAttribute('aria-pressed', 'false'); ctx.bereit(false); fest = true;
      if (k.dataset.s !== ziel.b.s) { fehler = true; k.classList.add('erloschen'); ctx.fehler(); setTimeout(() => { if (feld.isConnected) neuMischen().then(() => { fest = false; }); }, ruhig() ? 200 : 900); return; }
      k.classList.add('richtig'); wahl.classList.add('entschieden'); sammleSzene(ziel.b.s); ctx.fertig(!fehler, [LB.szeneBild(ziel.b)]);
    } };
  }

  function zuordnen(ctx) {
    const treffer = ctx.treffer, feld = el('div', 'at-in at-zuordnen'), bildReihe = el('div', 'at-bilder'), wortReihe = el('div', 'at-worte');
    let fehler = false, fest = false, gewaehlt = null;
    const heim = new Map(), karten = [];
    const heisst = new Map(treffer.map((w) => [bildSchluessel(w), w.replace(/-/g, '')]));
    for (const b of mische(treffer.map(bildSchluessel))) { const k = el('div', 'at-bild'); k.dataset.b = b; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Bild: ' + heisst.get(b)); k.append(LB.weichEin(bild(b)), el('div', 'at-ablage')); bildReihe.append(k); }
    const plaetze = () => [...bildReihe.querySelectorAll('.at-bild')], karteAuf = (k) =>  (k.querySelector('.at-wort'));
    const waehle = (c) => { if (gewaehlt) gewaehlt.classList.remove('gewaehlt'); gewaehlt = c; if (c) c.classList.add('gewaehlt'); };
    const liegtAuf = (c) => c.closest('.at-bild');
    const stand = () => { plaetze().forEach(k => k.classList.toggle('belegt', !!karteAuf(k))); ctx.bereit(!fest && plaetze().every(karteAuf)); };
    const passeWort = (c) => {
      c.style.removeProperty('--w'); const a = c.parentElement; if (!a || !a.classList.contains('at-ablage')) return;
      const f = Math.min(1, (a.clientWidth - 4) / Math.max(1, c.scrollWidth, c.offsetWidth)); if (f < .995) c.style.setProperty('--w', (f * .97).toFixed(3));
    };
    const nachHause = (c) => {
      const vor = c.getBoundingClientRect(), h = heim.get(c); c.classList.remove('liegt'); c.style.removeProperty('--w');
      const p = fliege(c, h, vor); h.classList.remove('leer'); h.style.width = h.style.height = ''; stand(); return p;
    };
    const verlasse = (c) => { const h = heim.get(c); if (c.parentElement !== h) return; h.style.width = h.offsetWidth + 'px'; h.style.height = h.offsetHeight + 'px'; h.classList.add('leer'); };
    const aufLegen = (c, k, vor) => { c.classList.add('liegt'); const a = k.querySelector('.at-ablage'); c.style.transform = ''; a.append(c); passeWort(c); fliege(c, a, vor); };
    const legen = (c, ziel) => {
      const alt = karteAuf(ziel), von = liegtAuf(c), vor = c.getBoundingClientRect(); waehle(null); if (alt === c) { gleiteZurueck(c); return; }
      verlasse(c); if (alt) { if (von) aufLegen(alt, von, alt.getBoundingClientRect()); else nachHause(alt); }
      aufLegen(c, ziel, vor); stand();
    };
    const sperre = (an) => { fest = an; waehle(null); karten.forEach(c => c.classList.toggle('fest', an)); };
    const tippen = (c) => { if (fest) return; if (liegtAuf(c)) { waehle(null); nachHause(c); return; } waehle(gewaehlt === c ? null : c); };
    const abgelegt = (c, unter) => { const ziel = unter && unter.closest('.at-bild'); if (fest) gleiteZurueck(c); else if (ziel && feld.contains(ziel)) legen(c, ziel); else if (liegtAuf(c)) nachHause(c); else gleiteZurueck(c); };
    for (const w of mische([...treffer, ...mische(ctx.ablenker).slice(0, 2)])) {
      const c = el('div', 'at-wort', wort(w)), h = el('div', 'at-heim'); c.dataset.b = bildSchluessel(w); c.setAttribute('role', 'button'); c.setAttribute('aria-label', w.replace(/-/g, ''));
      h.append(c); heim.set(c, h); karten.push(c); ziehbar(c, tippen, abgelegt); wortReihe.append(h);
    }
    bildReihe.addEventListener('click', (e) => { const t =  (e.target), z = t.closest('.at-bild'); if (z && gewaehlt && !fest && !t.closest('.at-wort')) legen(gewaehlt, z); });
    feld.append(bildReihe, wortReihe);
    return { el: feld, pruefen() {
      const gut = plaetze().every(k => { const c = karteAuf(k); return c && c.dataset.b === k.dataset.b; });
      if (gut) {
        sperre(true); stand(); plaetze().forEach(k => k.classList.add('richtig')); feld.classList.add('fertig');
        sammle(treffer); ctx.fertig(!fehler, treffer.map(w => bild(bildSchluessel(w), '', 'farbe', true)));
      } else {
        fehler = true; sperre(true); ctx.bereit(false); ctx.fehler(); feld.classList.add('erloschen');
        setTimeout(() => { if (feld.isConnected) Promise.all(karten.filter(liegtAuf).map(nachHause)).then(() => { feld.classList.remove('erloschen'); sperre(false); stand(); }); }, ruhig() ? 200 : 750);
      }
    } };
  }
  return { ruhe, geschichte, zuordnen };
}
