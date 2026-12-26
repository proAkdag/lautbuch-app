import { ruhig, anim, fertigVon } from './lb_bewegung.mjs';
import { ton } from './lb_ton.mjs';
import { klang } from './lb_klang.mjs';

const el = (cls, ...kinder) => { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.append(...kinder); return e; };
const doppelt = (blatt) => blatt.clientWidth > blatt.clientHeight * 1.2;
const abzug = (seite, teil, cls = '') => { const k =  (seite.cloneNode(true)); k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); return el(`bg-lage bg-${teil} ${cls}`, k); };
const WENDEN = 620, KLAPPEN = 640, FLUG = 460, WEICH = 'cubic-bezier(.45,.05,.35,1)';

const zeichnetSich = (neu, dauer) => { for (const z of neu.querySelectorAll('.bk-rand')) anim(z, [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: dauer * .68, delay: dauer * .28, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }); };

export function blaettere(blatt, alt, neu, richtung) {
  const wo = blatt.parentElement || blatt; wo.querySelectorAll('.bg-buehne').forEach(x => x.remove()); if (ruhig()) return;
  ton('blatt_wendet');
  const vor = richtung > 0, buehne = el('bg-buehne');
  if (doppelt(blatt)) {
    const liegt = abzug(alt, vor ? 'links' : 'rechts'), wende = el('bg-wende', abzug(alt, vor ? 'rechts' : 'links', 'bg-vorn'), abzug(neu, vor ? 'links' : 'rechts', 'bg-hinten')), schatten = el('bg-schatten');
    buehne.append(liegt, schatten, wende); wo.append(buehne);
    const lichtVorn = el('bg-licht'), lichtHinten = el('bg-licht'); wende.children[0].append(lichtVorn); wende.children[1].append(lichtHinten);
    anim(lichtVorn, [{ opacity: 0 }, { opacity: 1, offset: .45 }, { opacity: 1 }], { duration: WENDEN, easing: 'linear' }); anim(lichtHinten, [{ opacity: 1 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: WENDEN, easing: 'linear', fill: 'forwards' });
    anim(wende, [{ transform: 'skewY(0deg)' }, { transform: `skewY(${vor ? -2.4 : 2.4}deg)`, offset: .36 }, { transform: 'skewY(0deg)' }], { duration: WENDEN, easing: 'ease-in-out', composite: 'add' });
    if (vor) zeichnetSich(neu, WENDEN);
    anim(schatten, [{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: WENDEN, easing: 'linear' });
    fertigVon(anim(wende, [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${vor ? -180 : 180}deg)` }], { duration: WENDEN, easing: WEICH, fill: 'forwards' }), WENDEN).then(() => buehne.remove());
  } else {
    const wende = el('bg-wende bg-rand', abzug(vor ? alt : neu, 'ganz', 'bg-vorn')); buehne.append(wende); wo.append(buehne); if (vor) zeichnetSich(neu, WENDEN * .8);
    const licht = el('bg-licht'); wende.children[0].append(licht); anim(licht, [{ opacity: vor ? 0 : 1 }, { opacity: vor ? 1 : 0 }], { duration: WENDEN * .8, easing: WEICH, fill: 'forwards' });
    const zu = { transform: 'rotateY(0deg)' }, auf = { transform: 'rotateY(-94deg)' };
    fertigVon(anim(wende, vor ? [zu, auf] : [auf, zu], { duration: WENDEN * .8, easing: WEICH, fill: 'forwards' }), WENDEN * .8).then(() => buehne.remove());
  }
}

function bauKoerper({ koerper, blatt, deckel }) {
  const seite = blatt.querySelector('.buch-seite'), zwei = doppelt(blatt), b = el('bg-buch' + (zwei ? '' : ' bg-hoch')); if (!seite) return null;
  const aussen = el('bg-deckel', deckel); aussen.append(el('bg-ruecken'));
  const klappe = el('bg-klappe', ...(zwei ? [abzug(seite, 'links', 'bg-vorn')] : []), el('bg-aussen' + (zwei ? ' bg-hinten' : ''), aussen));
  b.append(abzug(seite, zwei ? 'rechts' : 'ganz', 'bg-liegt'), klappe); koerper.append(b); return { b, klappe, zwei };
}
function lageAuf(b, zwei, platz) {
  const r = b.getBoundingClientRect(), breit = zwei ? r.width / 2 : r.width, mx = r.left + (zwei ? r.width * .75 : r.width / 2), my = r.top + r.height / 2; if (!platz) return { mitte: `translate(${zwei ? -r.width / 4 : 0}px, 0)`, fern: `translate(${zwei ? -r.width / 4 : 0}px, ${innerHeight * .2}px) scale(.55)` };
  const p = platz.getBoundingClientRect(), insBild = !platz.closest('.schiene'), m = insBild ? p.width / breit : Math.max(.05, Math.min(p.width / breit, p.height / r.height)), n = insBild ? p.height / r.height : m;
  return { mitte: `translate(${zwei ? -r.width / 4 : 0}px, 0)`, p, m, n, mx, my, r };
}
const nach = (L) => { if (!L.p) return L.fern; const { p, m, n, mx, my, r } = L, cx = r.left + r.width / 2, cy = r.top + r.height / 2; return `translate(${(p.left + p.width / 2 - cx - (mx - cx) * m).toFixed(1)}px, ${(p.top + p.height / 2 - cy - (my - cy) * n).toFixed(1)}px) scale(${m.toFixed(4)}, ${n.toFixed(4)})`; };

export function schlageAuf(o) {
  if (ruhig()) return Promise.resolve(); const k = bauKoerper(o); if (!k) return Promise.resolve();
  const { b, klappe, zwei } = k, L = lageAuf(b, zwei, o.platz); o.huelle.classList.add('bg-laeuft');
  klang('buch_auf', FLUG + KLAPPEN);
  if (o.platz)  (o.platz).style.visibility = 'hidden';
  anim(o.huelle, [{ backgroundColor: 'rgb(42 37 32 / 0)' }, { backgroundColor: 'rgb(42 37 32 / .8)' }], { duration: FLUG + 200, easing: 'ease-out' });
  anim(b, [{ transform: nach(L) }, { transform: L.mitte, offset: FLUG / (FLUG + KLAPPEN), easing: WEICH }, { transform: 'none' }], { duration: FLUG + KLAPPEN, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
  if (!o.platz) anim(b, [{ opacity: 0 }, { opacity: 1 }], { duration: FLUG * .7, easing: 'ease-out', fill: 'backwards' });
  const a = anim(klappe, zwei ? [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }] : [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-88deg)', opacity: 1, offset: .85 }, { transform: 'rotateY(-105deg)', opacity: 0 }], { duration: KLAPPEN, delay: FLUG, easing: WEICH, fill: 'both' });
  return fertigVon(a, FLUG + KLAPPEN).then(() => { b.remove(); o.huelle.classList.remove('bg-laeuft'); if (o.platz)  (o.platz).style.visibility = ''; });
}
export function klappeZu(o) {
  o.koerper.querySelectorAll('.bg-buch, .bg-buehne').forEach(x => x.remove()); if (ruhig()) return Promise.resolve(); const k = bauKoerper(o); if (!k) return Promise.resolve();
  const { b, klappe, zwei } = k, L = lageAuf(b, zwei, o.platz), insBild = !!o.platz && !o.platz.closest('.schiene'); o.huelle.classList.add('bg-laeuft');
  klang('buch_zu', KLAPPEN);
  if (insBild)  (o.platz).style.visibility = 'hidden';
  anim(klappe, zwei ? [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }] : [{ transform: 'rotateY(-105deg)', opacity: 0 }, { transform: 'rotateY(-88deg)', opacity: 1, offset: .15 }, { transform: 'rotateY(0deg)', opacity: 1 }], { duration: KLAPPEN, easing: WEICH, fill: 'both' });
  anim(o.huelle, [{ backgroundColor: 'rgb(42 37 32 / .8)' }, { backgroundColor: 'rgb(42 37 32 / 0)' }], { duration: FLUG + 120, delay: KLAPPEN + 60, easing: 'ease-in', fill: 'both' });
  const a = anim(b, [{ transform: 'none' }, { transform: L.mitte, offset: KLAPPEN / (KLAPPEN + FLUG + 160) }, { transform: L.mitte + ' scale(1.02)', offset: (KLAPPEN + 160) / (KLAPPEN + FLUG + 160), easing: 'cubic-bezier(.5,0,.4,1)' }, { transform: nach(L) }], { duration: KLAPPEN + FLUG + 160, fill: 'both' });
  if (!insBild) anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: FLUG * .45, delay: KLAPPEN + 160 + FLUG * .55, fill: 'forwards' });
  return fertigVon(a, KLAPPEN + FLUG + 160).then(() => {
    if (insBild)  (o.platz).style.visibility = '';
    else if (o.platz) anim(o.platz.closest('.schienen-knopf') || o.platz, [{ transform: 'none' }, { transform: 'scale(1.09)', offset: .4 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
  });
}
