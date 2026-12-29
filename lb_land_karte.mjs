import { s, el, z, zufall, wegMalen, wegStuecke, gegenden, zu } from './lb_land_basis.mjs';
import * as P from './lb_land_papier.mjs';
export const W = 2320, H = 1540;
export const PLATZ = [[320, 1210], [555, 1130], [795, 1215], [1030, 1130], [1265, 1220], [1505, 1145], [1745, 1225], [1925, 1098], [1988, 808], [1740, 735], [1500, 820], [1260, 735], [1020, 820], [780, 735], [540, 815], [320, 660], [470, 415], [720, 350], [965, 285]];
const N = PLATZ.length, SEE = [1580, 1020], MUEHLE = [1356, 1086], HAUS = [-30, -250];
export const SCHREIBHAUS = [1365, 653], SCHREIB_AM = 10;
const KUESTE = [[95, 1200], [95, 1020], [185, 900], [205, 830], [130, 710], [150, 490], [280, 260], [530, 150], [770, 105], [980, 50], [1150, 120], [1185, 290], [1110, 430], [1220, 520], [1460, 530], [1720, 490], [1980, 550], [2170, 710], [2185, 950], [2145, 1160], [1985, 1350], [1740, 1420], [1470, 1365], [1220, 1420], [980, 1365], [720, 1415], [440, 1410], [205, 1360]];
const FLUSS = 'M1584 1032C1634 1080 1612 1170 1634 1240S1612 1340 1624 1440', FLUSS_PUNKTE = [[1590, 1050], [1603, 1075], [1610, 1100], [1613, 1130], [1616, 1160], [1620, 1190], [1627, 1220], [1634, 1245], [1636, 1275], [1633, 1305], [1628, 1335], [1624, 1365], [1623, 1395], [1623, 1425]];
const naechster = (x, y) => { let d = 1e9, n = 0; for (let i = 0; i < N; i++) { const q = Math.hypot(PLATZ[i][0] - x, PLATZ[i][1] - 40 - y); if (q < d) { d = q; n = i; } } return n; };
export const imLand = (x, y, luft = 0) => { let an = false; for (let i = 0, j = KUESTE.length - 1; i < KUESTE.length; j = i++) { const [a, b] = KUESTE[i], [c, d] = KUESTE[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) an = !an; if (luft && Math.hypot(a - x, b - y) < luft) return true; } return an; };
let fest = null;
const festes = () => { if (fest) return fest;
  const pfad = wegStuecke(PLATZ).flatMap(d => { const m = s('path', { d }), L = m.getTotalLength(); return Array.from({ length: Math.ceil(L / 26) }, (_, i) => { const q = m.getPointAtLength(i * 26); return [q.x, q.y]; }); }), frei = [];
  [[0, 2], [3, 7], [8, 11], [12, 14], [15, 18]].forEach(([von, bis], k) => { let n = 0; for (let v = 0; v < 260 && n < (bis - von + 1) * 1.3; v++) { const o = PLATZ[von + v % (bis - von + 1)], x = o[0] + (zufall(v * 3 + k) - .5) * 420, y = o[1] + (zufall(v * 7 + k * 5) - .5) * 420; if (PLATZ.some(([a, b]) => Math.abs(a - x) < 142 && y > b - 200 && y < b + 275) || Math.hypot(x - 1398, y - 980) < 130 || Math.hypot(x - 1105, y - 290) < 130 || frei.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) < 74) || pfad.some(([a, b]) => Math.abs(a - x) < 44 && y > b - 14 && y < b + 118) || ![[-50, 0], [50, 0], [0, 24], [0, -40]].every(([a, b]) => imLand(x + a, y + b))) continue; frei.push([x, y, v]); n++; } });
  for (const i of [1, 3, 9, 11, 13, 16]) { const a = PLATZ[i], b = PLATZ[i + 1]; frei.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 44, i]); }
  return fest = { pfad, baeume: frei.sort((a, b) => a[1] - b[1]) }; };

