import { S } from './lb_fig_buehne.mjs';
import { kopf, vz } from './lb_fig_gesten.mjs';
import { lider, zzz } from './lb_spiel_gaehnen.mjs';
const WOERTER = ['Mama', 'Oma', 'Opa', 'Lama', 'Mimi', 'Uhu', 'Esel', 'Igel', 'Ofen', 'Rose', 'Nase', 'Hose', 'Dose', 'Salat', 'Tomate', 'Limo', 'Sofa', 'Auto', 'Eis', 'Mut', 'Tal', 'Mais', 'Seil', 'Maus', 'Haus', 'Baum', 'Name', 'Wolke', 'Blume', 'Sonne'];
const MEHR = ['sch', 'ch', 'ei', 'au', 'eu', 'ie'], zerlege = (w) => { const t = []; w = w.toLowerCase(); for (let i = 0; i < w.length;) { const m = MEHR.find((x) => w.startsWith(x, i)); t.push(m || w[i]); i += m ? m.length : 1; } return t; };
export const lesbar = (laute) => { const s = new Set(laute.map((x) => String(x).toLowerCase())); return WOERTER.filter((w) => zerlege(w).every((t) => s.has(t))); };

export async function leben(L, Z, takt) { if (L.ruhig || !Z.bewohner.length) return; for (let i = 0; i < 6; i++) { await L.warte(7000 * takt); const b = Z.bewohner[(i * 2 + 1) % Z.bewohner.length], q = kopf(b.name), v = vz(b.name); if (b.f.lebt.svg.querySelector(`[data-teil="${q.split('+')[0]}"]`)) b.f.lebt.spiele(S(1700, [[0, 1700, `${q} r ${[[8, 0, 8, 0], [-9, -9, 6, 0], [5, 10, 10, 3]][i % 3].map((w) => w * v).join(' ')}`]], { zu: [[700, 860]] })); } }

export async function ruhe(L, Z, takt) {
  if (L.ruhig) return;
  await L.warte(12000 * takt); const T = Z.tuer, blatt = T.e.querySelector('[data-b="blatt"]'), mg = Z.u * .42, luke = L.ding(Z.wand, 'sg-guckt', '', { left: T.x + T.w * .32, top: T.y + T.h * .1, width: T.w * .46, height: T.h * .88 }), m = L.ding(luke, 'sg-platz', '', { left: T.w * .5, top: T.h * .88 - mg, width: mg, height: mg }), f = L.figur(m, 'maus', { spielt: true });
  L.bewege(blatt, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.3)' }], 700); await L.bewege(m, [{ transform: 'translateX(0)' }, { transform: `translateX(${-mg * .66}px)` }], 700, { delay: 500 }); await L.warte(1500); await L.bewege(m, [{ transform: `translateX(${-mg * .66}px)` }, { transform: 'translateX(0)' }], 300); await L.bewege(blatt, [{ transform: 'scaleX(.3)' }, { transform: 'scaleX(1)' }], 260); if (f) f.zu();
  await L.warte(26000 * takt); const lid = lider(L, Z), b = Z.R[Z.plaetze.indexOf(Z.haupt)]; if (lid && b) { await L.bewege(lid, [{ opacity: 0 }, { opacity: 1 }], 2200); zzz(L, Z, b.rechts, b.oben, Math.max(14, Z.VH * .035), 3); }
  await L.warte(60000 * takt); const g = Math.max(28, Z.lampe.w * .6), zx = Z.lampe.x + Z.lampe.w * .5 - g / 2, zy = Z.lampe.y + Z.lampe.h * .78, fa = L.ding(Z.wand, 'sg-falter', '<i class="sg-fluegel"></i>', { left: 0, top: 0, width: g, height: g }); L.bewege(fa.firstChild, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.35)' }, { transform: 'scaleX(1)' }], 260, { iterations: 27 });
  await L.bewege(fa, [[Z.VW * .45, Z.VH * 1.02, 40], [Z.VW * .6, Z.VH * .5, 10], [zx - g, Z.VH * .4, -20], [zx - g * .8, zy - g * .3, 15], [zx, zy, 0]].map(([x, y, r]) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` })), 7000);
  await L.warte(53000 * takt); const d = Z.daten, laute = (d.laute && d.laute.length ? d.laute : ['a', 'i', 'o', 'u', 'e'].filter((v, k) => d.vokale && d.vokale[k])).map(String), gr = Math.max(20, Z.VH * .05), S = [[Z.freiAb, Z.freiBis], Z.linksFrei].sort((a, c) => (c[1] - c[0]) - (a[1] - a[0]))[0], passt = lesbar(laute).filter((w) => w.length * gr * .62 <= S[1] - S[0]);
  if (passt.length) { const w = passt[Math.floor(Math.random() * passt.length)], x0 = (S[0] + S[1] - w.length * gr * .62) / 2; [...w].forEach((c, k) => { const e = L.ding(Z.szene, 'sg-laut', c, { left: x0 + k * gr * .62, top: Z.K.top - gr * 1.25, fontSize: gr }); L.bewege(e, [{ transform: `translate(${(k - w.length / 2) * 22}px, ${-gr * 1.6}px) rotate(${k % 2 ? 24 : -24}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 900, { delay: k * 420 }); }); }
  await new Promise(() => {});
}
