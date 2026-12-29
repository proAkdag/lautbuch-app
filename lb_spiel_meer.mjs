import { figurBild, nameVon } from './lb_fig.mjs';
import { winken } from './lb_fig_macken.mjs';
import { S } from './lb_fig_buehne.mjs';
import { kippe } from './lb_spiel_wind.mjs';
import { gemerkt, heute } from './lb_spiel_gestern.mjs';
import { bildSvg, BLASE, BOOT_HINTEN, BOOT_VORN, FISCH, STERN_AN_WAND, STOEPSEL, STRUDEL, TROPFEN, WELLE } from './lb_spiel_bild.mjs';

const kapitaen = (Z) => (nameVon(Z.daten.wer) ? Z.daten.wer : 'maus');
export function fahrgast(Z) {
  const g = Z.bilder.boot && Z.bilder.boot.teil('fahrgast'); if (!g || g.firstChild) return; const im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
  for (const [k, v] of Object.entries({ href: figurBild(kapitaen(Z)), x: 159, y: 65, width: 32, height: 40 })) im.setAttribute(k, v); g.append(im);
}

function seestern(Z) { const g = Math.max(26, Z.u * .22), e = document.createElement('div'); e.className = 'sg-seestern'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = STERN_AN_WAND; Object.assign(e.style, { left: `${Z.VW * (Z.schmal ? .74 : .66)}px`, top: `${Z.K.bottom + Z.u * .52}px`, width: `${g}px`, height: `${g}px`, transform: 'rotate(4deg)' }); Z.wand.append(e); return e; }
export function nachDerFlut(Z) { const t = gemerkt('meer'); if (t === null) return; fahrgast(Z); if (heute() - t <= 1) { seestern(Z); Z.stiefel.e.classList.add('sg-nass'); } }

