import { mackenwahl } from './lb_fig_macken.mjs';
import { begegnungen, skripte } from './lb_fig_begegnungen.mjs';
import { netz, bahn } from './lb_land_netz.mjs';
import { spielfigur, laeufer, TEMPO, HOCH, MITBRINGSEL } from './lb_land_gang.mjs';
import { el, s, WEG, ruhig, KURVE, zu, warte } from './lb_land_basis.mjs';
import { spieleOrt } from './lb_orte_leben.mjs';
const FUSS = 60, KLEIN = 29, NEBEN = 64;
let wahl = null, duett = null, geschafft = () => false;

export function wandern(K, o) {
  const { s: S, welt, roll, figur, orte, stand, PLATZ } = K, N = netz({ w: K.w, h: K.h, wandern: K.wege }), T = TEMPO[o.tempo] || TEMPO.zuegig, still = ruhig(), uhren = new Set(), { rufe, melde } = o;
  geschafft = o.gemeistert; wahl ||= mackenwahl({ gemeistert: (t) => geschafft(t) }); duett ||= begegnungen({ gemeistert: (t) => geschafft(t) }); duett.ab();
  const spaeter = (ms, f) => { const u = setTimeout(() => { uhren.delete(u); if (!aus) f(); }, still ? 0 : ms); uhren.add(u); return u; };
  const tief = (e, y) => { const q = String(Math.round(y) + 100); if (e.__z !== q) e.style.zIndex = e.__z = q; };
  welt.querySelectorAll('.ld-ort, .ld-ding, .ld-bewohner, .ld-baum').forEach(e => { const y = parseFloat(e.style.top); tief(e, e.matches('.ld-ort') ? y - 24 : e.matches('.ld-baum') ? y : e.matches('.ld-bewohner') ? y + KLEIN : y + 22); });

  const kasten = el('div', 'ld-figurkasten'); figur.replaceChildren(kasten);
  const ich = spielfigur(o.wer, kasten, { gangart: T, traegt: o.traegt, ruhig: still }), F = ich.F, MASS = ich.px; if (ich.mass.bild && ich.mass.bild[0] === ich.mass.bild[1]) kasten.classList.add('ld-quadrat');
  let P = [...o.start], reise = null, folge = false, cam = null, gefuehrt = -1e9, da = true, hand = null, froh = 0, aus = false, pause = false, spur = [[...P, 0]];
  const stelle = () => { figur.style.transform = `translate(${P[0].toFixed(2)}px, ${(P[1] - FUSS).toFixed(2)}px)`; tief(figur, P[1]); }; stelle();
  const merke = () => { const l = spur[spur.length - 1], d = Math.hypot(P[0] - l[0], P[1] - l[1]); if (d > 3) { spur.push([...P, l[2] + d]); if (spur.length > 90) spur.shift(); } };
  const freue = () => { if (!reise && !still) { F.freue(); froh = 1; wecke(); } };
  const gehe = (ziel, wer = null, an = null) => { const B = N.weg(P, ziel);
    if (still || B.lang < 10) { P = [...B.an(B.lang)]; stelle(); merke(); reise = null; K.zeigeHeim(); if (an) an(); return B; }
    reise = { B, s: 0, wer, an, gebremst: false, unterwegs: false }; o.bricht(); folge = true; cam = null; wecke(); return B; };
  const schritt = (dt) => {
    if (!reise) { if (froh || da) F.weiter(dt); if (F.steht) froh = 0; return; }
    const r = reise, B = r.B; if (r.s >= B.lang - .5 && F.steht) { reise = null; if (r.an) r.an(); return; }
    const vorn = B.an(Math.min(B.lang, r.s + 34)), dx = vorn[0] - P[0], dy = vorn[1] - P[1], hoch = Math.abs(dy) / (Math.hypot(dx, dy) || 1), eile = Math.max(1, Math.min(K.ganz() ? 1.9 : 1.5, B.lang / 300)) * (1 + .3 * hoch);
    if (!r.unterwegs) { r.unterwegs = true; F.gehe([dx, dy]); } else if (!r.gebremst) F.richtung(dx, dy);
    const x0 = F.x; F.weiter(dt * eile); const w = (F.x - x0) * MASS * K.gross;
    if (!r.gebremst && w > 0 && B.lang - r.s < F.auslauf * MASS * K.gross) { r.gebremst = true; F.halte(); }
    r.s = Math.min(B.lang, r.s + w); if (r.gebremst && w === 0) r.s += (B.lang - r.s) * Math.min(1, dt / 90);
    P = [...B.an(r.s)]; stelle(); merke(); };

  const G = new Map(), dinge = [...welt.querySelectorAll('.ld-ding')].map(d => [parseFloat(d.style.left), parseFloat(d.style.top) + 22]); let mit = null, regung = null;
  welt.querySelectorAll('.ld-bewohner').forEach((e, nr) => { const steht = [parseFloat(e.style.left), parseFloat(e.style.top) + KLEIN], g = { e, innen: e.firstChild, steht, heim: steht, reise: null, wer: e.dataset.bewohner, wach: 0, fort: e.classList.contains('ld-drinnen') }; g.P = [...g.heim]; g.F = laeufer(g.wer, g.innen, { gangart: T, ruhig: still, saat: nr + 3 }); if (!g.F) { e.remove(); return; } if (g.F.kind) e.classList.add('ld-gross'); G.set(e, g); });
  const setze = (g) => { const x = g.P[0] - g.steht[0], y = g.P[1] - g.steht[1]; g.e.style.transform = Math.hypot(x, y) < .3 ? '' : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`; tief(g.e, g.P[1]); };
  const laufe = (g, ziel, v, dt) => { const Q = g.F, dx = ziel[0] - g.P[0], dy = ziel[1] - g.P[1], weit = Math.hypot(dx, dy); g.wach = 1;
    if (!g.geht && weit > 18) { g.geht = true; Q.gehe(dx, dy); } else if (g.geht && weit < 7) { g.geht = false; Q.halte(); } else if (g.geht) Q.lenke(dx, dy);
    v *= K.gross; let w = K.gross * Q.weiter(dt * (g.geht ? Math.max(.6, Math.min(2.1, v / K.gross / Q.tempo)) : 1)); if (Q.frei && g.geht) w = v * dt / 1000; if (!g.geht && weit > .3) w = Math.max(w, weit * Math.min(1, dt / 160));
    if (weit > .01 && w > 0) { w = Math.min(w, weit); g.P = [g.P[0] + dx / weit * w, g.P[1] + dy / weit * w]; setze(g); } if (!g.geht && Q.steht && weit < .5) { g.wach = 0; return true; } return false; };
  const daneben = (g) => { const luft = (q) => Math.min(400, ...[...G.values()].filter(k => k !== g && !k.fort).map(k => Math.hypot(k.P[0] - q[0], k.P[1] - q[1]))) - Math.hypot(q[0] - g.P[0], q[1] - g.P[1]) * .4 + (N.betretbar(...q) ? 0 : -900) - (dinge.some(([x, y]) => Math.abs(x - q[0]) < 46 && Math.abs(y - q[1]) < 40) && !K.ganz() ? 300 : 0); return [[-NEBEN, 8], [NEBEN, 8], [-40, 46], [40, 46], [-104, 4], [104, 4]].map(([a, b]) => [P[0] + a * K.gross, P[1] + b * K.gross]).sort((a, b) => luft(b) - luft(a))[0]; };
  const hinterher = (g, dt) => { const Q = spur, L = Q[Q.length - 1][2] - NEBEN * K.gross; let q = Q[0]; for (const p of Q) if (p[2] <= L) q = p; if (!reise) q = g.neben ||= daneben(g); else g.neben = null; if (still) { g.P = [...q]; setze(g); g.wach = 0; return; } if (reise && L < Q[0][2] && !g.geht) return laufe(g, g.P, 0, dt); laufe(g, q, Math.max(60, Math.min(230, Math.hypot(q[0] - g.P[0], q[1] - g.P[1]) * 2.6 / K.gross)), dt); };
  const heimwaerts = (g, dt) => { const r = g.reise, B = r.B; while (r.s < B.lang && Math.hypot(B.an(r.s)[0] - g.P[0], B.an(r.s)[1] - g.P[1]) < 24) r.s += 6; if (laufe(g, B.an(r.s), 95, dt) && r.s >= B.lang) { g.reise = null; g.P = [...g.heim]; setze(g); } };
  const schickHeim = (g) => { g.zu = null; if (mit === g) mit = null; if (still) { g.P = [...g.heim]; setze(g); return; } const B = N.weg(g.P, g.heim); g.reise = { B: bahn([...B.P, [...g.heim]]), s: 0 }; wecke(); };

  const hoechstens = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), warte(still ? 0 : ms)]);
  const eigen = { name: ich.name, F, ich: true, frei: () => !reise }, sicht = (g) => g.sicht ||= { name: g.F.name, F: g.F, g, frei: () => !g.reise && !g.fort && !g.gefasst && !g.geht }, regt = (g) => { g.wach = 1; wecke(); return g.F; };
  const ebene = s('svg', { class: 'ld-ebene', viewBox: '0 0 480 400', 'aria-hidden': 'true' }); welt.append(ebene); let paar = null;
  const schlussPaar = () => { if (!paar) return; for (const q of paar) if (q.g) q.g.spielt = false; paar = null; duett.ab(); };
  const spieleZuZweit = (a, b) => { if (still || !a.frei() || !b.frei()) return Promise.resolve(); schlussPaar(); const [x, y] = [a, b].map(q => q.g ? q.g.P : P).reduce((u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]); ebene.style.left = x + 'px'; ebene.style.top = y - 60 * K.gross + 'px'; const ich = paar = [a, b]; for (const q of ich) if (q.g) { q.g.spielt = true; q.g.wach = 1; } else froh = 1; wecke(); return hoechstens(duett.spiele(a, b, ebene), 6500).then(() => { if (paar === ich) schlussPaar(); }); };
  const zueinander = async (g, k) => { if (still) return; const [x, y] = k.P, ab = (31 + (g.F.kind ? 12 : 0) + (k.F.kind ? 12 : 0) + 4) * K.gross, luft = (q) => Math.min(120 * K.gross, Math.hypot(q[0] - P[0], (q[1] - P[1]) * 1.4), ...[...G.values()].filter(v => v !== g && v !== k && !v.fort).map(v => Math.hypot(v.P[0] - q[0], v.P[1] - q[1]))) - (N.betretbar(...q) ? 0 : 200) - Math.hypot(q[0] - g.P[0], q[1] - g.P[1]) * .1;
    g.zu = [[x - 2 * ab, y], [x + 2 * ab, y]].sort((a, b) => luft(b) - luft(a))[0]; g.wach = 1; k.wach = 1; wecke(); const t0 = performance.now(); while (!aus && g.zu && performance.now() - t0 < 3500) await warte(40); g.zu = null; if (aus || g.gefasst || k.gefasst || g.fort || k.fort || k.reise) return; await spieleZuZweit(sicht(g), sicht(k)); };
  const macke = (g) => { const q = wahl.naechste(g.F.name, g.F.mass); return q ? hoechstens(regt(g).spiele(q), (q.ms || 2500) + 400) : Promise.resolve(); };
  const hinten = ([a, b]) => PLATZ.some(([u, v]) => Math.abs(a - u) < 100 && b < v - 24 && b > v - 190) ? 1e4 : 0;
  const neben = (x, y, ab = NEBEN) => { const Q = [[-ab, 2], [ab, 2], [6 - ab, 32], [ab - 6, 32], ...(K.ganz() ? [[-ab, 50], [ab, 50], [-ab, -26], [ab, -26], [-ab * 1.4, 24], [ab * 1.4, 24]] : [[0, 46]])].map(([a, b]) => [x + a * K.gross, y + b * K.gross]).filter(([a, b]) => N.betretbar(a, b)), w = (q) => Math.hypot(q[0] - P[0], q[1] - P[1]) + hinten(q); return Q.sort((a, b) => w(a) - w(b))[0] || [x, y + 40]; };
  const begegne = (e) => { const g = G.get(e); if (!g) return;
    if (mit === g) { melde('geht heim · ' + g.wer); schickHeim(g); return; }
    g.reise = null; g.e.getAnimations().forEach(a => a.cancel()); if (g.geht) { g.geht = false; g.F.halte(); }
    gehe(neben(...g.P), g, async () => { melde('Begegnung · ' + g.wer); if (rufe.bewohner) rufe.bewohner(g.wer); const freund = mit; freue(); await hoechstens(regt(g).gruesse(), 2200); if (aus || g.reise || g.fort || g.gefasst) return;
      if (freund && mit === freund) { melde(`zusammen · ${freund.wer} + ${g.wer}`); await zueinander(freund, g); } else if (skripte(ich.name, g.F.name).schl[0] === 'p' && (g.mal = (g.mal || 0) + 1) % 2 && !reise) { melde('Geschichte · ' + g.wer); await spieleZuZweit(eigen, sicht(g)); } else { melde('Macke · ' + g.wer); await macke(g); }
      if (!aus && !freund && !mit && !g.reise && !g.fort && !g.gefasst) { mit = g; spur = [[...g.P, -NEBEN * K.gross], [...P, 0]]; melde('kommt mit · ' + g.wer); wecke(); } }); };

  const platzAm = (i) => { const [x, y] = PLATZ[i], frei = (q) => ![...G.values()].some(g => !g.fort && g !== mit && Math.abs(g.P[0] - q[0]) < 58 * K.gross && Math.abs(g.P[1] - q[1]) < 52) && N.betretbar(...q), Q = (stand[i] === 'meister' ? [[142, 8], [-142, 8], [142, 40], [-142, 40]] : [[92, 36], [-92, 36]]).map(([a, b]) => [x + a, y + b]); return Q.filter(frei).sort((a, b) => Math.hypot(a[0] - P[0], a[1] - P[1]) - Math.hypot(b[0] - P[0], b[1] - P[1]))[0] || Q[0]; };
  const eilig = (wer) => { if (!reise || reise.wer !== wer) return false; const r = reise; P = [...r.B.an(r.B.lang)]; spur = [[...P, 0]]; F.halte(); stelle(); reise = null; if (mit) { mit.P = [P[0] - 50 * K.gross, P[1] + 4]; setze(mit); } if (r.an) r.an(true); return true; };
  const auf = (i, sofort, fn) => { const ms = K.heran(i, sofort); if (ms) spaeter(ms, () => { if (!reise) fn(); }); else fn(); };
  const wogt = (e) => { e.classList.remove('ld-wogt'); void e.offsetWidth; e.classList.add('ld-wogt'); };
  const besuche = (i) => { const e = orte[i], id = K.ids[i]; if (eilig(e)) return;
    if (zu(stand[i])) { melde('Nebel · ' + id); wogt(e); gehe(platzAm(i), e, () => { if (stand[i] === 'rand') wogt(e); }); return; }
    gehe(platzAm(i), e, (sofort) => { if (!sofort) freue(); spieleOrt(e, WEG.teile.find(t => t.id === id).ort, 'gross', { ruhig: still }); if (!still) e.querySelector('.ld-steh').animate([{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: .25 }, { transform: 'scale(.97,1.06)', offset: .6 }, { transform: 'none' }], { duration: 620, easing: KURVE }); spaeter(sofort ? 0 : 750, () => auf(i, sofort, () => { melde('Ort · ' + id); if (rufe.ort) rufe.ort(id); })); }); };
  const zumDing = (d, fn) => { if (eilig(d)) return; const x = parseFloat(d.style.left), y = parseFloat(d.style.top), haus = d.classList.contains('ld-haus-ding'); gehe(haus ? [x + 4, y + 74] : neben(x, y + 24, 58), d, (sofort) => { if (!sofort) freue(); spaeter(sofort ? 0 : 450, () => { if (haus && mit) ziehtEin(mit); auf(K.ids.indexOf(d.dataset.am), sofort, fn); }); }); };
  const ziehtEin = (g) => { const nimmt = !rufe.einziehen || rufe.einziehen(g.wer) !== false; if (mit === g) mit = null; g.reise = null; if (!nimmt) { schickHeim(g); return false; } melde('zieht ein · ' + g.wer); g.fort = true; g.e.classList.add('ld-drinnen'); const h = welt.querySelector('.ld-haus-ding .ld-schnitt'); if (h && !still) h.animate([{ transform: 'none' }, { transform: 'scale(1.06, .94)', offset: .3 }, { transform: 'scale(.97, 1.05)', offset: .65 }, { transform: 'none' }], { duration: 560, easing: KURVE }); return true; };

  const nimmt = (ev) => { hand = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, zieht: false, t: 0, ziel: null }; };
  figur.addEventListener('pointerdown', (ev) => { if (!ev.isPrimary || K.ganz()) return; nimmt(ev); try { figur.setPointerCapture(ev.pointerId); } catch {} });
  const zug = (ev) => { if (!hand) return; hand.x = ev.clientX; hand.y = ev.clientY; if (!hand.zieht && Math.hypot(ev.clientX - hand.x0, ev.clientY - hand.y0) > 9) { hand.zieht = true; figur.classList.add('ld-gefuehrt'); melde('an der Hand'); wecke(); } }; figur.addEventListener('pointermove', zug);
  const laesst = () => { const zog = !!(hand && hand.zieht); if (zog) o.stumm(); figur.classList.remove('ld-gefuehrt'); hand = null; return zog; };
  figur.addEventListener('pointerup', laesst); figur.addEventListener('pointercancel', laesst); figur.addEventListener('touchmove', (ev) => { if (hand && ev.cancelable) ev.preventDefault(); }, { passive: false });
  const fuehre = (t) => { if (!hand || !hand.zieht || t - hand.t < 150) return; hand.t = t; const q = K.punkt(hand.x, hand.y); q[1] += 30 * K.gross; if (hand.ziel && Math.hypot(q[0] - hand.ziel[0], q[1] - hand.ziel[1]) < 14 || Math.hypot(q[0] - P[0], q[1] - P[1]) < 26) return; hand.ziel = q; if (still) { gehe(q); return; } const B = N.weg(P, q); if (B.lang < 14) return; if (reise) { reise = { B, s: 0, wer: null, an: null, gebremst: false, unterwegs: !reise.gebremst }; folge = true; } else gehe(q); };

  const kamera = (dt) => { if (!folge) return; if (K.ganz()) { if (K.folgeGanz(P, dt) && !reise) folge = false; return; } if (!cam || Math.abs(cam[0] - roll.scrollLeft) > 2 || Math.abs(cam[1] - roll.scrollTop) > 2) cam = [roll.scrollLeft, roll.scrollTop];
    const rx = K.breit * .28, ro = K.hoch * .34, ru = K.hoch * .24, x = P[0] * S, y = P[1] * S, k = 1 - Math.exp(-dt / 260), zx = Math.max(0, Math.min(K.w * S - K.breit, Math.max(x - K.breit + rx, Math.min(x - rx, cam[0])))), zy = Math.max(0, Math.min(K.h * S - K.hoch, Math.max(y - K.hoch + ru, Math.min(y - ro, cam[1]))));
    cam = [cam[0] + (zx - cam[0]) * k, cam[1] + (zy - cam[1]) * k]; if (Math.hypot(zx - cam[0], zy - cam[1]) > .5) gefuehrt = performance.now(); if (Math.abs(roll.scrollLeft - cam[0]) >= .5) roll.scrollLeft = cam[0]; if (Math.abs(roll.scrollTop - cam[1]) >= .5) roll.scrollTop = cam[1]; if (!reise && Math.hypot(zx - cam[0], zy - cam[1]) < 1) folge = false; };

  let an = false, vor = 0, gesehen = 0;
  const takt = (t) => { if (aus || pause) { an = false; return; } const ruht = !reise && !froh && !hand && !folge, andere = !!mit || [...G.values()].some(g => g.reise || g.wach); if (ruht && !andere && !da) { an = false; return; } requestAnimationFrame(takt);
    if (ruht && !andere && t - vor < 30) return; const dt = Math.min(60, t - vor); vor = t; fuehre(t); if (paar && !paar.every(q => q.frei())) schlussPaar(); if (paar) duett.weiter(dt); if (!still) schritt(dt); kamera(dt);
    if (regung && (regung === mit || regung.reise || regung.wach)) regung = null;
    for (const g of G.values()) { const lauf = g === mit || !!g.reise; if (g.lauf !== lauf) { g.lauf = lauf; g.e.classList.toggle('ld-unterwegs', lauf); }
      if (g.spielt) g.F.weiter(dt); else if (g.reise) heimwaerts(g, dt); else if (g.zu) { if (laufe(g, g.zu, 130, dt)) g.zu = null; } else if (g === mit) hinterher(g, dt); else if (g.wach) { g.F.weiter(dt); if (g.F.steht) g.wach = 0; } else if (g.F.regt() || !regung && !g.fort && g.e.classList.contains('ld-sichtbar')) { g.F.weiter(dt); regung = g.F.regt() ? g : regung === g ? null : regung; } }
    if (reise && t - gesehen > 300) { gesehen = t; K.zeigeHeim(); } };
  const wecke = () => { if (an || aus || pause) return; an = true; vor = performance.now(); requestAnimationFrame(takt); };
  const punkt = el('div', 'ld-ziel-punkt'); welt.append(punkt);
  const alleG = () => [...G.values()], vom = (wer) => alleG().find(g => g.wer === wer);
  return { netz: N, G, F, daneben: (g) => neben(...g.P), gehe, begegne, besuche, zumDing, freue, platzAm, get P() { return P; }, get geht() { return !!reise; }, get mit() { return mit; }, get fuehrt() { return performance.now() - gefuehrt < 160; }, lass() { folge = false; }, wach(x) { da = x; if (x && !still) wecke(); }, pause(x) { pause = x; if (!x) wecke(); },
    tippLand(x, y) { const B = gehe(K.punkt(x, y)), [a, b] = B.an(B.lang); melde('geht'); punkt.style.left = a + 'px'; punkt.style.top = b + 'px'; if (!still) punkt.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .15 }, { opacity: .8, transform: 'scale(.9)', offset: .5 }, { opacity: 0, transform: 'scale(.7)' }], { duration: 1500, easing: 'ease-out' }); },
    stehtAn(i) { P = [...platzAm(i)]; spur = [[...P, 0]]; stelle(); },
    hand: { an: nimmt, zug, los: laesst },
    groesse(weit) { for (const g of G.values()) { const alt = g.heim, da = !g.reise && !g.gefasst && !g.geht && g !== mit && !g.zu && Math.hypot(g.P[0] - alt[0], g.P[1] - alt[1]) < 1, i = K.ids.indexOf(g.e.dataset.ort), x = g.steht[0] - PLATZ[i][0]; g.heim = weit > 1 && Math.abs(x) < 100 ? [PLATZ[i][0] + x * weit, g.steht[1]] : g.steht; g.neben = null;
      if (da && g.heim !== alt) { const vor = g.e.style.transform || 'none'; g.P = [...g.heim]; setze(g); if (!still && !g.fort) g.e.animate([{ transform: vor }, { transform: g.e.style.transform || 'none' }], { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)' }); } else if (g.reise) schickHeim(g); } if (mit) wecke(); },
    gefasst(e) { const g = G.get(e); if (!g) return; g.zu = null; if (mit === g) mit = null; g.reise = null; g.gefasst = true; if (g.geht) { g.geht = false; g.F.halte(); } g.wach = 1; wecke(); },
    abgelegt(e, x, y) { const g = G.get(e); if (!g) return; g.gefasst = false; g.P = [g.steht[0] + x, g.steht[1] + y]; tief(e, g.P[1]); const n = alleG().filter(q => q !== g && !q.fort).map(q => [Math.hypot(q.P[0] - g.P[0], q.P[1] - g.P[1]), q]).sort((a, b) => a[0] - b[0])[0]; const ms = 900; if (n && n[0] < 92 * K.gross) { melde(`zusammen · ${g.wer} + ${n[1].wer}`); zueinander(g, n[1]).then(() => spaeter(300, () => { if (mit !== g && !g.reise && !g.fort && !g.gefasst) schickHeim(g); })); return; } spaeter(ms, () => { if (mit !== g && !g.reise && !g.fort && !g.gefasst) schickHeim(g); }); },
    drinnen(wer, ja) { const g = vom(wer); if (!g || g.fort === ja) return; if (mit === g) mit = null; g.fort = ja; g.reise = null; g.P = [...g.heim]; setze(g); g.e.classList.toggle('ld-drinnen', ja); },
    insHaus(e, x, y) { const g = G.get(e); if (!g) return; g.gefasst = false; g.P = [g.steht[0] + x, g.steht[1] + y]; if (ziehtEin(g)) spaeter(450, () => { if (g.fort) { g.P = [...g.heim]; setze(g); } }); },
    kommtVon(wer, von, verzug = 0) { const g = vom(wer); if (!g) return; g.fort = false; g.e.classList.remove('ld-drinnen'); if (still) return; g.P = [...von]; setze(g); g.e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: verzug, fill: 'backwards' }); spaeter(verzug + 300, () => { if (!g.reise && mit !== g) schickHeim(g); }); },
    gabe(name, von) { const b = MITBRINGSEL[name === 'schuhe' ? 'schuhe-vorn-nah' : name]; if (!b || still) return; const e = s('svg', { class: 'ld-gabe', viewBox: '-75 -75 150 150', 'aria-hidden': 'true' }); e.innerHTML = b.svg; e.style.left = von[0] + 'px'; e.style.top = von[1] + 'px'; welt.append(e); const dx = (P[0] - von[0]) / K.gross, dy = (P[1] - von[1]) / K.gross - 78; e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'translateY(-26px) scale(1.25)', opacity: 1, offset: .25 }, { transform: `translate(${(dx * .55).toFixed(1)}px, ${(Math.min(0, dy) - 60).toFixed(1)}px) scale(1.15) rotate(-12deg)`, opacity: 1, offset: .65 }, { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.55)`, opacity: 0 }], { duration: 1500, easing: 'ease-in-out', fill: 'both' }); spaeter(1500, () => { e.remove(); freue(); }); },
    schluss() { aus = true; schlussPaar(); for (const u of uhren) clearTimeout(u); } };
}
