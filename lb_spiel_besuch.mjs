import { S } from './lb_fig_buehne.mjs';
import { mund } from './lb_fig_gesten.mjs';
import { gemerkt, heute, merke } from './lb_spiel_gestern.mjs';
import { BLUME, RUEBE, SCHNEEKOPF, SCHNEEMANN } from './lb_spiel_bild.mjs';

const wuchs = () => { const t = gemerkt('blumen'); if (!t) return 1; const n = heute() - t; return n <= 0 ? 0 : n === 1 ? .45 : 1; };
export function topf(Z) {
  const w = wuchs(), b = Z.fenster.teile.blumen; b.style.transform = `scale(${w || .001})`; const alt = Z.fenster.teile.topf.querySelector('.sg-ruebe'); if (alt) alt.remove();
  if (gemerkt('ruebe') === heute()) { const r = document.createElement('div'); r.className = 'sg-ruebe'; r.innerHTML = RUEBE; Z.fenster.teile.topf.append(r); }
}
const WEG = [[.34, .62, .16], [.5, .8, .36], [.56, 1.06, .74]];

const gastVon = (Z) => (Z.jahreszeit === 'winter' ? null : Z.jahreszeit === 'herbst' ? 'bw-hirsch' : 'bw-kuh-hut');
function kopfDing(L, Z, wer) {
  const F = Z.fenster, hirsch = wer === 'bw-hirsch', pot = [F.x + F.w * .29, F.y + F.h * .7], g = F.w * (wer ? hirsch ? 2.5 : 2.6 : 1.05), m = wer ? mund(wer.slice(3)) : null, [mx, my] = m ? [1 - m[0] / 500, m[1] / 500] : [.5, .7], ruhe = wer ? [pot[0] + F.w * .5, pot[1] - F.h * .1] : [F.x + F.w * .74, F.y + F.h * .5];
  const K = L.ding(Z.vorn, 'sg-kopf' + (Z.nacht ? ' sg-daemmer' : ''), wer ? '' : SCHNEEKOPF, { left: -mx * g, top: -my * g * (wer ? 1 : 1.3), width: g, height: wer ? g : g * 1.3 }); K.style.transformOrigin = `${mx * 100}% ${my * 100}%`; if (!wer) nasen(K);
  const kf = wer ? L.figur(L.ding(K, 'sg-platz sg-gespiegelt', '', { left: 0, top: 0, width: g, height: g }), wer, {}) : null;
  if (kf) kf.lebt.svg.querySelectorAll('[data-teil]').forEach((q) => { if (/^(rumpf|bein-|schwanz)/.test(q.dataset.teil)) q.style.visibility = 'hidden'; else if (q.dataset.teil === 'kopf') q.style.visibility = 'visible'; });
  return { K, kf, ruhe, pot };
}
const nasen = (e) => { const hell = gemerkt('ruebe') === heute(); e.querySelector('[data-b="blume"]').style.opacity = hell ? '1' : '0'; e.querySelector('[data-b="nase"]').style.opacity = hell ? '0' : '1'; };
export function besuchWeg(Z) { clearTimeout(Z.besuchEnde); Z.besuch = 0; Z.fenster.teile.gast.querySelectorAll('.sg-gast-steht').forEach((e) => e.remove()); }
export function besuchRuhig(L, Z) { const wer = gastVon(Z), { K, ruhe } = kopfDing(L, Z, wer); K.style.transform = `translate(${ruhe[0]}px, ${ruhe[1]}px)`; if (wer) merke('blumen', wuchs() ? undefined : 0); else merke('ruebe', gemerkt('ruebe') === heute() ? 0 : undefined); topf(Z); return [K]; }