const tropf = (L, Z, x, y, n, g) => { for (let i = 0; i < n; i++) { const d = L.ding(Z.wand, '', TROPFEN, { left: x + (i % 3 - 1) * g, top: y, width: g, height: g * 1.4 }); L.bewege(d, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1)', offset: .3 }, { transform: `translateY(${Z.bodenY - y}px) scale(1)`, opacity: 1, offset: .97 }, { transform: `translateY(${Z.bodenY - y}px) scale(1.6, .3)`, opacity: 0 }], 900, { delay: i * 420, easing: 'ease-in' }); L.ton('kachel_tipp', { nach: 850 + i * 420, laut: .4 }); } };
const wippe = (n, w) => [...Array(n)].flatMap((_, i) => [w * (1 + i * .3), -w * (1 + i * .3)]);
export async function tropfen(L, Z, weiter) {
  const B = Z.bilder.boot, bild = { e: B.e, art: 'haengt', w: 0 };
  for (let n = await weiter(0); n && n < 4; n = await weiter(0)) {
    L.bewege(B.teil('schiff'), [0, ...wippe(2, 3 + n * 2), 0].map((w) => ({ transform: `rotate(${w}deg)` })), 1500); L.bewege(B.teil('welle'), [0, 4, -4, 5, -3, 0].map((x) => ({ transform: `translate(${x}px, ${-n}px)` })), 1500);
    if (n > 1) kippe(L, bild, [n, -n, n * .5, 0], 1300); tropf(L, Z, B.x + B.w * .48, B.y + B.h * .84, n, Math.max(9, B.w * .13)); await L.warte(1050 + (n - 1) * 420);
  }
}

export async function meer(L, Z) {
  const { VW, VH, K, u, bilder: { boot: B } } = Z, wy = K.bottom + u * .52, tief = VH - wy, schiff = B.teil('schiff'), welle = B.teil('welle'), mitte = B.x + B.w * .48;
  const nah = L.ding(Z.vorn, 'sg-see', '', { left: 0, top: wy, width: VW, height: tief }), flut = L.ding(nah, 'sg-flut', '', { left: 0, top: 0, width: VW, height: tief }); flut.style.transform = `translateY(${tief + 40}px)`;
  const woge = (n, cls, f, k, h) => { const b = VW * 1.5, lang = b / n, e = L.ding(flut, 'sg-woge ' + cls, WELLE(n, f, k), { left: -lang, top: h, width: b, height: tief + 30 }); return { e, lang }; };
  const a = woge(9, '', '#8cc3d6', '#e6f5f9', -14), mitten = L.ding(flut, 'sg-mitten', '', { left: 0, top: 0, width: VW, height: tief }), b = woge(7, 'sg-nah', '#5a9dba', '#cfe8f0', 6), unten = L.ding(flut, 'sg-mitten sg-tief', '', { left: 0, top: 0, width: VW, height: tief });
  const bw = Math.min(u * .8, VW * .4), bh = bw * 240 / 260, kahn = L.ding(mitten, 'sg-kahn', '', { left: -bw / 2, top: -bh * .72, width: bw, height: bh }); kahn.style.transform = `translateX(${VW + bw}px)`;
  const rumpf = L.ding(kahn, 'sg-geist', BOOT_HINTEN, { left: 0, top: 0, width: bw, height: bh }), q = bw * .82, kp = L.ding(rumpf, 'sg-platz', '', { left: -bw * .1, top: bh * .86 - q, width: q, height: q });
  const F = L.figur(kp, kapitaen(Z), { spielt: true }); L.ding(rumpf, 'sg-ding', BOOT_VORN, { left: 0, top: 0, width: bw, height: bh });
  Z.wand.querySelectorAll('.sg-seestern').forEach((e) => e.remove()); Z.stiefel.e.classList.remove('sg-nass');
  L.ton('o_wellen', { laut: .2 });
  const bild = { e: B.e, art: 'haengt', w: 0 };
  L.bewege(schiff, [0, ...wippe(4, 7), 0].map((w) => ({ transform: `rotate(${w}deg)` })), 2000); L.bewege(welle, [0, 6, -5, 8, -7, 9, -8, 10, 0].map((x, i) => ({ transform: `translate(${x}px, ${-i * .9}px)` })), 2000); kippe(L, bild, [0, 3, -4, 5, -6], 2000);
  tropf(L, Z, mitte, B.y + B.h * .84, 3, Math.max(9, B.w * .13)); await L.warte(1900);
  L.ton('boss_wolken', { laut: .4 }); const see = L.schleife('meer', .18), sb = B.w * .5, sy = B.y + B.h * .82, schacht = L.ding(Z.wand, 'sg-schacht', '', { left: mitte - sb / 2, top: sy, width: sb, height: VH - sy }), strom = L.ding(schacht, 'sg-strom', '<i></i>');
  L.bewege(schiff, [{ transform: 'rotate(0deg)', opacity: 1 }, { transform: 'translate(-3px, 9px) rotate(38deg)', opacity: 1, offset: .7 }, { transform: 'translate(-4px, 40px) rotate(70deg)', opacity: 0 }], 520, { easing: 'ease-in' });
  L.bewege(strom, [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], 480, { easing: 'ease-in' }); L.bewege(strom.firstChild, [{ transform: 'translateY(0)' }, { transform: `translateY(${56 * 6}px)` }], 700, { easing: 'linear', iterations: 5 });
  kippe(L, bild, [9, 6, 8, 6], 1800); await L.warte(430);
  const spritz = (x, y, n, w) => { for (let i = 0; i < n; i++) { const g = 8 + 5 * (i % 3), d = L.ding(Z.vorn, '', TROPFEN, { left: x, top: y, width: g, height: g * 1.4 }), r = (i / (n - 1) - .5) * 2; L.bewege(d, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${r * w * .6}px, ${-w * (.5 - .25 * Math.abs(r))}px) rotate(${r * 50}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${r * w}px, 10px) rotate(${r * 140}deg)`, opacity: 0 }], 720, { easing: 'ease-out', delay: i * 30 }); } };
  spritz(mitte, Z.bodenY, 6, u * .6); L.nach(700, () => spritz(mitte, Z.bodenY - u * .2, 5, u * .5)); await L.warte(90);
  L.bewege(flut, [{ transform: `translateY(${tief + 40}px)` }, { transform: 'translateY(0)' }], 1900, { easing: 'cubic-bezier(.3,.1,.3,1)' });
  for (const [w, ms, r] of [[a, 2600, 1], [b, 2000, -1]]) L.bewege(w.e, r > 0 ? [{ transform: 'translateX(0)' }, { transform: `translateX(${w.lang}px)` }] : [{ transform: `translateX(${w.lang}px)` }, { transform: 'translateX(0)' }], ms, { easing: 'linear', iterations: 9 });
  const St = Z.stiefel, auf = wy - St.y - St.h * .62, treib = VW * .16; L.danach(() => St.e.classList.add('sg-nass'));
  L.bewege(St.e, [0, .35, .5, .62, .74, .87, 1].map((o, i) => ({ offset: o, transform: `translate(${treib * o}px, ${i < 2 ? auf * o * 2.6 : auf + (i % 2 ? 5 : -4)}px) rotate(${i ? (i % 2 ? 9 : -8) : 0}deg)` })), 5600, { delay: 420 });
  Z.bewohner.forEach((w, i) => L.nach(600 + i * 260, () => w.f.lebt.geste()));
  for (let i = 0; i < 7; i++) { const g = 9 + 5 * (i % 3), d = L.ding(mitten, '', BLASE, { left: Z.tuer.x + Z.tuer.w * .45, top: Z.tuer.y + Z.tuer.h * .35 - wy, width: g, height: g }); L.bewege(d, [{ transform: 'scale(.3)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${(i % 2 ? 1 : -1) * (5 + 3 * i)}px, ${-(Z.tuer.y - wy + Z.tuer.h * .35) + 6}px)`, opacity: 0 }], 1100, { delay: 1500 + i * 330, easing: 'ease-in' }); }
  await L.warte(1300); L.bewege(strom, [{ transform: 'translateY(0)' }, { transform: 'translateY(204%)' }], 640, { easing: 'ease-in' }); kippe(L, bild, [-5, 3, 0], 900);
  const fische = [['#f0a35c', '#fbe3b8'], ['#8a9a72', '#e6ecd2'], ['#a88fb4', '#eadff0']].map((f, i) => { const g = Math.min(tief * .4, 64) * (1 - .14 * i), e = L.ding(unten, '', FISCH(...f), { left: 0, top: tief * (.34 + .17 * i), width: g * 1.7, height: g }); L.bewege(e, [0, .25, .5, .75, 1].map((o) => ({ offset: o, transform: `translate(${VW * (1.02 - 1.2 * o)}px, ${(o * 4 % 2 ? 1 : -1) * 7}px)` })), 5200, { delay: 500 + i * 330, easing: 'linear' }); return e; });
  await L.warte(500);
  const wo = { x: VW + bw, w: 1 }, ziel = VW * (Z.schmal ? .56 : .5), kahnZu = (o, x, y = 0, r = 0, s = 1, m = 1) => ({ offset: o, transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s * m}, ${s})` });
  L.bewege(kahn, [0, .17, .34, .5, .67, .84, 1].map((o, i) => kahnZu(o, wo.x + (ziel - wo.x) * (1 - (1 - o) ** 1.7), i % 2 ? -4 : 5, i % 2 ? -4 : 3)), 3000, { easing: 'linear' });
  L.nach(900, () => F.lebt.spiele(winken(F.name, F.lebt.mass)));
  L.nach(1300, () => { const g = Math.min(u * .5, 130), e = L.ding(mitten, 'sg-platz', '', { left: VW * .2, top: -g * .5, width: g, height: g }), D = L.figur(e, 'bw-delfin', { fein: true }); if (!D) return; const w = D.lebt.svg.querySelector('[data-teil="welle"]'); if (w) w.style.visibility = 'hidden'; L.ton('o_wellen', { laut: .4 });
    L.bewege(e, [[-.1, 1.1, -46], [.12, .1, -22], [.34, -.14, 4], [.56, .1, 30], [.78, 1.2, 52]].map(([x, y, r], i) => ({ transform: `translate(${x * g * 2.6}px, ${y * g}px) rotate(${r}deg)`, opacity: i === 4 ? 0 : 1 })), 1300, { easing: 'linear' }); L.nach(1050, () => spritz(VW * .2 + g * 1.7, wy, 7, g * .6)); });
  await L.warte(3050);
  const zx = -bw * .38, sl = tief * .74, schnur = L.ding(kahn, 'sg-schnur', '', { left: bw / 2 + zx, top: bh * .5, height: sl + bh * .22 }); schnur.style.transform = 'scaleY(0)';
  L.bewege(schnur, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 420); const schaukel = (r, ms) => L.bewege(kahn, [kahnZu(0, ziel), kahnZu(.4, ziel, 9, r), kahnZu(1, ziel)], ms);
  await L.warte(520); for (const r of [-7, -10]) { L.ton('stein_faellt', { laut: .3 }); await schaukel(r, 420); }
  F.lebt.spiele(S(1500, [[0, 700, 'wurzel r 8 14 14 4 x 6 10 10 0'], [760, 700, 'kopf+kopf-hinten r -8 -8 -4 y -5 -5 -3']], { zu: [[60, 620]] })); await schaukel(-16, 640);
  const ps = bw * .24, pf = L.ding(kahn, '', STOEPSEL, { left: bw / 2 + zx - ps / 2, top: bh * .72 + sl - ps * 1.2, width: ps, height: ps * 1.5 }); L.ton('truhe_auf', { laut: .7 }); L.ton('stein_faellt', { laut: .8 }); schnur.style.opacity = '0';
  L.bewege(pf, [{ transform: 'translateY(0)' }, { transform: `translateY(${-sl - bh * .62}px) rotate(20deg)`, offset: .6 }, { transform: `translateY(${-sl - bh * .42}px) rotate(-6deg)` }], 560, { easing: 'ease-out' }); spritz(ziel + zx, wy, 9, bw * .5); await L.warte(760);
  see(); L.ton('o_brunnen', { laut: .9 }); const sw = bw * 1.5, teller = L.ding(mitten, 'sg-teller', '', { left: ziel - sw / 2, top: -sw / 2 + 4, width: sw, height: sw }), rad = L.ding(teller, '', STRUDEL, { left: 0, top: 0, width: sw, height: sw }); mitten.prepend(teller);
  L.bewege(rad, [{ transform: 'scale(.1) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'scale(1) rotate(900deg)', opacity: 1, offset: .7 }, { transform: 'scale(.3) rotate(1500deg)', opacity: 0 }], 2300, { easing: 'ease-in' });
  fische.forEach((e, i) => L.bewege(e, [{ opacity: 1 }, { transform: `translate(${ziel}px, ${-tief * .2}px) rotate(${400 + 90 * i}deg) scale(.2)`, opacity: 0 }], 1100 + 150 * i, { easing: 'ease-in' }));
  L.bewege(kahn, [kahnZu(0, ziel), kahnZu(.16, ziel + bw * .25, 3, 5, .97, 1), kahnZu(.26, ziel, 5, 0, .93, .08), kahnZu(.36, ziel - bw * .25, 7, -6, .88, -1), kahnZu(.46, ziel, 8, 0, .8, -.08), kahnZu(.56, ziel + bw * .18, 9, 6, .7, 1), kahnZu(.64, ziel, 10, 0, .6, .08), kahnZu(.72, ziel - bw * .1, 11, -6, .48, -1), kahnZu(.8, ziel, 12, 0, .36, -.08), kahnZu(.88, ziel, 13, 6, .22, 1), kahnZu(1, ziel, 14, 0, .02, 1)], 2050, { easing: 'linear' });
  L.bewege(flut, [{ transform: 'translateY(0)' }, { transform: `translateY(${tief + 40}px)` }], 1900, { delay: 420, easing: 'cubic-bezier(.5,0,.8,.6)' });
  L.nach(500, () => { St.e.classList.add('sg-nass'); L.bewege(St.e, [{ transform: `translate(${treib}px, ${auf}px) rotate(-8deg)` }, { transform: `translate(${treib * .4}px, ${auf * .4}px) rotate(12deg)`, offset: .5 }, { transform: 'translate(0, 0) rotate(0deg)' }], 1500, { easing: 'ease-in' }); });
  await L.warte(2330); L.ton('stein_faellt', { laut: .6 });
  const klebt = seestern(Z); L.bewege(klebt, [{ transform: `translateY(${-u * .22}px) rotate(-14deg)` }, { transform: `translateY(${-u * .22}px) rotate(10deg)` }, { transform: `translateY(${-u * .22}px) rotate(-6deg)` }, { transform: 'translateY(0) rotate(4deg)' }], 1500);
  const fisch = St.e.querySelector('[data-b="fisch"]'); if (fisch) L.bewege(fisch, [0, 24, -20, 24, -18, 10, 0].map((w) => ({ transform: `rotate(${w}deg)` })), 1500);
  const gw = Z.schmal ? Math.min(VW * .74, (Z.oben - 12) * .8) : Math.min(VW * .36, (K.top - 70) * .8, VW - Z.rechts - 14), gh = gw * B.h / B.w, gx = Z.schmal ? Math.min(VW * .24, VW - gw - 4) : Math.min(VW - gw - 6, Math.max(Z.rechts + 8, B.x + B.w / 2 - gw / 2)), gy = 4, k = B.w / gw;
  const klein = `translate(${B.x - gx}px, ${B.y - gy}px) scale(${k})`, tafel = L.ding(Z.vorn, 'sg-grossbild', bildSvg('boot'), { left: gx, top: gy, width: gw, height: gh }); tafel.querySelector('[data-b="schiff"]').style.opacity = '0'; tafel.style.transform = klein;
  const fw = gw * .5, fh = gh * .355, kb = gw * .44, kh = kb * 240 / 260, boot2 = L.ding(tafel, 'sg-geist', '', { left: gw * .48 - kb / 2, top: gh * .76 - kh, width: kb, height: kh }); L.ding(boot2, '', BOOT_HINTEN, { left: 0, top: 0, width: kb, height: kh });
  const fg = gh * .6, fp = L.ding(boot2, 'sg-lehnt', '', { left: kb * .34 - fg / 2, top: kh * .93 - fg, width: fg, height: fg }), G = L.figur(fp, kapitaen(Z), { spielt: true }); L.ding(boot2, '', BOOT_VORN, { left: 0, top: 0, width: kb, height: kh });
  const see2 = L.ding(tafel, 'sg-guckt', '', { left: gw * .233, top: gh * .395, width: fw, height: fh }), w2 = L.ding(see2, 'sg-woge sg-nah', WELLE(5, '#5a9dba', '#cfe8f0'), { left: -fw * .2, top: fh * .74, width: fw * 1.4, height: fh * .6 }); L.bewege(w2, [0, 1, 0, 1, 0].map((x) => ({ transform: `translateX(${x * fw * .16}px)` })), 3600);
  boot2.style.opacity = '0'; B.e.style.visibility = 'hidden'; L.danach(() => { B.e.style.visibility = ''; }); await L.warte(250); L.ton('karte_gold', { laut: .4 });
  await L.bewege(tafel, [{ transform: klein }, { transform: 'scale(1.06) rotate(-2deg)', offset: .75 }, { transform: 'scale(1)' }], 650);
  await L.bewege(boot2, [{ transform: `translateX(${gw * .3}px) rotate(8deg)`, opacity: 0 }, { transform: 'translateX(-3%) rotate(-6deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], 650);
  L.neben(() => G.lebt.spiele(winken(G.name, G.lebt.mass))); L.bewege(fp, [{ transform: 'scale(1)' }, { transform: 'scale(1.28) rotate(-9deg)' }, { transform: 'scale(1.28) rotate(-3deg)' }, { transform: 'scale(1.28) rotate(-9deg)' }, { transform: 'scale(1)' }], 2300);
  const ag = Math.max(24, gw * .15), ahoi = L.ding(Z.vorn, 'sg-laut', 'Ahoi!', { left: gx + gw * .56, top: gy + gh * .86, fontSize: ag }); L.bewege(ahoi, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .82 }, { transform: 'scale(1)', opacity: 0 }], 2000, { delay: 250 });
  Z.bewohner.forEach((w, i) => L.nach(500 + i * 130, () => w.f.lebt.geste())); await L.warte(2400); fahrgast(Z);
  await L.bewege(tafel, [{ transform: 'scale(1)' }, { transform: klein }], 600); B.e.style.visibility = ''; tafel.style.visibility = 'hidden'; await L.bewege(B.e, [-5, 4, -2, 0].map((w) => ({ transform: `rotate(${w}deg)` })), 500);
}
