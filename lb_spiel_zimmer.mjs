import { RUECKEN } from './lb_spiel_turm.mjs';
import { figur, figurBild, nameVon } from './lb_fig.mjs';
import { BILDER, bildSvg, STIEFEL, TUER } from './lb_spiel_bild.mjs';

const el = (cls, inhalt = '') => { const e = document.createElement('div'); e.className = cls; if (inhalt) e.innerHTML = inhalt; e.setAttribute('aria-hidden', 'true'); return e; };
const px = (n) => n.toFixed(1) + 'px';
export const lege = (e, x, y, w, h) => { Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(h) }); return { x, y, w, h }; };

const nurWachWennNoetig = (f) => {
  const l = f.lebt; let n = 0; const ein = () => { n++; f.halte(false); }, aus = () => { if (--n <= 0) { n = 0; f.halte(true); } };
  for (const k of ['geste', 'spiele', 'freue', 'gehe']) if (l[k]) { const alt = l[k]; l[k] = (...a) => { ein(); const p = alt.apply(l, a); p.then(aus); return p; }; }
  if (l.schaue) { const alt = l.schaue; l.schaue = (r) => { ein(); alt.call(l, r); setTimeout(aus, 450); }; } f.halte(true);
};

export function zimmer(ctx, { stunde, monat }, wahl = null) {
  const { raum } = ctx, szene = ctx.szene, VW = innerWidth, VH = innerHeight, schmal = VW < 600;
  const kante = raum.querySelector('.st-brett-kante'), plaetze = ctx.buecher.filter((b) => b && b.knopf);
  if (!kante || !plaetze.length) return null;
  const K = kante.getBoundingClientRect(), R = ctx.lage.buecher, hinten = Math.min(raum.querySelector('.st-brett-oben').getBoundingClientRect().top, K.top - 6);
  const links = Math.min(...R.map((r) => r.links)), rechts = Math.max(...R.map((r) => r.rechts)), oben = Math.min(...R.map((r) => r.oben));
  const steht = hinten + (K.top - hinten) * .62, stehtHinten = hinten + (K.top - hinten) * .16;
  const bodenY = hinten + (VH - hinten) * .9;
  const haupt = plaetze.find((p) => p.daten && p.daten.aktiv) || plaetze.find((p) => !p.leer), daten = (haupt && haupt.daten) || {};
  const jahreszeit = monat === 12 || monat <= 2 ? 'winter' : monat >= 9 ? 'herbst' : 'sommer', dunkelAb = { winter: 17, herbst: 19, sommer: 21 }[jahreszeit];
  const tageszeit = stunde >= dunkelAb || stunde < 6 ? 'nacht' : stunde < 10 ? 'morgen' : stunde < 17 ? 'tag' : 'abend', nacht = wahl ?? tageszeit === 'nacht', muede = nacht || stunde >= 18 || stunde < 6;

  const wand = el('sg-wand'), vorn = el('sg-vorn'); szene.before(wand); raum.append(vorn);
  const zuWand = (e) => { wand.append(e); return e; };
  const hinterBuecher = (e) => { szene.insertBefore(e, [...szene.children].find((c) => c.classList.contains('st-buch')) || null); return e; };

  const fw = schmal ? VW * .32 : Math.min(VW * .16, (K.top - VH * .24) / 1.17), F = { x: VW * .1, y: VH * (schmal ? .07 : .08), w: fw, h: fw * 896 / 768 };
  const fenster = zuWand(el('sg-fenster')); lege(fenster, F.x, F.y, F.w, F.h);
  const teile = Object.fromEntries(['blick', 'himmel', 'gast', 'rahmen', 'blumen', 'topf', 'stange', 'vorhang-l', 'vorhang-r'].map((n) => { const e = el('sg-' + n); fenster.append(e); return [n, e]; }));
  teile.blick.classList.add('sg-' + (nacht ? 'nacht-' + jahreszeit : jahreszeit));
  const weich = zuWand(el('sg-weich')), strahl = el('sg-strahl sg-strahl-' + (nacht ? 'mond' : 'sonne')); weich.append(strahl); strahl.style.clipPath = `polygon(${px(F.x + F.w * .16)} ${px(F.y + F.h * .15)}, ${px(F.x + F.w * .84)} ${px(F.y + F.h * .15)}, ${px(F.x + F.w * 3.2)} 100%, ${px(F.x + F.w * 1.5)} 100%)`;

  const bilder = {}, k = schmal ? VW * .2 / BILDER.boot.box[2] : VW * .235 / 330, bx = schmal ? VW * .49 - 114 * k : VW * .52, by = schmal ? VH * .1 : VH * .085;
  for (const [n, b] of Object.entries(BILDER)) {
    if (schmal && n !== 'boot') continue;
    const e = zuWand(el('sg-bild', bildSvg(n))), [x, y, w, h] = b.box, r = lege(e, bx + x * k, by + y * k, w * k, h * k);
    e.style.transformOrigin = `${px((b.haken[0] - x) * k)} ${px((b.haken[1] - y) * k)}`; bilder[n] = { e, ...r, glas: { x: bx + b.glas[0] * k, y: by + b.glas[1] * k, w: b.glas[2] * k, h: b.glas[3] * k }, teil: (t) => e.querySelector(`[data-b="${t}"]`) };
  }

  const lw = VW * (schmal ? .15 : .08), lh = lw * 160 / 120, lx = VW * (schmal ? .74 : .8), ly = VH * (schmal ? .09 : .1), lampeAn = nacht || tageszeit === 'abend';
  const schein = zuWand(el('sg-schein')), lampe = zuWand(el('sg-lampe' + (lampeAn ? ' sg-an' : ''))); lege(lampe, lx, ly, lw, lh); lege(schein, lx + lw / 2 - lw * 2.2, ly + lh * .55 - lw * 2.2, lw * 4.4, lw * 4.4); schein.style.opacity = lampeAn ? '1' : '0';

  const boden = zuWand(el('sg-boden')); lege(boden, 0, bodenY, VW, VH - bodenY);
  const u = bodenY - K.bottom, tuer = zuWand(el('sg-tuer', TUER)), T = lege(tuer, VW / 2 - u * .21, bodenY - u * .55, u * .42, u * .56);
  const stiefel = zuWand(el('sg-stiefel', STIEFEL)), sh = u * .34, S = lege(stiefel, Math.max(8, VW * (schmal ? .03 : .045)), bodenY + (VH - bodenY) * .45 - sh, sh * 150 / 120, sh);

  const bh = Math.min(VH * (schmal ? .085 : .138), (K.top - oben) * .5), bewohner = []; let x = links - 10;
  for (const s of [...(daten.bewohner || [])].reverse()) {
    if (!RUECKEN[nameVon(s)]) continue; if (x - bh < K.left - 4) break;
    const e = hinterBuecher(el('sg-bewohner')), stand = hinterBuecher(el('sg-stand')); szene.insertBefore(stand, e); lege(e, x - bh, steht - bh, bh, bh);
    const f = figur(e, s, { saat: bewohner.length + 3 }), sohle = (f.lebt.mass.sohle || 456) / 500; e.style.top = px(steht - bh * sohle); lege(stand, x - bh * .92, steht - bh * .075, bh * .84, bh * .13);
    nurWachWennNoetig(f); bewohner.push({ e, f, stand, name: f.name, x: x - bh, y: steht - bh * sohle, w: bh, h: bh, sohle }); x -= bh * .8;
  }

  let lama = null; const letztes = R[R.length - 1], hoch = Math.min(VH * (schmal ? .1 : .17), (K.top - oben) * .55);
  if (K.right - rechts > hoch * .3) {
    const box = hinterBuecher(el('sg-lama')); lege(box, letztes.links, stehtHinten - hoch, K.right + hoch * .2 - letztes.links, hoch + 2);
    const bild = el('sg-lama-bild'), im = new Image(); im.src = figurBild('lama', { ansicht: 'seite' }); im.alt = ''; bild.append(im); box.append(bild);
    const x0 = rechts - letztes.links - hoch * .6; lege(bild, x0, 0, hoch, hoch); lama = { box, bild, x0, h: hoch, x: letztes.links + x0, y: stehtHinten - hoch };
  }

  const ziele = () => [
    ...['vorhang-l', 'vorhang-r'].map((n, i) => ({ e: teile[n], x: F.x + F.w * (i ? .9 : .1), art: 'stoff', w: 0, n })),
    ...bewohner.map((b) => ({ e: b.e, x: b.x + b.w / 2, art: 'steht', w: 0, b })),
    ...plaetze.map((q, i) => ({ e: q.knopf, x: (R[i].links + R[i].rechts) / 2, art: 'buch', w: 0, H: ctx.m.H, leer: q.leer })),
    ...Object.values(bilder).map((b) => ({ e: b.e, x: b.x + b.w / 2, art: 'haengt', w: 0 })),
    { e: lampe, x: lx + lw / 2, art: 'haengt', w: 0 }, { e: stiefel, x: S.x + S.w / 2, art: 'steht', w: 0 },
  ];
  const schalte = (an, ms) => {
    const alt = teile.blick, neu = el('sg-blick sg-' + (an ? 'nacht-' + jahreszeit : jahreszeit)); alt.after(neu); teile.blick = neu; neu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms }).onfinish = () => alt.remove(); setTimeout(() => alt.remove(), ms + 200);
    strahl.classList.toggle('sg-strahl-mond', an); strahl.classList.toggle('sg-strahl-sonne', !an); strahl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms });
    Z.nacht = an; Z.lampeAn = an || tageszeit === 'abend'; Z.muede = an || stunde >= 18; lampe.classList.toggle('sg-an', Z.lampeAn); schein.animate([{ opacity: getComputedStyle(schein).opacity }, { opacity: Z.lampeAn ? 1 : 0 }], { duration: ms }); schein.style.opacity = Z.lampeAn ? '1' : '0';
  };
  const Z = { ctx, raum, szene, wand, vorn, VW, VH, schmal, K, R, hinten, links, rechts, oben, steht, stehtHinten, bodenY, daten, haupt, plaetze, tageszeit, jahreszeit, nacht, muede, lampeAn,
    fenster: { e: fenster, ...F, teile }, bilder, lampe: { e: lampe, schein, x: lx, y: ly, w: lw, h: lh }, tuer: { e: tuer, ...T }, stiefel: { e: stiefel, ...S }, bewohner, lama, ziele, hinterBuecher, u,
    freiAb: ctx.lage.begleit ? Math.max(rechts, ctx.lage.begleit.rechts) + 10 : rechts + 16, freiBis: K.right - 12, linksFrei: [K.left + 12, bewohner.length ? bewohner[bewohner.length - 1].x : links - 12], schalte, gefallen: [] }; return Z;
}