export async function besuch(L, Z) {
  const F = Z.fenster, gast = F.teile.gast, bw = gast.clientWidth, bh = gast.clientHeight, winter = Z.jahreszeit === 'winter', wer = gastVon(Z), stufe = Z.besuch || 0;
  Z.besuch = (stufe + 1) % 4; clearTimeout(Z.besuchEnde); L.danach(() => topf(Z));
  const e = L.ding(gast, 'sg-gastfigur' + (Z.nacht ? ' sg-daemmer' : ''), winter ? SCHNEEMANN : '', { left: 0, top: 0, width: bh, height: bh }), f = winter ? null : L.figur(e, wer, {}), sohle = f ? f.lebt.mass.sohle / 500 : .97;
  if (winter) nasen(e);
  const bei = (x, y, s, r = 0) => `translate(${(x * bw - bh / 2).toFixed(1)}px, ${(y * bh - bh * sohle).toFixed(1)}px) rotate(${r}deg) scale(${s})`; e.style.transformOrigin = `50% ${sohle * 100}%`;
  const huepf = (a, b, n, ms) => L.bewege(e, Array.from({ length: n * 2 + 1 }, (_, i) => { const u = i / (n * 2); return { transform: bei(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - (i % 2 ? .07 * b[2] : 0), a[2] + (b[2] - a[2]) * u, i % 2 ? (i % 4 === 1 ? 5 : -5) : 0) }; }), ms, { easing: 'linear' });
  if (stufe < 3) {
    const a = stufe ? WEG[stufe - 1] : [.24, .6, .02], b = WEG[stufe]; L.ton('kachel_tipp', { laut: .3 + .1 * stufe }); await huepf(a, b, 2 + stufe, 900);
    if (f) L.neben(() => f.lebt.spiele(S(900, [[0, 900, 'kopf r 0 -10 -10 0']]))); else L.bewege(e.querySelector('[data-b="hut"]'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-16px) rotate(8deg)' }, { transform: 'translateY(0)' }], 700);
    const steht = e.cloneNode(true); steht.className = 'sg-gast-steht' + (Z.nacht ? ' sg-daemmer' : ''); steht.style.transform = bei(...b); await L.warte(650);
    gast.replaceChildren(steht); Z.besuchEnde = setTimeout(() => { Z.besuch = 0; steht.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).onfinish = () => steht.remove(); }, 45000); return;
  }
  gast.querySelectorAll('.sg-gast-steht').forEach((q) => q.remove()); const kopf = f ? mund(f.name) : [250, 236], s = winter ? 1.9 : 2.1, nah = [.5 - (kopf[0] / 500 - .5) * s * bh / bw, .56 + (sohle - kopf[1] / 500) * s, s];
  await huepf(WEG[2], nah, 1, 420); L.ton('stein_faellt', { laut: .5 }); const platt = [{ transform: bei(...nah) }, { transform: bei(nah[0], nah[1], s * 1.05) }, { transform: bei(...nah) }]; L.bewege(e, platt, 260); L.bewege(F.e, [0, 1.6, -1.2, .6, 0].map((w) => ({ transform: `rotate(${w}deg)` })), 420);
  const hauch = L.ding(gast, 'sg-hauch', '', { left: bw * .18, top: bh * .38, width: bw * .64, height: bh * .34 }); for (let i = 0; i < 2; i++) L.bewege(hauch, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: .85, transform: 'scale(1)', offset: .4 }, { opacity: 0, transform: 'scale(1.05)' }], 850, { delay: 250 + i * 900 });
  await L.warte(1500);
  const { K, kf, ruhe, pot } = kopfDing(L, Z, wer);
  const wo = ([x, y], w = 1, r = 0) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${w})` }), hinaus = [F.x + F.w * .6, F.y + F.h * .45], teil = (n) => K.querySelector(`[data-b="${n}"]`);
  L.ton('truhe_auf', { laut: .8 }); L.ton('stein_faellt', { laut: .7 }); e.style.visibility = 'hidden'; L.bewege(K, [{ ...wo(hinaus, .35), opacity: 0 }, { ...wo(hinaus, .45), opacity: 1, offset: .15 }, { ...wo([ruhe[0], ruhe[1] - F.h * .04], 1.1), opacity: 1, offset: .7 }, { ...wo(ruhe), opacity: 1 }], 480);
  L.bewege(F.e, [0, 3, -2.4, 1.4, 0].map((w) => ({ transform: `rotate(${w}deg)` })), 520); L.bewege(F.teile['vorhang-l'], [0, 24, -10, 5, 0].map((w) => ({ transform: `skewX(${w}deg)` })), 1100); L.bewege(F.teile['vorhang-r'], [0, -24, 10, -5, 0].map((w) => ({ transform: `skewX(${w}deg)` })), 1100);
  Z.bewohner.forEach((b, i) => L.nach(120 + i * 60, () => { b.f.lebt.schaue && b.f.lebt.schaue(b.x > F.x + F.w * .5 ? -1 : 1); L.bewege(b.e, [{ transform: 'translateY(0)' }, { transform: `translateY(${-b.h * .3}px)` }, { transform: 'translateY(0)' }], 420); })); await L.warte(1000);
  const topfDa = wuchs() > 0, blumen = (von, bis, ms) => L.bewege(F.teile.blumen, [{ transform: `scale(${von || .001})` }, { transform: `scale(${bis || .001})` }], ms);
  const wort = (t) => { const h = Math.max(30, F.w * .4), d = L.ding(Z.vorn, 'sg-laut', t, { left: F.x + F.w * 1.62, top: ruhe[1] - F.h * .5, fontSize: h }); L.bewege(d, [{ transform: 'translateX(-40px) scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .82 }, { transform: 'translateX(14px)', opacity: 0 }], 1700); };
  const fliegt = (bild, von, nach, w, ms) => { const d = L.ding(Z.vorn, '', bild, { left: -w / 2, top: -w / 2, width: w, height: w }); return L.bewege(d, [{ transform: `translate(${von[0]}px, ${von[1]}px) rotate(0deg)` }, { transform: `translate(${(von[0] + nach[0]) / 2}px, ${Math.min(von[1], nach[1]) - F.h * .3}px) rotate(200deg)`, offset: .5 }, { transform: `translate(${nach[0]}px, ${nach[1]}px) rotate(360deg)` }], ms).then(() => { d.style.visibility = 'hidden'; }); };
  if (winter) {
    const nase = teil('nase'), blume = teil('blume'), an = [ruhe[0], ruhe[1]], hut = () => L.bewege(teil('hut'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-22px) rotate(9deg)' }, { transform: 'translateY(0)' }], 800), schuettel = () => L.bewege(K, [0, -9, 10, -9, 6, 0].map((w) => wo(ruhe, 1, w)), 700);
    if (gemerkt('ruebe') !== heute()) { await schuettel(); nase.style.opacity = '0'; L.ton('kachel_weg', { laut: .7 }); await fliegt(RUEBE, an, pot, F.w * .36, 700); L.ton('stein_faellt', { laut: .6 }); merke('ruebe'); topf(Z); await L.warte(750);
      await L.bewege(K, [wo(ruhe), wo([ruhe[0] - F.w * .1, ruhe[1] + F.h * .08], 1, -8), wo(ruhe)], 700); L.ton('kachel_tipp', { laut: .6 }); await fliegt(BLUME, pot, an, F.w * .26, 600); blume.style.opacity = '1'; } else { await schuettel(); merke('ruebe', 0); topf(Z); blume.style.opacity = '0'; await fliegt(RUEBE, pot, an, F.w * .36, 700); nase.style.opacity = '1'; }
    L.ton('stern', { laut: .4 }); hut(); await L.warte(1500);
  } else if (topfDa) {
    let w = wuchs(); const voll = w; for (const z of [.62, .3, 0]) { L.bewege(K, [wo(ruhe), wo(pot, 1, -10), wo([pot[0] + F.w * .1, pot[1] - F.h * .05], 1, 5), wo(ruhe)], 620); await L.warte(230); L.ton('karte_zieht', { laut: .6 }); blumen(w, z * voll, 160); w = z * voll;
      for (let i = 0; i < 4; i++) { const h = F.w * .1, d = L.ding(Z.vorn, '', BLUME, { left: pot[0], top: pot[1] - h, width: h, height: h }), r = i - 1.5; L.bewege(d, [{ transform: 'scale(.6)', opacity: 1 }, { transform: `translate(${r * F.w * .2}px, ${-F.h * .2}px) rotate(120deg)`, opacity: 1, offset: .35, easing: 'ease-in' }, { transform: `translate(${r * F.w * .36}px, ${F.h * .9}px) rotate(320deg)`, opacity: 0 }], 1000); } await L.warte(420); }
    merke('blumen'); for (let i = 0; i < 4; i++) L.ton('kachel_weg', { nach: i * 320, laut: .5 }); L.neben(() => kf.lebt.spiele(S(2900, [[0, 1300, `kopf r ${Array.from({ length: 8 }, (_, i) => (i % 2 ? 4 : -4)).join(' ')}`]], { lacht: [[300, 2800]] }))); await L.warte(1400);
    if (kf.name === 'kuh-hut') { wort('Muh!'); L.ton('land_klappt', { laut: .3 }); } L.bewege(K, [wo(ruhe), wo([ruhe[0] + F.w * .06, ruhe[1] - F.h * .06], 1.12, 6), wo(ruhe)], 700); Z.bewohner.forEach((b, i) => L.nach(200 + i * 110, () => b.f.lebt.geste())); await L.warte(1500);
  } else {
    await L.bewege(K, [wo(ruhe), wo([pot[0] + F.w * .3, pot[1] - F.h * .02], 1, -8), wo([pot[0] + F.w * .3, pot[1] - F.h * .02], 1, -8), wo(ruhe, 1, 6), wo(ruhe)], 1700); await L.bewege(K, [wo(ruhe), wo([hinaus[0] + F.w * .5, hinaus[1] + F.h * .3], .5)], 420, { easing: 'ease-in' }); await L.warte(500);
    const h = F.w * .34; await L.bewege(K, [wo([hinaus[0] + F.w * .5, hinaus[1] + F.h * .3], .5), wo(ruhe)], 420); L.ton('kachel_tipp', { laut: .5 }); await fliegt(BLUME, ruhe, pot, h, 650); L.ton('stern', { laut: .4 }); merke('blumen', 0); await blumen(0, 1, 500); L.neben(() => kf.lebt.spiele(S(1500, [], { lacht: [[80, 1400]] }))); await L.warte(1300);
  }
  if (winter) for (const n of ['nase', 'blume']) e.querySelector(`[data-b="${n}"]`).style.opacity = teil(n).style.opacity;
  await L.bewege(K, [{ ...wo(ruhe), opacity: 1 }, { ...wo(hinaus, .45), opacity: 1, offset: .85 }, { ...wo(hinaus, .35), opacity: 0 }], 420, { easing: 'ease-in' }); e.style.visibility = '';
  topf(Z); await huepf(nah, WEG[1], 2, 700); await huepf(WEG[1], [.24, .6, .02], 4, 1100);
}
