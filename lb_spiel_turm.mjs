import { nameVon } from './lb_fig.mjs';
import { STERNCHEN, WOLKE } from './lb_spiel_bild.mjs';
export const RUECKEN = { esel: 214, kamel: 150, hirsch: 76, nashorn: 162, schwein: 54, 'kuh-hut': 60, ziege: 76, hund: 48, zauberer: 26, robo: 84, elch: 26, kuh: 38, 'loewe-leo': 28, panda: 22, puma: 12, maus: 86, drachenbaby: 52, moewe: 154, storch: 26, pinguin: 28, kueken: 82, ara: 44, meise: 84, 'eule-luna': 46, uhu: 70, delfin: 98, schnecke: 142, kraehe: 104 };
export const SCHWER = ['nashorn', 'esel', 'kamel', 'kuh-hut', 'elch', 'kuh', 'hirsch', 'loewe-leo', 'robo', 'panda', 'schwein', 'ziege', 'zauberer', 'hund', 'storch', 'pinguin', 'puma', 'drachenbaby', 'delfin', 'uhu', 'eule-luna', 'ara', 'moewe', 'kraehe', 'meise', 'maus', 'schnecke', 'kueken'];
const G = Math.PI / 180, weich = (u) => u * u * (3 - 2 * u);

export async function turm(L, Z) {
  const h = Z.bewohner[0].h, namen = [...Z.bewohner.map((b) => b.name)];
  for (const s of [...(Z.daten.bewohner || [])].reverse()) { const n = nameVon(s); if (namen.length < 5 && n && RUECKEN[n] && !namen.includes(n)) namen.push(n); }
  if (namen.length < 2) namen.push('maus');
  const wer = namen.slice(0, 5).sort((a, b) => SCHWER.indexOf(a) - SCHWER.indexOf(b)), fuss = Z.steht, mitte = Math.max(Z.K.left + h * .55, (Z.K.left + Z.links) / 2 - 4);
  Z.bewohner.forEach((b) => { b.e.style.visibility = b.stand.style.visibility = 'hidden'; }); L.danach(() => Z.bewohner.forEach((b) => { b.e.style.visibility = b.stand.style.visibility = ''; }));
  const T = wer.map((n, i) => {
    const b = Z.bewohner.find((q) => q.name === n), e = L.ding(Z.vorn, 'sg-platz', '', { left: 0, top: 0, width: h, height: h }), f = L.figur(e, n, { saat: i + 9 }), sohle = (f.lebt.mass.sohle || 456) / 500;
    const heim = b ? b.x + h / 2 : -h * (1 + .5 * i), q = { e, f, heim, da: !!b, sohle, hoch: h * (sohle - RUECKEN[n] / 500) * .93, x: heim, y: fuss, r: 0, s: 1 }; e.style.transformOrigin = `50% ${sohle * 100}%`; return q;
  });
  const stelle = (q) => { q.e.style.transform = `translate(${(q.x - h / 2).toFixed(2)}px, ${(q.y - h * q.sohle).toFixed(2)}px) rotate(${q.r.toFixed(2)}deg) scale(${(2 - q.s).toFixed(3)}, ${q.s.toFixed(3)})`; }; T.forEach(stelle);
  const kette = (n, w) => { let x = mitte, y = fuss, a = 0; for (let i = 0; i < n; i++) { const q = T[i]; q.x = x; q.y = y; a += w(i); q.r = a; x += Math.sin(a * G) * q.hoch * q.s; y -= Math.cos(a * G) * q.hoch * q.s; } return [x, y, a]; };
  T.forEach((q, i) => L.nach(i * 90, () => q.f.lebt.schaue && q.f.lebt.schaue(q.x < mitte ? 1 : -1))); await L.warte(350);
  for (let i = 0; i < T.length; i++) {
    const q = T[i], [zx, zy] = kette(i, () => 0), x0 = q.x, y0 = q.y, ms = q.da ? 520 : 680, luft = h * (.35 + .12 * i); L.ton('karte_weg', { laut: .5 });
    await L.bild((t) => { const u = Math.min(1, t / ms); q.x = x0 + (zx - x0) * u; q.y = y0 + (zy - y0) * u - 4 * luft * u * (1 - u); q.r = (zx > x0 ? 1 : -1) * 14 * Math.sin(Math.PI * u); stelle(q); return u < 1; });
    L.ton('stein_faellt', { laut: .25 + .06 * i });
    await L.bild((t) => { const u = Math.min(1, t / 190), d = Math.sin(Math.PI * u); for (let k = 0; k <= i; k++) T[k].s = 1 - .13 * d * (k === i ? 1 : .6); kette(i + 1, () => 0); T.slice(0, i + 1).forEach(stelle); return u < 1; });
  }
  const n = T.length, wank = (a, t, p) => (i) => a * Math.sin(t / p - i * .55) * (i ? 1 : .35); L.ton('karte_zieht', { laut: .4 });
  await L.bild((t) => { const u = Math.min(1, t / 2300), a = (u < .7 ? weich(u / .7) : 1 - weich((u - .7) / .3)) * 15 / Math.max(2, n - 1) * 1.35; kette(n, wank(a, t, 190)); T.forEach(stelle); return u < 1; });
  T.forEach((q, i) => L.nach(i * 70, () => q.f.lebt.geste())); L.ton('stern', { laut: .4 });
  const [ox, oy] = kette(n, () => 0); for (let i = 0; i < 5; i++) { const w = (i / 4 - .5) * 150 * G, g = h * .22, s = L.ding(Z.vorn, '', STERNCHEN, { left: ox - g / 2, top: Math.max(4, oy) - g / 2, width: g, height: g }); L.bewege(s, [{ transform: 'scale(.2)', opacity: 0 }, { transform: `translate(${Math.sin(w) * h * .7}px, ${-Math.cos(w) * h * .5}px) scale(1) rotate(60deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.sin(w) * h * .95}px, ${-Math.cos(w) * h * .3}px) scale(.6) rotate(140deg)`, opacity: 0 }], 1100, { delay: i * 50 }); }
  await L.warte(1100);
  const g = Math.max(24, h * .3), falter = L.ding(Z.vorn, 'sg-falter', '<i class="sg-fluegel"></i>', { left: 0, top: 0, width: g, height: g }); L.bewege(falter.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 240, { iterations: 8 });
  const fx = ox - g / 2, fy = Math.max(0, oy - g * .8); await L.bewege(falter, [[Z.lampe.x, Z.lampe.y + Z.lampe.h, 20], [Z.VW * .55, fy + h * .5, -18], [fx + h * .8, fy - h * .12, 12], [fx, fy, 0]].map(([x, y, r]) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` })), 1500);
  L.ton('silbe_leuchtet', { laut: .5 }); await L.warte(520);
  L.bewege(falter, [{ transform: `translate(${fx}px, ${fy}px)` }, { transform: `translate(${fx + 6}px, ${fy - h * .3}px) rotate(14deg)` }, { transform: `translate(${fx - 6}px, ${fy - h * .2}px) rotate(-10deg)` }], 1500); L.bewege(falter.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 200, { iterations: 14 });
  await L.bild((t) => { const u = Math.min(1, t / 520); kette(n, (i) => (i ? 1 : .4) * -13 * u * u); T.forEach(stelle); return u < 1; });
  L.ton('boss_wolken', { laut: .4 }); L.ton('falz', { laut: .6 });
  const von = T.map((q) => ({ x: q.x, y: q.y, r: q.r })), platz = T.map((q, i) => (q.da ? q.heim : Math.min(Z.links - h * .5, Z.K.left + h * (.5 + .35 * i))));
  T.forEach((q, i) => L.nach(420 + i * 90, () => { L.ton('stein_faellt', { laut: .4 }); const w = L.ding(Z.vorn, '', WOLKE, { left: platz[i] - h * .4, top: fuss - h * .38, width: h * .8, height: h * .5 }); L.bewege(w, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'translateY(-14px) scale(1.35)', opacity: 0 }], 900); }));
  await L.bild((t) => { let da = true; T.forEach((q, i) => { const ms = 460 + i * 90, u = Math.min(1, t / ms), v = von[i], um = (i % 2 ? 1 : -1) * 90; q.x = v.x + (platz[i] - v.x) * u; q.y = v.y + (fuss - v.y) * u * u - h * .5 * 4 * u * (1 - u) * .6; q.r = v.r + ((i ? (i % 2 ? 360 : -360) : 0) + um - v.r) * u; if (u >= 1) { q.r = um; q.y = fuss - h * .16; } else da = false; stelle(q); }); return !da; });
  await L.warte(650);
  await L.bild((t) => { let da = true; T.forEach((q, i) => { const u = Math.min(1, Math.max(0, (t - i * 80) / 380)); q.r = (i % 2 ? 90 : -90) * (1 - weich(u)); q.y = fuss - h * .16 * (1 - weich(u)) - h * .18 * Math.sin(Math.PI * u); if (u < 1) da = false; stelle(q); }); return !da; });
  T.forEach((q, i) => L.nach(i * 60, () => q.f.lebt.geste()));
  L.bewege(falter, [{ transform: `translate(${fx - 6}px, ${fy - h * .2}px) rotate(-10deg)`, opacity: 1 }, { transform: `translate(${Z.VW * .5}px, ${fy * .4}px) rotate(20deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Z.lampe.x}px, ${Z.lampe.y + Z.lampe.h * .7}px)`, opacity: 0 }], 1700); await L.warte(1350);
  await Promise.all(T.map((q) => { if (!q.da) return L.bild((t) => { const u = Math.min(1, t / 800); q.x = platz[T.indexOf(q)] + (-h - platz[T.indexOf(q)]) * u; q.y = fuss - Math.abs(Math.sin(u * Math.PI * 3)) * h * .22; stelle(q); return u < 1; }); return L.warte(300); }));
}
