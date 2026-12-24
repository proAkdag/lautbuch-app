import KINDER from './lb_fig_kinder.mjs';
import LEUTE from './lb_fig_leute.mjs';
import MITBRINGSEL from './lb_fig_mitbringsel.mjs';
import { figurFrei, BODEN } from './lb_fig_frei.mjs';
import { bewohner } from './lb_fig_bewohner.mjs';
import { traegtVon } from './lb_fig_trage.mjs';
import { nameVon } from './lb_fig.mjs';
import { ART } from './lb_fig_leben.mjs';
import { el } from './lb_land_basis.mjs';
import { beinwerk, hatBeine, laufTempo } from './lb_land_schritt.mjs';
export { nameVon, MITBRINGSEL };
export const TEMPO = { ruhig: { schritt: 46, zyklus: 900 }, zuegig: { schritt: 56, zyklus: 560 }, flink: { schritt: 62, zyklus: 430 } };
export const HOCH = { elif: 130, kind: 92, klein: 58 };
const grobe = new Map(), grob = (svg) => { if (grobe.has(svg)) return grobe.get(svg); let aus = '', i = 0; for (;;) { const k = svg.indexOf('<g data-fein', i); if (k < 0) { aus += svg.slice(i); break; } aus += svg.slice(i, k); let tief = 1, p = svg.indexOf('>', k) + 1; while (tief) { const auf = svg.indexOf('<g', p), ende = svg.indexOf('</g>', p); if (auf >= 0 && auf < ende) { tief++; p = auf + 2; } else { tief--; p = ende + 4; } } i = p; } grobe.set(svg, aus); return aus; };
const mitGrob = (q) => q.svg ? { ...q, svg: grob(q.svg) } : Object.fromEntries(Object.entries(q).map(([k, v]) => [k, { ...v, svg: grob(v.svg) }]));
const alsBild = new Map(), bildVon = (svg) => { const g = grob(svg); if (!alsBild.has(g)) alsBild.set(g, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(/xmlns=/.test(g) ? g : g.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))); return alsBild.get(g); };
const DRAUSSEN = { huepft: { zyklus: 400, weg: 270, hoch: 62 }, springt: { zyklus: 760, weg: 520 } };
const draussen = (tun) => { const alt = Object.fromEntries(Object.keys(DRAUSSEN).map(k => [k, { ...ART[k] }])); for (const k in DRAUSSEN) Object.assign(ART[k], DRAUSSEN[k]); try { return tun(); } finally { for (const k in alt) Object.assign(ART[k], alt[k]); } };
const flott = (m) => ({ ...m, schritt: m.schritt * 1.9, zyklus: m.zyklus * .5 });

const ruhebild = (box, anfang, gespiegelt) => { const bild = el('img', 'ld-ruhebild'), fertig = new Map(); bild.alt = ''; bild.draggable = false; bild.src = anfang; if (gespiegelt) bild.style.transform = 'scaleX(-1)'; box.append(bild); let ruht = true, lauf = 0;
  const zeichnung = () => [...box.querySelectorAll(':scope > svg')];
  return { get ruht() { return ruht; },
    lebe() { lauf++; if (!ruht) return; ruht = false; for (const q of zeichnung()) q.style.display = ''; bild.hidden = true; },
    ruhe() { if (ruht) return; const S = zeichnung(), svg = S.find(q => q.style.visibility !== 'hidden') || S[0], dreh = svg.style.transform, ich = ++lauf, k = S.indexOf(svg) + dreh; ruht = true;
      if (!fertig.has(k)) { const q = svg.cloneNode(true), v = svg.viewBox.baseVal; for (const n of ['transform', 'position', 'inset', 'width', 'height']) q.style[n] = ''; q.setAttribute('width', v.width); q.setAttribute('height', v.height); q.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); fertig.set(k, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(q))); }
      bild.src = fertig.get(k); bild.style.transform = dreh; bild.decode().then(() => { if (ich !== lauf) return; bild.hidden = false; for (const q of S) q.style.display = 'none'; }, () => { if (ich === lauf) ruht = false; }); } }; };