export const REIHE = 44, knopfWeite = (S) => Math.max(48, Math.ceil(46 / S)), knopfStelle = (k, n, weit) => [(k - (n - 1) / 2) * weit, REIHE + weit / 2];
const WOHNT = { 4: [[-46, 142], [22, 142]], 6: [[-46, 142], [18, 142]], 8: [[46, 142], [110, 142]], 9: [[34, 142], [98, 142]], 10: [[-74, 10], [82, -26]], 11: [[16, 142], [88, 146]], 12: [[-82, 142], [102, 142]], 13: [[14, 142], [78, 142]], 14: [[-50, 142], [82, 142]], 18: [[-78, 142], [82, 142]] },
  DRITTER = { 15: [-98, -138], 16: [134, 106], 17: [102, -58] }, BUCH = { 3: [[102, 134], [-122, 50]], 5: [[74, 198], [-102, 18]], 9: [[122, 66], [-82, 18]], 10: [[130, 46], [-22, 134]], 11: [[130, 34], [-122, 58]], 13: [[122, 62], [-122, 54]], 16: [[118, 166], [-122, 42]], 17: [[118, 134], [-122, 86]] };
export const stelle = (i) => ({ kiesel: [80, 22], kieselHier: i === 10 ? [122, 88] : [66, 82], buch: BUCH[i] || [[122, 88], [-82, 18]], feuer: i === 10 ? [58, 96] : [-56, 92],
  feuerGold: i === 18 ? [-98, -98] : [-106, -18], haus: HAUS, wohnt: [...(WOHNT[i] || [[-46, 142], [46, 142]]), DRITTER[i] || [124, -62]] });
export const masstab = (breit, hoch) => breit < hoch * .95 ? (breit > 600 ? 1 : .8) : hoch < 460 ? .74 : Math.max(.95, Math.min(1.25, hoch / 738));
export const blick = (i) => { const a = PLATZ[i], b = PLATZ[Math.min(N - 1, i + 1)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 40]; };

const wolkendecke = (stand) => { const d = el('div', 'ld-nebelwand'), zelle = 190, frei = 235; let i = 0;
  for (let y = 60, r = 0; y < H + 60; y += zelle * .62, r++) for (let x = r % 2 ? 40 : zelle * .55; x < W; x += zelle) { i++; const dx = x + (zufall(i * 3) - .5) * 60, dy = y + (zufall(i * 7) - .5) * 40, q = PLATZ.map(([a, b]) => Math.hypot(a - dx, (b - 46 - dy) * 1.15)), n = q.indexOf(Math.min(...q)); if (!zu(stand[n]) || stand[n] === 'rand' && q[n] < 215 || q.some((v, j) => v < frei && !zu(stand[j])) || !imLand(dx, dy, 110)) continue;
    const w = P.wolke(235 * (.8 + zufall(i) * .4), i, i % 2 ? '#fffdf6' : '#fbf6ea', 1.3), h = el('div', 'ld-klein'); h.dataset.wo = i; if (q.some((v, j) => v < frei * 2 && !zu(stand[j]))) P.regt(w.firstElementChild, [{ transform: 'translateX(-9px)' }, { transform: 'translateX(12px)' }], 9000 + i % 5 * 1400, { phase: zufall(i) }); h.append(w); P.stelle(h, dx, dy + 40); d.append(h); }
  return d; };
