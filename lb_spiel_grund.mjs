import { heute, merke, wert } from './lb_spiel_gestern.mjs';
import { POCH, RANKE, WOLKE } from './lb_spiel_bild.mjs';
const FARBEN = ['#f3d3b4', '#e8c9d6', '#cfd9e8', '#f1dfa6'], HOECHSTENS = 9;

const setze = (Z, [x, y, f]) => { const h = Math.max(54, Z.VH * .1), e = document.createElement('div'); e.className = 'sg-ranke'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = RANKE(FARBEN[f % FARBEN.length]); Object.assign(e.style, { left: `${x * Z.VW - h * .364}px`, top: `${y * Z.VH - h * .27}px`, width: `${h * .727}px`, height: `${h}px` }); Z.wand.querySelector('.sg-fenster').before(e); return e; };
export function blueten(Z) { const b = wert('blueten', null), wo = b && Array.isArray(b.wo) ? b.wo.filter((w) => Array.isArray(w) && w.length === 3 && w.every(Number.isFinite)) : []; Z.ranken = wo.length && Math.abs(heute() - b.tag) <= 1 ? wo.slice(-HOECHSTENS).map((w) => ({ w, e: setze(Z, w) })) : []; }
const sichere = (Z) => merke('blueten', { tag: heute(), wo: Z.ranken.map((r) => r.w) });
export const alleWeg = (Z) => { const a = Z.ranken; Z.ranken = []; sichere(Z); const b = Z.gefallen; Z.gefallen = []; return [...a.map((r) => r.e), ...b]; };

