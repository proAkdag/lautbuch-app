import { S } from './lb_fig_buehne.mjs';
import { puppe } from './lb_spiel_puppe.mjs';
import { GESPENST, WIND, WOLKE } from './lb_spiel_bild.mjs';
import { alleWeg } from './lb_spiel_grund.mjs';

export function kippe(L, t, winkel, ms, delay = 0, mehr = {}) {
  const lage = { stoff: (w) => `skewX(${(-w * .9).toFixed(2)}deg)`, haengt: (w) => `rotate(${(-w).toFixed(2)}deg)`, steht: (w) => `rotate(${w.toFixed(2)}deg)`,
    buch: (w) => `translateY(${t.H / 2}px) rotateX(${(-w).toFixed(2)}deg) translateY(${-t.H / 2}px)` }[t.art], kf = [t.w, ...winkel].map((w) => ({ transform: lage(w) }));
  t.w = winkel[winkel.length - 1]; return L.bewege(t.e, kf, ms, { delay, ...(t.art === 'buch' ? { composite: 'add' } : {}), ...mehr });
}
const MASS = { stoff: 1.5, haengt: 1.4, steht: 1, buch: .5 };
const wort = (L, Z, text, x, y, g) => [...text].map((b, i) => L.ding(Z.vorn, 'sg-laut', b, { left: x + i * g * .66, top: y, fontSize: g }));
const striche = (L, Z, von, bis, n, ms, yy) => { for (let i = 0; i < n; i++) { const w = Z.VW * (.16 + .05 * (i % 3)), d = L.ding(Z.vorn, 'sg-strich', WIND(i), { left: 0, top: yy(i), width: w, height: w * 60 / 320 }); L.bewege(d, [{ transform: `translateX(${von - w}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { transform: `translateX(${bis}px)`, opacity: 0 }], ms + 90 * (i % 4), { delay: i * 70, easing: 'linear' }); } };

export async function niesen(L, Z, weiter) {
  const { lama, VH } = Z, h = lama.h; lama.bild.style.visibility = 'hidden'; L.danach(() => { lama.bild.style.visibility = ''; });
  const platz = L.ding(lama.box, 'sg-platz', '', { left: lama.x0, top: 0, width: h, height: h }), T = puppe(L, platz, 'lama'), vorne = Math.min(h * .4, Z.K.right - lama.x - h * .94), g = Math.max(26, VH * .055);
  for (let n = await weiter(0), da = false; n; n = await weiter(1500)) {
    if (!da) { da = true; L.ton('kachel_tipp', { laut: .3 }); await T.geh(vorne, 1.7); }
    if (n === 1) { await T.spiele(S(900, [[0, 900, 'kopf r -6 5 -6 4 0; ohr-nah r -20 14 -18 8 0; ohr-fern r 14 -8 10 0']])); continue; }
    if (n === 4) { Z.lamaVor = T.x; return; }
    T.spiele(S(520, [[0, 520, 'kopf r -10 -18 -18 y -4 -8 -8; ohr-nah r -20 -28 -28']], { zu: [[120, 520]] }), 510); await L.warte(520); L.ton('kachel_weg', { laut: .7 });
    T.spiele(S(700, [[0, 700, 'kopf r 22 14 -4 0 y 8 5 0 0; wurzel x 8 4 0 0; ohr-nah r 34 14 0 0']], { zu: [[0, 260]] })); const nase = [lama.x + T.x + h * .9, lama.y + h * .3];
    wort(L, Z, 'tschi!', nase[0], nase[1] - g * 1.9, g * .8).forEach((e, i) => L.bewege(e, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .2 }, { transform: 'translateY(-4px)', opacity: 1, offset: .7 }, { transform: 'translateY(-12px)', opacity: 0 }], 900, { delay: i * 25 }));
    buchstabe(L, Z, nase, g); await L.warte(1000);
  }
  await T.wende(-1); await T.geh(-T.x, 1.7); await T.wende(1);
}
function buchstabe(L, Z, [x0, y0], g) {
  const laute = Z.daten.laute || [], rechts = [Z.freiAb, Z.freiBis], [a, b] = rechts[1] - rechts[0] >= Z.linksFrei[1] - Z.linksFrei[0] ? rechts : Z.linksFrei, nr = Z.geniest = (Z.geniest || 0) + 1;
  if (!laute.length || b - a < g) { const w = L.ding(Z.vorn, '', WOLKE, { left: x0, top: y0 - g * .5, width: g * 1.4, height: g }); L.bewege(w, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'translateX(20px) scale(1)', opacity: 1, offset: .3 }, { transform: 'translateX(60px) scale(1.4)', opacity: 0 }], 900); return; }
  const e = document.createElement('div'), breit = Math.max(1, Math.floor((b - a) / (g * 1.15))), x = a + ((nr - 1) % breit) * g * 1.15, y = Z.steht - g * .98, w = [-8, 6, -4, 9][nr % 4]; e.className = 'sg-buchstabe'; e.setAttribute('aria-hidden', 'true'); e.textContent = String(laute[Math.floor(Math.random() * laute.length)]);
  Object.assign(e.style, { left: `${x}px`, top: `${y}px`, fontSize: `${g}px`, transform: `rotate(${w}deg)` }); Z.szene.append(e); Z.gefallen.push(e); if (Z.gefallen.length > breit) { const alt = Z.gefallen.shift(); alt.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).onfinish = () => alt.remove(); }
  const dx = x0 - x, dy = y0 - y; L.bewege(e, [{ transform: `translate(${dx}px, ${dy}px) rotate(-120deg) scale(.3)`, opacity: 0 }, { transform: `translate(${dx * .5}px, ${Math.min(dy, 0) - Z.VH * .1}px) rotate(80deg) scale(1.2)`, opacity: 1, offset: .42 }, { transform: `translate(0, 0) rotate(${w}deg)`, opacity: 1, offset: .8 }, { transform: `translate(0, -7px) rotate(${w + 8}deg)`, opacity: 1, offset: .9 }, { transform: `translate(0, 0) rotate(${w}deg)`, opacity: 1 }], 900, { easing: 'ease-in' }); L.ton('kachel_tipp', { nach: 700, laut: .6 });
}

export async function hatschi(L, Z) {
  const { lama, VW, VH } = Z, h = lama.h, ziele = Z.ziele(), nase = lama.x + h * .84;
  lama.bild.style.visibility = 'hidden'; L.danach(() => { lama.bild.style.visibility = ''; });
  const platz = L.ding(lama.box, 'sg-platz', '', { left: lama.x0, top: 0, width: h, height: h }), T = puppe(L, platz, 'lama');
  const kopfX = () => lama.x + T.x + h * .8, kopfY = lama.y + h * .2, vorne = Math.min(h * .55, Z.K.right - nase - h * .1);
  const g = Math.max(26, h * .27), falter = L.ding(Z.vorn, 'sg-falter', '<i class="sg-fluegel"></i>', { left: 0, top: 0, width: g, height: g }), zx = kopfX() + vorne - g * .3, zy = kopfY - g * .62;
  L.bewege(falter.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 240, { iterations: 9 });
  L.bewege(falter, [[Z.lampe.x, Z.lampe.y + Z.lampe.h * .7, 20], [VW * .7, VH * .42, -20], [zx + g * 1.6, zy - g * 1.4, 14], [zx, zy, 0]].map(([x, y, r]) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` })), 2000);
  T.x = Z.lamaVor || 0; Z.lamaVor = 0; T.stelle(); await L.warte(250); await T.geh(vorne - T.x, 1.7); await L.warte(620);
  T.spiele(S(700, [[0, 700, 'kopf r -4 3 -4 3; ohr-nah r -14 10 -14 10']])); L.ton('kachel_tipp', { laut: .3 }); await L.warte(700);
  const saug = (w, ms) => { for (const t of ziele) kippe(L, t, [w * MASS[t.art] * Math.sign(kopfX() - t.x) * (t.art === 'buch' && !t.leer ? .5 : 1)], ms); };
  const gr = Math.max(26, h * .34), wx = Math.min(kopfX() + h * .3, VW - gr * 3.2), wy = lama.y - gr * .7;
  const zeig = (b, ms) => b.forEach((e, i) => L.bewege(e, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], ms, { delay: i * 130 }));
  const weg = (b) => b.forEach((e) => L.bewege(e, [{ opacity: 1 }, { opacity: 0 }], 260));
  const ha = wort(L, Z, 'Ha …', wx, wy, gr); zeig(ha, 260); saug(3, 520); L.ton('karte_zieht', { laut: .4 });
  T.spiele(S(1000, [[0, 1000, 'kopf r -12 -14 -6 y -6 -6 0; ohr-nah r -18 -18 0']], { zu: [[80, 700]] })); await L.warte(760); weg(ha); saug(0, 260); await L.warte(320);
  const haa = wort(L, Z, 'Haaa …', wx - gr * .8, wy - gr * .5, gr * 1.25); zeig(haa, 260); saug(8, 900); L.ton('karte_zieht_2', { laut: .6 });
  L.bewege(falter, [{ transform: `translate(${zx}px, ${zy}px)` }, { transform: `translate(${zx + g * .8}px, ${zy - g * 1.7}px) rotate(20deg)` }], 700); L.bewege(falter.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 200, { iterations: 8 });
  T.spiele(S(2600, [[0, 2600, 'kopf r -20 -26 -26 -26 -26 y -8 -12 -12 -12 -12; wurzel x -10 -16 -16 -16 -16 r -3 -5 -5 -5 -5; ohr-nah r -30 -34 -34 -34 -34; schwanz r 30 40 40 40 40']], { zu: [[60, 2500]] }), 1650);
  await L.warte(1000); weg(haa); await L.warte(680);
  L.ton('boss_wolken', { laut: 1 }); L.ton('land_klappt', { laut: .7 });
  T.spiele(S(1100, [[0, 420, 'kopf r 30 26 8 y 14 12 4 x 16 14 4; wurzel x 14 10 2 r 6 4 0; ohr-nah+ohr-fern r 50 40 10; schwanz r -40 -20'], [420, 600, 'kopf r -4 3 -2']], { zu: [[0, 420]] }));
  const riesig = Math.min(VW * .125, VH * .17), H = wort(L, Z, 'HATSCHI!', 0, 0, riesig), start = [kopfX() + h * .1, kopfY - riesig * .6], hy = (i) => Math.min(VH * .12, Z.oben - riesig * 1.35) + Math.abs(i - 3.5) * riesig * .08;
  H.forEach((e, i) => { const w = (i - 3.5) * 9; L.bewege(e, [{ transform: `translate(${start[0] - i * riesig * .66}px, ${start[1]}px) scale(.12)`, opacity: 0 }, { transform: `translate(${VW * .5 - riesig * 2.6}px, ${hy(i)}px) scale(1) rotate(${w / 3}deg)`, opacity: 1, offset: .2 },
    { transform: `translate(${VW * .5 - riesig * 2.6}px, ${hy(i)}px) scale(1.04) rotate(${w / 3}deg)`, opacity: 1, offset: .56 }, { transform: `translate(${VW * 1.12}px, ${VH * (.12 + .07 * (i % 4))}px) scale(.9) rotate(${w * 6}deg)`, opacity: 1 }], 1700, { delay: i * 16, easing: 'linear' }); });
  striche(L, Z, kopfX(), VW + 60, 7, 520, (i) => lama.y - h * .3 + i * h * .17); striche(L, Z, kopfX() - VW * .2, VW + 60, 5, 700, (i) => VH * (.06 + .07 * i));
  L.bewege(falter, [{ transform: `translate(${zx + g * .8}px, ${zy - g * 1.7}px) rotate(20deg)` }, { transform: `translate(${VW + g * 2}px, ${zy - VH * .16}px) rotate(760deg)` }], 620, { easing: 'ease-in' });
  for (const t of ziele) { const da = t.x > kopfX() - h; kippe(L, t, da ? [26, -16, 10, -5, 0] : [-5, 3, 0], da ? 1900 : 900); }
  await L.warte(1500);
  T.spiele(S(1500, [[0, 1500, 'kopf r -7 -8 -7 -7 y -5 -5 -5 -4; schwanz r 16 -10 16 -10']], { lacht: [[120, 1300]] })); await L.warte(950);
  T.spiele(S(600, [[0, 600, 'ohr-nah r -30 12 -26; ohr-fern r 24 -10 20; kopf r 3 -3']])); await L.warte(380);
  L.ton('boss_wolken', { laut: 1 }); const lauf = 1150, wann = (x) => Math.max(0, x / (kopfX() || 1)) * lauf;
  striche(L, Z, -40, kopfX(), 6, lauf, (i) => Z.K.top - h * (1.5 - .24 * i)); striche(L, Z, -60, VW * 1.05, 6, lauf * 1.3, (i) => VH * (.05 + .085 * i));
  for (const t of ziele) if (t.n !== 'vorhang-l') kippe(L, t, [24, 17, 21, -8, 4, 0], 1700, wann(t.x));
  alleWeg(Z).forEach((e, i) => { const x = e.offsetLeft; L.danach(() => e.remove()); L.bewege(e, [{ transform: 'translate(0, 0)' }, { transform: `translate(${VW * .3}px, ${-VH * .12}px) rotate(240deg)`, offset: .4 }, { transform: `translate(${VW * 1.1 - x}px, ${VH * (.1 * (i % 3) - .1)}px) rotate(700deg)` }], 1200, { delay: wann(x), easing: 'ease-in' }); });
  Z.bewohner.forEach((b) => L.nach(wann(b.x), () => b.f.lebt.schaue && b.f.lebt.schaue(1)));
  H.forEach((e, i) => L.bewege(e, [{ transform: `translate(${-riesig}px, ${VH * (.2 + .06 * (i % 4))}px) scale(.6) rotate(${-90 * i}deg)`, opacity: 1 }, { transform: `translate(${VW * .4}px, ${VH * (.1 + .09 * ((i * 3) % 5))}px) scale(.6) rotate(${200 - 60 * i}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${VW * 1.1}px, ${VH * (.02 + .1 * (i % 5))}px) scale(.6) rotate(${500 - 50 * i}deg)`, opacity: 1 }], 1900, { delay: i * 60, easing: 'linear' }));
  const F = Z.fenster, vor = F.teile['vorhang-l'], r = vor.getBoundingClientRect(), gw = h * .78, gh = gw * 1.15, gx = lama.x + T.x + h * .5 - gw / 2, gy = Z.stehtHinten - gh + 3;
  const tuch = L.ding(Z.vorn, 'sg-vorhang-frei', '', { left: r.left, top: r.top, width: r.width, height: r.height }); L.bewege(tuch, [{ transform: 'skewX(0deg)' }, { transform: 'skewX(-26deg) scaleX(1.2)' }], 220);
  vor.style.visibility = 'hidden'; L.danach(() => { vor.style.visibility = ''; });
  const zuX = gx + gw / 2 - r.left - r.width / 2, zuY = gy + gh / 2 - r.top - r.height / 2; await L.warte(230); L.ton('blatt_wendet', { laut: .7 });
  L.bewege(tuch, [{ transform: 'skewX(-26deg) scaleX(1.2)' }, { transform: `translate(${zuX * .4}px, ${zuY * .1 - VH * .06}px) rotate(-70deg) scale(1.1)`, offset: .4 }, { transform: `translate(${zuX * .85}px, ${zuY * .4}px) rotate(-20deg) scale(1.05, .8)`, offset: .78 }, { transform: `translate(${zuX}px, ${zuY}px) rotate(0deg) scale(${(gw / r.width).toFixed(3)}, ${(gh / r.height).toFixed(3)})` }], 1050, { easing: 'ease-in' });
  L.nach(700, () => T.spiele(S(500, [[0, 500, 'kopf r -10 -14; ohr-nah r -20 -30']])));
  await L.warte(1050);
  const geist = L.ding(Z.vorn, 'sg-geist', GESPENST, { left: gx, top: gy, width: gw, height: gh }), auge = geist.querySelector('[data-b="augen"]'); auge.style.opacity = '0'; tuch.style.visibility = 'hidden'; platz.style.visibility = 'hidden';
  L.ton('falz', { laut: .5 }); await L.bewege(geist, [{ transform: 'scale(1.25, .7)' }, { transform: 'scale(.9, 1.1)' }, { transform: 'scale(1)' }], 460);
  await L.bewege(geist, [0, -5, 5, -5, 5, 0].map((w) => ({ transform: `rotate(${w}deg)` })), 520); await L.warte(200);
  L.bewege(auge, [{ opacity: 0 }, { opacity: 1 }], 90); L.ton('silbe_leuchtet', { laut: .4 }); await L.warte(520);
  const s = Math.min(h * .55, Z.K.right - gx - gw), huepf = (von, bis, n) => Array.from({ length: n * 2 + 1 }, (_, i) => ({ transform: `translate(${von + (bis - von) * i / (n * 2)}px, ${i % 2 ? -h * .1 : 0}px) rotate(${i % 2 ? (i % 4 === 1 ? 5 : -5) : 0}deg)` }));
  await L.bewege(geist, huepf(0, s, 3), 850, { easing: 'linear' }); await L.bewege(geist, [{ transform: `translate(${s}px, 0) scaleX(1)` }, { transform: `translate(${s}px, 0) scaleX(-1)` }], 200);
  const an = Z.rechts - gx - gw * .1; await L.bewege(geist, huepf(s, an, 4).map((q) => ({ transform: q.transform + ' scaleX(-1)' })), 850, { easing: 'linear' });
  L.ton('stein_faellt', { laut: .6 }); const buch = ziele.filter((t) => t.art === 'buch').pop(); kippe(L, buch, [-7, 4, -2, 0], 800); L.bewege(geist, [{ transform: `translate(${an}px, 0) scale(-1, 1)` }, { transform: `translate(${an}px, 0) scale(-.72, 1.1)` }, { transform: `translate(${an + h * .16}px, 0) scale(-1, 1)` }], 380);
  Z.bewohner.forEach((b, i) => L.nach(200 + i * 120, () => b.f.lebt.geste())); await L.warte(620);
  T.x = an + h * .16 + gx + gw / 2 - lama.x - h * .5; T.stelle(); platz.style.visibility = ''; geist.style.visibility = 'hidden'; tuch.style.visibility = ''; L.ton('blatt_wendet_2', { laut: .6 });
  const jx = zuX + an + h * .16, sk = `scale(${(gw / r.width).toFixed(3)}, ${(gh / r.height).toFixed(3)})`;
  L.bewege(tuch, [{ transform: `translate(${jx}px, ${zuY}px) ${sk}` }, { transform: `translate(${jx * .6}px, ${zuY * .2 - VH * .08}px) rotate(200deg)`, offset: .45 }, { transform: 'translate(0, 0) rotate(360deg)' }], 1000);
  await T.spiele(S(900, [[0, 900, 'kopf r -14 14 -12 12 -8 6 x -4 4 -4 4; ohr-nah r -30 30 -30 30 -20']], { zu: [[0, 700]] }));
  vor.style.visibility = ''; tuch.style.visibility = 'hidden'; const tv = ziele[0]; tv.w = -14; kippe(L, tv, [8, -4, 0], 700);
  await T.wende(-1); await T.geh(-T.x, 1.7); await T.wende(1); await L.warte(200);
}