export function unterlage(blatt, stand) {
  const saum = 150, breit = 700, k = breit / (W + 2 * saum), c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return null; c.className = 'ld-unterlage'; c.width = breit; c.height = Math.round((H + 2 * saum) * k);
  g.fillStyle = '#5f97b2'; g.fillRect(0, 0, c.width, c.height); for (const f of blatt.querySelectorAll('canvas')) g.drawImage(f, parseFloat(f.style.left) * k, parseFloat(f.style.top) * k, parseFloat(f.style.width) * k, parseFloat(f.style.height) * k);
  g.fillStyle = '#f1efe8'; stand.forEach((s, i) => { if (s !== 'nebel') return; g.beginPath(); g.arc((PLATZ[i][0] + saum) * k, (PLATZ[i][1] - 20 + saum) * k, 190 * k, 0, 7); g.fill(); });
  Object.assign(c.style, { left: -saum / W * 100 + '%', top: -saum / H * 100 + '%', width: (W + 2 * saum) / W * 100 + '%', height: (H + 2 * saum) / H * 100 + '%' }); return c;
}
const leuchten = (an) => { const [x, y] = PLATZ[N - 1], h = el('div', 'ld-strahl-halter'); P.stelle(h, x, y - 160); h.append(s('svg', { class: 'ld-strahl', viewBox: '0 0 520 140', 'aria-hidden': 'true' }, [s('defs', {}, [s('linearGradient', { id: 'ld-strahlfarbe' + (an ? 1 : 0) }, [s('stop', { offset: '0%', 'stop-color': '#ffe9a8', 'stop-opacity': 0 }), s('stop', { offset: '100%', 'stop-color': '#ffe39a', 'stop-opacity': an ? .85 : .55 })])]), s('path', { d: 'M520 66V74L0 140V0Z', fill: `url(#ld-strahlfarbe${an ? 1 : 0})` })])); return h; };

