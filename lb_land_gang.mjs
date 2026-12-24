import KINDER from './lb_fig_kinder.mjs';
import LEUTE from './lb_fig_leute.mjs';
import MITBRINGSEL from './lb_fig_mitbringsel.mjs';
import { figurFrei } from './lb_fig_frei.mjs';
import { bewohner } from './lb_fig_bewohner.mjs';
import { traegtVon } from './lb_fig_trage.mjs';
import { nameVon } from './lb_fig.mjs';
import { ART } from './lb_fig_leben.mjs';
import { el } from './lb_land_basis.mjs';
export { nameVon, MITBRINGSEL };
export const TEMPO = { ruhig: { schritt: 46, zyklus: 900 }, zuegig: { schritt: 56, zyklus: 560 }, flink: { schritt: 62, zyklus: 430 } };
export const HOCH = { elif: 130, kind: 92, klein: 58 };
const grobe = new Map(), grob = (svg) => { if (grobe.has(svg)) return grobe.get(svg); let aus = '', i = 0; for (;;) { const k = svg.indexOf('<g data-fein', i); if (k < 0) { aus += svg.slice(i); break; } aus += svg.slice(i, k); let tief = 1, p = svg.indexOf('>', k) + 1; while (tief) { const auf = svg.indexOf('<g', p), ende = svg.indexOf('</g>', p); if (auf >= 0 && auf < ende) { tief++; p = auf + 2; } else { tief--; p = ende + 4; } } i = p; } grobe.set(svg, aus); return aus; };
const mitGrob = (q) => q.svg ? { ...q, svg: grob(q.svg) } : Object.fromEntries(Object.entries(q).map(([k, v]) => [k, { ...v, svg: grob(v.svg) }]));
const alsBild = new Map(), bildVon = (svg) => { const g = grob(svg); if (!alsBild.has(g)) alsBild.set(g, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(/xmlns=/.test(g) ? g : g.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))); return alsBild.get(g); };
const DRAUSSEN = { huepft: { zyklus: 400, weg: 270, hoch: 62 }, springt: { zyklus: 760, weg: 520 } };
const draussen = (tun) => { const alt = Object.fromEntries(Object.keys(DRAUSSEN).map(k => [k, { ...ART[k] }])); for (const k in DRAUSSEN) Object.assign(ART[k], DRAUSSEN[k]); try { return tun(); } finally { for (const k in alt) Object.assign(ART[k], alt[k]); } };
const flott = (m, kala) => kala ? { ...m, schritt: m.schritt * 1.9, zyklus: m.zyklus * .42 } : m.tier ? { ...m, schritt: m.schritt * 1.7, hub: m.hub * 1.2, zyklus: m.zyklus * .44 } : m;

const ruhebild = (box, anfang, gespiegelt) => { const bild = el('img', 'ld-ruhebild'), fertig = new Map(); bild.alt = ''; bild.draggable = false; bild.src = anfang; if (gespiegelt) bild.style.transform = 'scaleX(-1)'; box.append(bild); let ruht = true, lauf = 0;
  const zeichnung = () => [...box.querySelectorAll(':scope > svg')];
  return { get ruht() { return ruht; },
    lebe() { lauf++; if (!ruht) return; ruht = false; for (const q of zeichnung()) q.style.display = ''; bild.hidden = true; },
    ruhe() { if (ruht) return; const S = zeichnung(), svg = S.find(q => q.style.visibility !== 'hidden') || S[0], dreh = svg.style.transform, ich = ++lauf, k = S.indexOf(svg) + dreh; ruht = true;
      if (!fertig.has(k)) { const q = svg.cloneNode(true), v = svg.viewBox.baseVal; for (const n of ['transform', 'position', 'inset', 'width', 'height']) q.style[n] = ''; q.setAttribute('width', v.width); q.setAttribute('height', v.height); q.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); fertig.set(k, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(q))); }
      bild.src = fertig.get(k); bild.style.transform = dreh; bild.decode().then(() => { if (ich !== lauf) return; bild.hidden = false; for (const q of S) q.style.display = 'none'; }, () => { if (ich === lauf) ruht = false; }); } }; };