const STAND = .6;
export function spielfigur(wer, kasten, { gangart, traegt = [], ruhig }) {
  const n = nameVon(wer) || 'elif', px = HOCH.elif / 500;
  if (KINDER[n]) { const folge = traegt.filter(x => x === 'schuhe' || MITBRINGSEL[x]), F = figurFrei(kasten, mitGrob(KINDER[n]), { ...gangart, ruhig, ...(folge.length ? { bilder: MITBRINGSEL, traegt: traegtVon(folge, MITBRINGSEL) } : {}) }); F.weiter(0); return { F, px, name: n, mass: F.mass, gang: { schritt: gangart.schritt, zyklus: gangart.zyklus, boden: BODEN }, tempo: (dx, dy) => { const l = Math.hypot(dx, dy) || 1; return 2 * px / (STAND * gangart.zyklus * Math.hypot(dx / l / gangart.schritt, dy / l / (gangart.schritt * BODEN))); } }; }
  const m = n === 'kraehe' ? flott(LEUTE[n].mass) : LEUTE[n].mass, B = draussen(() => bewohner(kasten, { ...mitGrob(LEUTE[n]), mass: m }, { ruhig, saat: 5 })), A = m.flug ? ART.fliegt : m.tier ? null : DRAUSSEN.huepft, k = A ? 100 / (A.weg * px / A.zyklus * 1000) : 1.4; let x = 0, vor = 0;
  return { px, name: n, mass: B.mass, tempo: () => A ? .1 : 2 * m.schritt / STAND * px / m.zyklus * k, F: { get x() { return x; }, get steht() { return B.steht; }, get blick() { return B.blick; }, get auslauf() { return B.auslauf * k; }, gehe([dx]) { return B.gehe(Math.abs(dx) > .1 ? Math.sign(dx) : B.blick || 1); }, richtung(dx, dy) { if (Math.abs(dx) > Math.abs(dy) * .3 && Math.sign(dx) !== B.blick) B.gehe(Math.sign(dx)); }, halte() { B.halte(); }, freue() { return B.geste(); }, spiele(q) { return B.spiele(q); }, punkt: (p) => B.punkt(p), get spiegel() { return B.spiegel; }, schaue(r) { B.schaue(r); }, mass: B.mass, weiter(ms) { draussen(() => B.weiter(ms)); x += (B.x - vor) * k; vor = B.x; } } };
}