export function zeichne(ids, stand, schreibt = false) {
  const G = gegenden(ids), wo = (i) => G.findIndex(g => i >= g.von && i <= g.bis), offen = G.map(g => stand.slice(g.von, g.bis + 1).some(x => !zu(x))), F = (k, c) => offen[k] ? c : P.leer(c), { pfad, baeume } = festes();
  const kueste = P.umriss(KUESTE, 46), t = [s('defs', {}, [P.korn('ld-korn'), s('clipPath', { id: 'ld-land' }, [s('path', { d: kueste })])])];
  for (const [b, c] of [[250, '#79aec4'], [150, '#96c3d0'], [66, '#bcdcdc']]) t.push(s('path', { d: kueste, fill: 'none', stroke: P.DUNKEL, 'stroke-width': b, 'stroke-linejoin': 'round', opacity: .12, transform: 'translate(5 8)' }), s('path', { d: kueste, fill: c, stroke: P.hell(c, .4), 'stroke-width': b, 'stroke-linejoin': 'round' }), s('path', { d: kueste, fill: c, stroke: c, 'stroke-width': b - 5, 'stroke-linejoin': 'round' }));
  t.push(...P.blatt(kueste, '#f1dcab', { hoch: 1.6, kante: 4 }));
  const kreis = (x, y, rx, ry, k, n = 13) => P.umriss(Array.from({ length: n }, (_, j) => { const a = j / n * 6.2832, r = 1 + .075 * Math.sin(k * 1.7 + j * 2.3) + .04 * Math.cos(k + j * 4.1); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }), 32);
  const stufe = (g, rx, ry, dy, c, h) => { const D = PLATZ.slice(g.von, g.bis + 1).map(([x, y], j) => kreis(x, y + dy, rx, ry, g.von + j)); return [...D.map(d => s('path', { d, fill: P.DUNKEL, opacity: .16, transform: `translate(${3 * h} ${5 * h})` })), ...D.map(d => s('path', { d, fill: c, stroke: P.hell(c, .42), 'stroke-width': 5, 'stroke-linejoin': 'round' })), ...D.map(d => s('path', { d, fill: c }))]; };
  t.push(s('g', { 'clip-path': 'url(#ld-land)' }, [...G.flatMap((g, k) => stufe(g, 236, 226, -30, F(k, g.wiese[1]), 1.2)), ...G.flatMap((g, k) => stufe(g, 168, 128, -4, F(k, g.wiese[0]), 1))]));
  if (offen[1]) t.push(P.strich(FLUSS, P.DUNKEL, 30, { opacity: .12, transform: 'translate(2 4)' }), P.strich(FLUSS, P.hell('#79aec4', .5), 27), P.strich(FLUSS, '#79aec4', 22), ...P.blatt(kreis(...SEE, 62, 28, 4, 11), '#79aec4', { hoch: .4, kante: 3 }));
  t.push(s('path', { d: kueste, fill: 'url(#ld-korn)', opacity: .7 }));
  const saum = 150, grund = s('svg', { class: 'ld-grund', viewBox: `${-saum} ${-saum} ${W + 2 * saum} ${H + 2 * saum}`, width: W + 2 * saum, height: H + 2 * saum, 'aria-hidden': 'true' }, t), weg = s('svg', { class: 'ld-grund', viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }, wegMalen(PLATZ, stand)), leben = el('div', 'ld-grund');
  grund.style.left = grund.style.top = -saum + 'px'; const setz = (e, x, y, klappt) => { P.stelle(e, x, y); if (klappt) e.classList.add('ld-klappt'); leben.append(e); };
  for (const [x, y, b, k] of [[1330, 190, 200, 1], [1640, 120, 240, 2], [1900, 300, 210, 3], [1480, 370, 170, 4], [2060, 130, 180, 5]]) { const h = el('div', 'ld-klein'); h.append(P.wellen(b, 16, k % 2 ? '#96c3d0' : '#86b8c9', k, .8, 5200 + k * 500)); setz(h, x, y); }
  setz(P.segler(1.15), 1560, 236); setz(P.segler(.8, '#f3cf9a'), 1960, 226); if (offen[4]) for (const [x, y] of [[1190, 200], [1250, 150]]) setz(P.vogel(1, '#5a6478'), x, y);
  if (offen[1]) setz(P.muehle(.92), ...MUEHLE, true); setz(P.ballon(1.1), 1330, 400);
  for (let i = 0; i < 70; i++) { const x = zufall(i * 3) * W, y = 560 + zufall(i * 5) * 850, n = naechster(x, y); if (zu(stand[n]) || !imLand(x, y) || PLATZ.some(([a, b]) => Math.abs(a - x) < 122 && y > b - 170 && y < b + 150)) continue; const L = G[wo(n)]; setz(zufall(i) < .5 ? P.gras(x, .6, P.tief(L.wiese[1], .1), 5) : P.blume(L.blume[0], x, .62, L.blume[1]), x, y); }
  const boden = [grund, weg, leben, leuchten(stand[N - 1] === 'meister')]; if (stand.includes('nebel')) boden.push(wolkendecke(stand));
  return { boden, grund, weg, offen,
    wald: (i) => zu(stand[i]) ? [] : baeume.filter(([x, y]) => naechster(x, y) === i).map(([x, y, v]) => { const g = G[wo(i)], e = P.baum(g.art[v % 3], x, .74 + zufall(v) * .2, g.baum); e.classList.add('ld-klappt'); return [x, y, e]; }),
    wandern: { land: imLand, ort: naechster, zu: (i) => stand[i] === 'nebel', pfad: pfad.filter(([x, y]) => stand[naechster(x, y)] !== 'nebel'),
      sperren: [...PLATZ.flatMap(([x, y]) => [[x, y + 4, 60, 50], [x, y - 62, 74, 34]]), ...baeume.map(([x, y]) => [x, y, 24, 16]), [PLATZ[0][0] + HAUS[0], PLATZ[0][1] + HAUS[1] + 36, 66, 34], ...(schreibt ? [[SCHREIBHAUS[0], SCHREIBHAUS[1] + 26, 72, 38]] : []), ...(offen[1] ? [[MUEHLE[0], MUEHLE[1] - 24, 52, 46], [...SEE, 78, 42], ...FLUSS_PUNKTE.map(([x, y]) => [x, y, 28, 28]).filter(([x, y]) => !pfad.some(([a, b]) => Math.hypot(a - x, b - y) < 44))] : [])] } };
}
