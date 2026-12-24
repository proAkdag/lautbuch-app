import { anim, fertigVon, geist, geistTakt } from './lb_bewegung.mjs';
import { klang } from './lb_klang.mjs';

const el = (cls, ...k) => { const e = document.createElement('div'); e.className = cls; e.append(...k); return e; };
const setze = (e, o) => { Object.assign(e.style, o); return e; };
const WEICH = 'cubic-bezier(.45,.05,.35,1)', LANDEN = 'cubic-bezier(.35,0,.25,1)';
export const blattVon = { ort:  (null), tipp:  (null), karte:  (null) };

const flaeche = (teile) => { const r = teile.map(b => b.getBoundingClientRect()).filter(q => q.width && q.height); let l = Math.max(0, Math.min(...r.map(q => q.left))), u = innerHeight; const t = Math.max(0, Math.min(...r.map(q => q.top)));
  const s = document.querySelector('.schiene'), q = s && s.getBoundingClientRect(); if (q && q.width) { if (q.height > q.width) l = Math.max(l, q.right); else u = Math.min(u, q.top); }

  return { l, t, b: Math.min(innerWidth, Math.max(...r.map(q => q.right))) - l, h: Math.min(u, Math.max(...r.map(q => q.bottom))) - t }; };
function blatt(F, bild) {
  const oben = el('fz-halb'), vorn = el('fz-seite'), rueck = el('fz-seite fz-rueck'), klappe = el('fz-klappe', vorn, rueck), links = el('fz-seite fz-rueck'), rvorn = el('fz-seite fz-rueck'), aussen = el('fz-seite fz-aussen', ...(bild ? [bild] : [])), klappe2 = el('fz-klappe2', rvorn, aussen);
  const gross = el('fz-gross', oben, klappe), viertel = el('fz-viertel', links, klappe2), bogen = el('fz-bogen', gross, viertel), h = el('falz', bogen), m = F.h / 2, q = F.b / 2;
  setze(h, { left: F.l + 'px', top: F.t + 'px', width: F.b + 'px', height: F.h + 'px' }); h.setAttribute('aria-hidden', 'true');
  setze(oben, { height: m + 'px' }); setze(klappe, { top: m + 'px', height: m + 'px' }); setze(viertel, { height: m + 'px' });
  setze(links, { width: q + 'px' }); setze(klappe2, { left: q + 'px', width: q + 'px' });
  return { h, bogen, gross, viertel, klappe, klappe2, oben, vorn, m, q };
}
const viertelAuf = (F, B, x, y, k, dreh = 0) => `translate(${(x - F.l - B.q / 2).toFixed(1)}px, ${(y - F.t - B.m / 2).toFixed(1)}px) rotate(${dreh}deg) scale(${k.toFixed(4)})`;

export function falteZu(teile, bild) {
  const F = flaeche(teile), B = blatt(F, bild);
  const inhalt = (wo, dy) => teile.forEach(t => { if (!t.childElementCount) return; const r = t.getBoundingClientRect(), k = geist(t); setze(k, { position: 'absolute', left: r.left - F.l + 'px', top: r.top - F.t - dy + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', maxHeight: 'none' }); wo.append(k); geistTakt(k); });
  inhalt(B.oben, 0); inhalt(B.vorn, B.m); setze(B.viertel, { visibility: 'hidden' }); setze(B.h, { pointerEvents: 'none' });
  document.body.append(B.h);
  const heben = anim(B.bogen, [{ transform: 'none' }, { transform: 'translate(0px, -4px) scale(.965)' }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
  return { async ab(ziel) {
    await fertigVon(heben, 200);
    klang('falz', 340);
    await fertigVon(anim(B.klappe, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 340, easing: WEICH, fill: 'forwards' }), 340);
    setze(B.viertel, { visibility: 'visible' }); setze(B.gross, { visibility: 'hidden' });
    await fertigVon(anim(B.klappe2, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], { duration: 280, easing: WEICH, fill: 'forwards' }), 280);
    const o = ziel(), r = o && o.getBoundingClientRect(), da = r && r.width && r.left < innerWidth && r.right > 0 && r.top < innerHeight && r.bottom > 0;
    const x = da ? r.left + r.width / 2 : F.l + F.b / 2, y = da ? r.top + r.height / 2 : F.t + F.h / 2, k = Math.min(.3, 92 / B.q);
    const a = 'translate(0px, -4px) scale(.965)', mx = (F.l + B.q / 2 + x) / 2, my = Math.min(F.t + B.m / 2, y) - 30;
    await fertigVon(anim(B.bogen, [{ transform: a.replace('scale', 'rotate(0deg) scale'), opacity: 1 }, { transform: viertelAuf(F, B, mx, my, (.965 + k) / 2, -7), offset: .45 }, { transform: viertelAuf(F, B, x, y, k, 3), opacity: 1, offset: .86 }, { transform: viertelAuf(F, B, x, y, k * .8, 0), opacity: 0 }], { duration: 560, easing: LANDEN, fill: 'forwards' }), 560);
    B.h.remove();
    const d = da && (o.querySelector('.ld-druck') || o); if (d) anim(d, [{ transform: 'none' }, { transform: 'scale(1.12)', offset: .35 }, { transform: 'scale(.98)', offset: .7 }, { transform: 'none' }], { duration: 420 });
  }, weg() { B.h.remove(); } };
}

export async function falteAuf(teile, von, bild, baue) {
  const F = flaeche(teile), B = blatt(F, bild), k = Math.min(.3, 92 / B.q), x = von ? von.left + von.width / 2 : F.l + F.b / 2, y = von ? von.top + von.height / 2 : F.t + F.h / 2;
  setze(B.gross, { visibility: 'hidden' }); setze(B.klappe2, { transform: 'rotateY(-180deg)' }); setze(B.klappe, { transform: 'rotateX(180deg)' });
  document.body.append(B.h);
  try {
    await fertigVon(anim(B.bogen, [{ transform: viertelAuf(F, B, x, y, k * .8, 0), opacity: 0 }, { transform: viertelAuf(F, B, x, y - 12, k, -4), opacity: 1, offset: .22 }, { transform: viertelAuf(F, B, F.l + B.q / 2, F.t + B.m / 2, 1, 0), opacity: 1 }], { duration: 400, easing: LANDEN, fill: 'forwards' }), 400);
    klang('falz', 230);
    await fertigVon(anim(B.klappe2, [{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(0deg)' }], { duration: 230, easing: WEICH, fill: 'forwards' }), 230);
    setze(B.gross, { visibility: 'visible' }); setze(B.viertel, { visibility: 'hidden' });
    await fertigVon(anim(B.klappe, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 270, easing: WEICH, fill: 'forwards' }), 270);
  } finally { try { baue(); } finally { B.h.style.pointerEvents = 'none'; requestAnimationFrame(() => fertigVon(anim(B.h, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease', fill: 'forwards' }), 260).then(() => B.h.remove())); setTimeout(() => B.h.remove(), 900); } }
}