export function laeufer(wer, innen, { gangart, ruhig, saat }) {
  const n = nameVon(wer), kind = !!(n && KINDER[n] && !LEUTE[n]), quelle = kind ? KINDER[n] : LEUTE[n]; if (!quelle) return null;
  const box = el('div', kind ? 'ld-kind' : 'ld-tier'), px = (kind ? HOCH.kind : HOCH.klein) / 500, kala = n === 'kraehe', m = kind ? quelle.vorn.mass : kala ? flott(quelle.mass) : quelle.mass; innen.replaceChildren(box);
  const flattert = n === 'drachenbaby', frei = !kind && !!(m.flug || m.gleiten || m.wasser || flattert), geht = quelle.gang || quelle, weise = kind || kala || n === 'maus' ? 'uhr' : frei ? 'frei' : hatBeine(geht) ? 'beine' : 'huepft', extra = weise === 'beine' || n === 'maus' || flattert;
  const kehrt = quelle.gang ? -1 : 1;
  const uhr = weise !== 'uhr' ? null : kind ? { schritt: gangart.schritt, zyklus: gangart.zyklus, boden: BODEN } : kala ? { schritt: m.schritt, zyklus: m.zyklus, boden: 1 } : { schritt: 40, zyklus: 380, boden: BODEN };
  const vmax = uhr ? 2 * uhr.schritt / STAND * px / uhr.zyklus * 1000 * 1.65 : weise === 'beine' ? laufTempo(geht) * px : 105, freiTempo = m.wasser ? DRAUSSEN.springt.weg * px / DRAUSSEN.springt.zyklus * 1000 : 90;
  const R = ruhebild(box, bildVon(kind ? quelle.vorn.svg : quelle.svg), !kind && m.ruheBlick === -1); let f = null, W = null, wann = 3000 + (saat * 7919 % 19) * 1300, los = false, weiterhin = false;
  const hol = () => { if (f) return f; f = kind ? figurFrei(box, mitGrob(quelle), { ...gangart, ruhig }) : draussen(() => bewohner(box, { ...mitGrob(quelle), mass: m }, { ruhig, saat })); if (kind) f.weiter(0); return f; }, lebe = () => { hol(); R.lebe(); };
  const gehend = () => { if (W) return W; if (!extra) return W = hol(); const g = el('div', 'ld-gehend'); box.append(g); W = weise === 'beine' ? beinwerk(g, mitGrob(geht)) : n === 'maus' ? figurFrei(g, mitGrob(KINDER.maus), { schritt: uhr.schritt, zyklus: uhr.zyklus, ruhig }) : draussen(() => bewohner(g, { ...mitGrob(quelle), mass: { ...m, flug: true } }, { ruhig, saat, regt: false })); if (n === 'maus') { g.classList.add('ld-schmal'); W.weiter(0); } return W; };
  const zeige = (an) => box.classList.toggle('ld-geht-los', an), ruht = () => { if (f && !kind) { f.gehe(f.blick); f.halte(); draussen(() => f.weiter(.01)); } };
  const wieder = (blick) => { if (!extra) return; zeige(false); if (blick && blick !== hol().blick) { f.schaue(blick); f.weiter(210); } R.lebe(); };
  const L = { name: n, kind, weise, uhr, px, vmax, mass: m, frei, get steht() { return !los && (!f || f.steht); }, get imGang() { return los; }, get fuesse() { return los && weise === 'beine' ? W.fuesse : null; },  get x() { return weise === 'uhr' && W ? W.x : 0; }, regt: () => !kind && !los && !R.ruht,
    neu() { weiterhin = los; },
    beginnt(dx, dy, P) { if (los) return; los = true; if (!extra) lebe(); else { ruht(); gehend(); zeige(true); if (weise === 'beine') W.hin(P, L.masstab, kehrt * (f ? f.spiegel : m.ruheBlick ?? 1)); } if (weise !== 'beine') W = gehend(), W.gehe(weise === 'uhr' && !kala ? [dx, dy] : Math.abs(dx) > 1e-3 ? Math.sign(dx) : W.blick || 1); }, masstab: px,
    geh(dt, P, vx, vy, gross, takt = null, halt = false) { L.masstab = px * gross; const v = Math.hypot(vx, vy); if (!los) { if (v < 3) return; L.beginnt(vx, vy, P); }
      if (weise === 'beine') { W.weiter(dt, P, vx, vy, px * gross); if (W.steht && v < 3) { los = false; wieder(kehrt * W.spiegel * (m.blick || 1)); } return; }
      if (weiterhin && !halt) { weiterhin = false; if (weise === 'uhr') W.gehe(kala ? Math.sign(vx) || W.blick : [vx, vy]); }
      if (halt || v < 3 && !takt) W.halte(); else if (weise === 'uhr' && !kala) W.richtung(vx, vy); else if (Math.abs(vx) > Math.abs(vy) * .3 && Math.abs(vx) > 3 && Math.sign(vx) !== W.blick) W.gehe(Math.sign(vx));
      const ms = takt ?? dt * (weise === 'uhr' ? 1 : v < 3 ? 1 : Math.max(.6, Math.min(2, v / gross / freiTempo))); if (weise === 'uhr') W.weiter(ms); else draussen(() => W.weiter(ms)); if (W.steht && (v < 3 || halt)) { los = false; if (extra) wieder(n === 'maus' ? 0 : W.blick); } },
    stopp() { if (!los) return; if (weise === 'beine') { los = false; wieder(kehrt * W.spiegel * (m.blick || 1)); } else W.halte(); },
    gruesse() { if (ruhig) return Promise.resolve(); lebe(); return kind ? f.freue() : f.geste(); },
    spiele(szene) { if (ruhig || !szene) return Promise.resolve(); lebe(); return f.spiele(szene); }, schaue(r) { if (!kind && !ruhig) { lebe(); f.schaue(r); } },
    punkt(p) { lebe(); return f.punkt(p); }, get spiegel() { return hol().spiegel; },
    weiter(ms) { if (kind && R.ruht) return; if (!f) { wann -= ms; if (wann > 0 || ruhig) return; hol(); } const an = kind ? (f.weiter(ms), !f.steht) : draussen(() => f.weiter(ms)) !== false; if (an) R.lebe(); else R.ruhe(); } };
  return L;
}