export async function bluehe(L, Z, x, y) {
  const h = Math.max(54, Z.VH * .1), nah = Z.ranken.find((r) => Math.hypot(r.w[0] * Z.VW - x, r.w[1] * Z.VH - y) < h * .5);
  if (nah) { L.ton('silbe_leuchtet', { laut: .3 }); await L.bewege(nah.e.querySelector('[data-b="bluete"]'), [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(180deg) scale(1.35)' }, { transform: 'rotate(360deg) scale(1)' }], 800); return; }
  const w = [+(x / Z.VW).toFixed(3), +(y / Z.VH).toFixed(3), Math.floor(Math.random() * 4)], e = setze(Z, w); Z.ranken.push({ w, e }); if (Z.ranken.length > HOECHSTENS) { const alt = Z.ranken.shift(); alt.e.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' }).onfinish = () => alt.e.remove(); } sichere(Z);
  L.ton('silbe_leuchtet', { laut: .3, nach: 260 }); L.bewege(e.querySelector('[data-b="stiel"]'), [{ transform: 'scale(.4, 0)' }, { transform: 'scale(1.05, 1.08)', offset: .8 }, { transform: 'scale(1)' }], 460); const b = e.querySelector('[data-b="bluete"]'); b.style.opacity = '0'; L.danach(() => { b.style.opacity = ''; }); await L.warte(300);
  await L.bewege(b, [{ transform: 'scale(0) rotate(-120deg)', opacity: 1 }, { transform: 'scale(1.25) rotate(10deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], 520);
  if (Z.ranken.length % 3) return;
  const g = h * .5, f = L.ding(Z.vorn, 'sg-falter', '<i class="sg-fluegel"></i>', { left: 0, top: 0, width: g, height: g }), zx = x - g / 2, zy = y - g * .6; L.bewege(f.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 260, { iterations: 14 });
  await L.bewege(f, [[Z.lampe.x, Z.lampe.y + Z.lampe.h * .6, 0], [(x + Z.lampe.x) / 2, y + h * .7, -20], [zx + g, zy - g * .6, 16], [zx, zy, 0]].map(([a, c, r], i) => ({ transform: `translate(${a}px, ${c}px) rotate(${r}deg)`, opacity: i ? 1 : 0 })), 1700); await L.warte(900);
  await L.bewege(f, [{ transform: `translate(${zx}px, ${zy}px)`, opacity: 1 }, { transform: `translate(${zx + Z.VW * .1}px, ${zy - h}px) rotate(20deg)`, opacity: 1, offset: .5 }, { transform: `translate(${zx + Z.VW * .24}px, ${-g * 1.2}px)`, opacity: 0 }], 1200);
}
export async function brett(L, Z, x) {
  L.ton('stein_faellt', { laut: .6 }); const satz = (e, ex, h) => { const d = Math.abs(ex - x) * .35; L.bewege(e, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${-h}px) rotate(${ex > x ? 5 : -5}deg)` }, { transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${-h * .25}px)` }, { transform: 'translateY(0)' }], 620, { delay: d }); };
  Z.bewohner.forEach((b) => satz(b.e, b.x + b.w / 2, b.h * .34)); if (Z.lama) satz(Z.lama.bild, Z.lama.x + Z.lama.h / 2, Z.lama.h * .3); await L.warte(900);
}
export async function stiefel(L, Z) {
  const s = [0, 1].map((i) => Z.stiefel.e.querySelector(`[data-b="schuh${i}"]`)); for (let k = 0; k < 6; k++) { L.ton('stein_faellt', { nach: k * 210 + 180, laut: .35 }); L.bewege(s[k % 2], [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(-26px) rotate(${k % 2 ? 12 : -12}deg)` }, { transform: 'translateY(0) rotate(0)' }], 230, { delay: k * 210 }); }
  await L.warte(1500); L.ton('stein_faellt', { laut: .5 }); await L.bewege(Z.stiefel.e, [{ transform: 'translateY(0)' }, { transform: `translateY(${-Z.stiefel.h * .3}px)` }, { transform: 'translateY(0)' }], 360);
}
export async function pflanze(L, Z) {
  const b = Z.bilder.pflanze, s = b.teil('pflanze'), rahmen = s.ownerSVGElement; rahmen.setAttribute('overflow', 'visible'); rahmen.style.overflow = 'visible'; b.e.style.zIndex = '1'; L.danach(() => { rahmen.style.overflow = ''; b.e.style.zIndex = ''; }); L.ton('blatt_wendet', { laut: .4 });
  await L.bewege(s, [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-6deg)' }, { transform: 'scale(1.9) rotate(7deg)' }, { transform: 'scale(2.5, 2.3) rotate(-4deg)' }], 1300); await L.bewege(s, [-4, 9, -8, 6, -4].map((w) => ({ transform: `scale(2.5, 2.3) rotate(${w}deg)` })), 1000); L.ton('kachel_weg', { laut: .5 }); await L.bewege(s, [{ transform: 'scale(2.5, 2.3)' }, { transform: 'scale(.6)', offset: .7 }, { transform: 'scale(1)' }], 300);
}
const TIEF = 44;
export function bergHimmel(Z) { const b = Z.bilder.berg; if (!b) return; for (const [n, da] of [['sonne', !Z.nacht], ['mond', Z.nacht]]) b.teil(n).style.transform = da ? '' : `translate(0, ${TIEF}px)`; b.teil('nacht').style.opacity = Z.nacht ? '1' : '0'; }
export async function berg(L, Z) {
  const b = Z.bilder.berg, nacht = !Z.nacht, von = b.teil(nacht ? 'sonne' : 'mond'), nach = b.teil(nacht ? 'mond' : 'sonne');
  L.bewege(von, [{ transform: 'translate(0, 0)' }, { transform: `translate(0, ${TIEF}px)` }], 1200, { easing: 'cubic-bezier(.5, 0, .8, .6)' });
  L.bewege(b.teil('nacht'), [{ opacity: nacht ? 0 : 1 }, { opacity: nacht ? 1 : 0 }], 1300, { delay: 600 });
  const steigt = L.bewege(nach, [{ transform: `translate(0, ${TIEF}px)` }, { transform: 'translate(0, 0)' }], 1500, { delay: 1250, easing: 'cubic-bezier(.2, .6, .3, 1)' });
  L.ton('karte_zieht', { laut: .3 }); L.ton('silbe_leuchtet', { laut: .4, nach: 2300 }); await L.warte(600); Z.schalte(nacht, 1700); await steigt;
}
export async function plumps(L, Z, i) {
  const q = Z.plaetze[i], r = Z.R[i], h = r.unten - r.oben, m = (r.links + r.rechts) / 2; L.ton('karte_weg', { laut: .5 }); L.bewege(q.knopf, [{ transform: 'translateY(0px)', easing: 'ease-out' }, { transform: `translateY(${-h * .3}px)`, offset: .45, easing: 'ease-in' }, { transform: 'translateY(0px)', offset: .8, easing: 'ease-out' }, { transform: `translateY(${-h * .04}px)`, offset: .9, easing: 'ease-in' }, { transform: 'translateY(0px)' }], 760, { easing: 'linear', composite: 'add' });
  await L.warte(600); L.ton('stein_faellt', { laut: .8 }); for (let k = 0; k < 4; k++) { const g = h * (.2 + .05 * (k % 2)), w = L.ding(Z.vorn, '', WOLKE, { left: m - g / 2, top: Z.K.top - g * .7, width: g, height: g * .67 }); L.bewege(w, [{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${(k - 1.5) * h * .12}px, -6px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translate(${(k - 1.5) * h * .3}px, -${h * .14}px) scale(1.4)`, opacity: 0 }], 1100, { delay: k * 40 }); }
  const g = Math.max(24, h * .13), f = L.ding(Z.vorn, 'sg-falter', '<i class="sg-fluegel"></i>', { left: 0, top: 0, width: g, height: g }); L.bewege(f.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 220, { iterations: 11 });
  await L.bewege(f, [[m - g / 2, Z.K.top - g, 0], [m + h * .22, r.oben + h * .3, 24], [m + h * .02, r.oben - h * .16, -20], [Z.lampe.x, Z.lampe.y + Z.lampe.h * .6, 10]].map(([a, c, w], k) => ({ transform: `translate(${a}px, ${c}px) rotate(${w}deg)`, opacity: k === 3 ? 0 : 1 })), 2300);
}
export function klopfspiel(R, Z, wach) {
  let wo = [], uhr = 0, runden = 0; const poch = (L, x, y, g, wort) => { const d = L.ding(Z.vorn, '', POCH, { left: x - g / 2, top: y - g / 2, width: g, height: g }); L.bewege(d, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .35 }, { transform: 'scale(1.25)', opacity: 0 }], 420); if (wort) { const w = L.ding(Z.vorn, 'sg-laut', 'poch', { left: x - g * .42, top: y - g * .22, fontSize: g * .42 }); L.bewege(w, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(1.05)', opacity: 0 }], 520); } L.ton('kachel_tipp', { laut: .9 }); L.ton('stein_faellt', { laut: .35 }); };
  return { aus() { clearTimeout(uhr); wo = []; }, tipp(x, y) {
    wo.push(x); const g = Math.max(56, Z.u * .42); R.nebenbei('klopf', async (L) => { poch(L, x, y, g, false); await L.warte(450); }); clearTimeout(uhr);
    uhr = setTimeout(() => { const n = Math.min(5, wo.length), hier = wo[wo.length - 1]; wo = []; runden++; R.nebenbei('echo', async (L) => { const ax = hier < Z.VW / 2 ? Z.VW * (.62 + .24 * Math.random()) : Z.VW * (.14 + .24 * Math.random()), ay = Z.K.bottom + Z.u * .45; for (let i = 0; i < n; i++) { poch(L, ax, ay, g, true); await L.warte(330); } await L.warte(300); if (runden % 2 === 0) wach(); }); }, 750); } };
}