export function spielfigur(wer, kasten, { gangart, traegt = [], ruhig }) {
  const n = nameVon(wer) || 'elif', px = HOCH.elif / 500;
  if (KINDER[n]) { const folge = traegt.filter(x => x === 'schuhe' || MITBRINGSEL[x]), F = figurFrei(kasten, mitGrob(KINDER[n]), { ...gangart, ruhig, ...(folge.length ? { bilder: MITBRINGSEL, traegt: traegtVon(folge, MITBRINGSEL) } : {}) }); F.weiter(0); return { F, px, name: n, mass: F.mass }; }
  const m = flott(LEUTE[n].mass, n === 'kraehe'), B = draussen(() => bewohner(kasten, { ...mitGrob(LEUTE[n]), mass: m }, { ruhig, saat: 5 })), A = m.flug ? ART.fliegt : m.tier ? null : DRAUSSEN.huepft, k = A ? 100 / (A.weg * px / A.zyklus * 1000) : 1.4; let x = 0, vor = 0;
  return { px, name: n, mass: B.mass, F: { get x() { return x; }, get steht() { return B.steht; }, get blick() { return B.blick; }, get auslauf() { return B.auslauf * k; }, gehe([dx]) { return B.gehe(Math.abs(dx) > .1 ? Math.sign(dx) : B.blick || 1); }, richtung(dx, dy) { if (Math.abs(dx) > Math.abs(dy) * .3 && Math.sign(dx) !== B.blick) B.gehe(Math.sign(dx)); }, halte() { B.halte(); }, freue() { return B.geste(); }, spiele(q) { return B.spiele(q); }, punkt: (p) => B.punkt(p), get spiegel() { return B.spiegel; }, schaue(r) { B.schaue(r); }, mass: B.mass, weiter(ms) { draussen(() => B.weiter(ms)); x += (B.x - vor) * k; vor = B.x; } } };
}

export function laeufer(wer, innen, { gangart, ruhig, saat }) {
  const n = nameVon(wer), kind = !!(n && KINDER[n] && !LEUTE[n]), quelle = kind ? KINDER[n] : LEUTE[n]; if (!quelle) return null;
  const box = el('div', kind ? 'ld-kind' : 'ld-tier'), px = (kind ? HOCH.kind : HOCH.klein) / 500, m = kind ? quelle.vorn.mass : flott(quelle.mass, n === 'kraehe'), frei = !kind && !!(m.flug || m.gleiten), H = DRAUSSEN[m.wasser ? 'springt' : 'huepft']; innen.replaceChildren(box);
  const tempo = kind ? 2 * gangart.schritt / .6 * px / gangart.zyklus * 1000 : frei ? 90 : m.tier || n === 'kraehe' ? 2 * m.schritt / .6 * px / m.zyklus * 1000 : H.weg * px / H.zyklus * 1000;
  const R = ruhebild(box, bildVon(kind ? quelle.vorn.svg : quelle.svg), !kind && m.ruheBlick === -1); let f = null, vor = 0, wann = 3000 + (saat * 7919 % 19) * 1300;
  const hol = () => { if (f) return f; f = kind ? figurFrei(box, mitGrob(quelle), { ...gangart, ruhig }) : draussen(() => bewohner(box, { ...mitGrob(quelle), mass: m }, { ruhig, saat })); if (kind) f.weiter(0); return f; }, lebe = () => { hol(); R.lebe(); };
  return { name: n, kind, hoch: kind ? 80 : 52, frei, tempo, mass: m, get steht() { return !f || f.steht; }, regt: () => !kind && !R.ruht,
    gehe(dx, dy) { lebe(); f.gehe(kind ? [dx, dy] : Math.abs(dx) > 1 ? Math.sign(dx) : f.blick || 1); },
    lenke(dx, dy) { if (kind) hol().richtung(dx, dy); else if (Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy) * .3 && Math.sign(dx) !== hol().blick) f.gehe(Math.sign(dx)); }, halte() { if (f) f.halte(); },
    gruesse() { if (ruhig) return Promise.resolve(); lebe(); return kind ? f.freue() : f.geste(); },
    spiele(szene) { if (ruhig || !szene) return Promise.resolve(); lebe(); return f.spiele(szene); }, schaue(r) { if (!kind && !ruhig) { lebe(); f.schaue(r); } },
    punkt(p) { lebe(); return f.punkt(p); }, get spiegel() { return hol().spiegel; },
    weiter(ms) { if (kind && R.ruht) return 0; if (!f) { wann -= ms; if (wann > 0 || ruhig) return 0; hol(); }
      const an = kind ? (f.weiter(ms), !f.steht) : draussen(() => f.weiter(ms)) !== false, w = (f.x - vor) * px; vor = f.x; if (an) R.lebe(); else R.ruhe(); return w; } };
}
