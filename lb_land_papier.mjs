import WIND from './lb_land_wind.mjs';
import { s, el, z, zufall, ruhig } from './lb_land_basis.mjs';
const r1 = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s === '-0' ? '0' : s; };
const paar = (x, y) => r1(x) + ' ' + r1(y);

const jenseits = (a, b, c) => [3 * a[0] - 3 * b[0] + c[0], 3 * a[1] - 3 * b[1] + c[1]];
const stuetze = (pkt, zu) => { const n = pkt.length; return (i) => zu ? pkt[(i + n) % n] : i < 0 ? jenseits(pkt[0], pkt[1], pkt[Math.min(2, n - 1)]) : i >= n ? jenseits(pkt[n - 1], pkt[n - 2], pkt[Math.max(0, n - 3)]) : pkt[i]; };

function bahn(pkt, zu, [px, py]) {
  const n = pkt.length, P = stuetze(pkt, zu);
  let d = 'M' + paar(pkt[0][0] - px, pkt[0][1] - py);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
    if (b[2] && c[2]) { d += 'L' + paar(c[0] - px, c[1] - py); continue; }
    const L = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const griff = (v, w, um, vz) => {
      const l = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return [um[0] + vz * (w[0] - v[0]) / l * L / 3, um[1] + vz * (w[1] - v[1]) / l * L / 3];
    };
    const g1 = b[2] ? griff(b, c, b, 1) : griff(a, c, b, 1), g2 = c[2] ? griff(b, c, c, -1) : griff(b, e, c, -1);
    d += 'C' + paar(g1[0] - px, g1[1] - py) + ' ' + paar(g2[0] - px, g2[1] - py) + ' ' + paar(c[0] - px, c[1] - py);
  }
  return d + (zu ? 'Z' : '');
}

function reihe(pkt, zu) {
  const m = 6, Q = [], n = pkt.length, P = stuetze(pkt, zu);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
    const gerade = b[2] && c[2], T1 = b[2] ? [c[0] - b[0], c[1] - b[1]] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2], T2 = c[2] ? [c[0] - b[0], c[1] - b[1]] : [(e[0] - b[0]) / 2, (e[1] - b[1]) / 2];
    const k = gerade ? 3 : m; Q.push([b[0], b[1], b[2] ? 1 : 0]);
    for (let j = 1; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2];
      Q.push([0, 1].map((q) => h[0] * b[q] + h[1] * T1[q] + h[2] * c[q] + h[3] * T2[q]));
    }
  }
  Q.push(zu ? Q[0] : pkt[n - 1]);
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  return [Q, L];
}


function schere(pkt, weit = 22) {
  const [Q, L] = reihe(pkt, true), aus = [[...Q[0].slice(0, 2), 1]]; let l = 0;
  for (let i = 1; i < Q.length - 1; i++) if (Q[i][2] || L[i] - l >= weit) { if (Q[i][2] && L[i] - l < weit * .45 && aus.length > 1 && !aus[aus.length - 1].ecke) aus.pop(); const p = [Q[i][0], Q[i][1], 1]; p.ecke = Q[i][2]; aus.push(p); l = L[i]; }
  return aus;
}


export const LINIE = '#2c1810', DUNKEL = '#2a2520';
const hex = (f) => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
export const misch = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const hell = (f, t = .3) => misch(f, '#fff8e8', t), tief = (f, t = .22) => misch(f, '#3a2a30', t), leer = (f) => misch(misch(f, '#8d8478', .25), '#f4eddf', .8);
export const umriss = (pkt, weit = 20) => bahn(weit ? schere(pkt, weit) : pkt, true, [0, 0]);
export const blatt = (d, farbe, { hoch = 1, linie = 0, kante = 2.2 } = {}) => [
  ...(hoch ? [s('path', { d, fill: DUNKEL, opacity: .1, transform: `translate(${z(4 * hoch)} ${z(6.5 * hoch)})` }), s('path', { d, fill: DUNKEL, opacity: .15, transform: `translate(${z(1.8 * hoch)} ${z(2.8 * hoch)})` })] : []),
  s('path', { d, fill: farbe, stroke: linie ? LINIE : hell(farbe, .42), 'stroke-width': linie || kante, 'stroke-linejoin': 'round' })];
export const strich = (d, farbe, w = 2, extra = {}) => s('path', { d, fill: 'none', stroke: farbe, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra });
export const punkt = (cx, cy, r, fill, extra = {}) => s('circle', { cx, cy, r, fill, ...extra });
export const teil = (box, kinder, cls = '', gr = 1) => { const [x, y, b, h] = box, e = s('svg', { class: 'ld-teil ' + cls, viewBox: box.join(' '), width: z(b * gr), height: z(h * gr), 'aria-hidden': 'true' }, kinder); e.style.left = z(x * gr) + 'px'; e.style.top = z(y * gr) + 'px'; e.style.transformOrigin = `${z(-x * gr)}px ${z(-y * gr)}px`; return e; };
export const stelle = (e, x, y) => { e.style.left = z(x) + 'px'; e.style.top = z(y) + 'px'; return e; };

const BOEE = 240;
export const windig = (e, art, x, stark = 1, spalte = 0) => { if (ruhig()) return e; const w = WIND[art], bilder = []; for (let i = 0; i <= w.length; i += 3) bilder.push({ transform: `rotate(${z(w[i % w.length][spalte] * stark)}deg)` });
  const ms = w.length / 24 * 1000, a = e.animate(bilder, { duration: ms, iterations: Infinity, delay: (x / BOEE * 1000) % ms - ms }); a.pause(); e.__lebt = a; e.classList.add('ld-lebendig'); return e; };
export const regt = (e, bilder, ms, opt = {}) => { if (ruhig()) return e; const a = e.animate(bilder, { duration: ms, iterations: Infinity, easing: 'ease-in-out', direction: 'alternate', ...opt, delay: -(opt.phase || 0) * ms }); a.pause(); e.__lebt = a; e.classList.add('ld-lebendig'); return e; };

const zacken = (b, y0, y1, n) => { const p = [[0, y0, 1]]; for (let i = 0; i <= n; i++) { const x = b - 2 * b * i / n; p.push([x, y1 + (i % 2 ? -7 : 0), 1]); } return p; };
const krone = (cx, cy, rx, ry, k, n = 11) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, r = 1 + .13 * Math.sin(k * 2.3 + i * 2.6); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const blaetter = (cx, cy, rx, ry, k, farbe, n = 7) => Array.from({ length: n }, (_, i) => { const a = zufall(k * 7 + i) * 6.28, r = Math.sqrt(zufall(k * 3 + i * 5)) * .72, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r, w = zufall(i + k) * 180; return s('path', { d: 'M-6 0Q0 -5 6 0Q0 5 -6 0Z', fill: farbe, transform: `translate(${z(x)} ${z(y)}) rotate(${z(w)})` }); });
const BOX = [-75, -165, 150, 180];
export const baum = (art, x, gr, farben, { offen = true } = {}) => {
  const f = (c) => offen ? c : leer(c), L = offen ? 2.6 : 1.6, [a, b, c] = farben, e = el('div', 'ld-baum'), k = Math.round(x), holz = f('#8a5f3c');
  const lin = { linie: L, hoch: offen ? .9 : .5 }, fuss = s('ellipse', { cx: 5, cy: 1, rx: 30, ry: 6, fill: DUNKEL, opacity: .13 });
  if (art === 'tanne') { e.append(teil(BOX, [fuss, ...blatt(umriss([[-6, 0, 1], [-5, -26, 1], [5, -26, 1], [7, 0, 1]], 0), holz, lin), ...blatt(umriss(zacken(44, -88, -18, 8), 0), f(c), lin), ...blatt(umriss(zacken(37, -110, -48, 7), 0), f(b), lin)], '', gr), windig(teil([-60, -160, 120, 100], [...blatt(umriss(zacken(29, -132, -78, 6), 0), f(a), lin), ...blatt(umriss(zacken(19, -152, -104, 5), 0), f(hell(a, .15)), lin)], '', gr), 'zweig', x, 1.1)); e.lastChild.style.transformOrigin = `${60 * gr}px ${85 * gr}px`; }
  else if (art === 'pappel') { e.append(teil(BOX, [fuss, ...blatt(umriss([[-5, 0, 1], [-4, -34, 1], [4, -34, 1], [6, 0, 1]], 0), holz, lin)], '', gr), windig(teil(BOX, [...blatt(umriss([[0, -158], [17, -120], [21, -76], [13, -34], [-10, -32], [-21, -74], [-15, -122]], 15), f(b), lin), ...blatt(umriss([[2, -146], [12, -108], [12, -70], [2, -48], [-6, -86], [-6, -122]], 15), f(a), { linie: 0, hoch: .5 }), ...(offen ? blaetter(0, -90, 16, 50, k, hell(a, .3), 6) : [])], '', gr), 'zweig', x, .8)); }
  else if (art === 'kiefer') { e.append(teil(BOX, [fuss, ...blatt(umriss([[-7, 0, 1], [2, -34], [-3, -64], [4, -98, 1], [11, -97, 1], [6, -64], [12, -34], [6, 0, 1]], 14), holz, lin)], '', gr), windig(teil(BOX, [...blatt(umriss([[-52, -84], [-30, -104], [6, -112], [44, -100], [58, -82], [20, -76], [-20, -74]], 15), f(c), lin), ...blatt(umriss([[-30, -112], [-10, -130], [22, -134], [46, -116], [16, -104], [-14, -102]], 15), f(b), lin)], '', gr), 'zweig', x, .7)); }
  else { const birke = art === 'birke', st = birke ? f('#f3ece0') : holz;
    e.append(teil(BOX, [fuss, ...blatt(umriss([[-8, 0, 1], [-5, -30], [-16, -58, 1], [-10, -61, 1], [0, -44], [12, -66, 1], [18, -62, 1], [7, -30], [9, 0, 1]], 0), st, lin), ...(birke ? [strich('M-4 -10h5M0 -20h5M-3 -31h4', f('#4a3d38'), 2.4)] : [])], '', gr),
      windig(teil(BOX, [...blatt(umriss(krone(-22, -78, 33, 28, k), 17), f(c), lin), ...blatt(umriss(krone(24, -84, 34, 30, k + 1), 17), f(b), lin)], '', gr), 'zweig', x, .55),
      windig(teil(BOX, [...blatt(umriss(krone(0, -112, 38, 33, k + 2), 17), f(a), lin), ...(offen ? blaetter(0, -112, 34, 28, k, hell(a, .32)) : []), ...(art === 'obst' && offen ? [[-20, -104], [12, -122], [22, -100], [-6, -92]].map(([u, v]) => punkt(u, v, 6.5, '#e79a3c', { stroke: LINIE, 'stroke-width': 2 })) : [])], '', gr), 'zweig', x + 14, .85)); }
  return e;
};
export const gras = (x, gr, farbe, n = 6) => { const e = el('div', 'ld-klein'), h = (i) => 26 + zufall(x + i * 3) * 26; for (const g of [0, 1]) { const k = []; for (let i = g; i < n; i += 2) { const u = (i - n / 2) * 7, H = h(i), q = (zufall(x * 2 + i) - .5) * 22; k.push(s('path', { d: `M${z(u - 3.2)} 0Q${z(u - 1 + q * .3)} ${z(-H * .6)} ${z(u + q)} ${z(-H)}Q${z(u + 3 + q * .3)} ${z(-H * .55)} ${z(u + 3.2)} 0Z`, fill: g ? farbe : tief(farbe, .14), stroke: tief(farbe, .4), 'stroke-width': 1.1 })); } e.append(windig(teil([-40, -60, 80, 62], k, '', gr), 'gras', x + g * 9, 1)); } return e; };
export const blume = (art, x, gr, farbe) => { const H = 34 + zufall(x) * 22, b = (kopf) => { const e = el('div', 'ld-klein'); e.append(windig(teil([-30, -100, 60, 102], [strich(`M0 0Q3 ${-H / 2} 0 ${-H}`, '#5f7a42', 3.4), s('path', { d: `M1 ${z(-H * .4)}Q14 ${z(-H * .62)} 18 ${z(-H * .5)}Q10 ${z(-H * .3)} 1 ${z(-H * .4)}Z`, fill: '#7f9a4f', stroke: LINIE, 'stroke-width': 1.4 }), ...kopf], '', gr), 'gras', x, .8)); return e; };
  if (art === 'sonne') return b([...Array.from({ length: 11 }, (_, i) => s('path', { d: 'M-5 -8L0 -22L5 -8Z', fill: '#f0b93a', stroke: LINIE, 'stroke-width': 1.5, 'stroke-linejoin': 'round', transform: `translate(0 ${z(-H - 4)}) rotate(${z(i * 32.7)})` })), punkt(0, -H - 4, 9.5, '#7a4a28', { stroke: LINIE, 'stroke-width': 1.8 })]);
  if (art === 'heide') return b(Array.from({ length: 7 }, (_, i) => punkt((i % 2 ? 5 : -5) * (1 - i / 9), z(-H * .5 - i * H * .09), z(5 - i * .35), i % 2 ? farbe : hell(farbe, .25), { stroke: tief(farbe, .35), 'stroke-width': 1.1 })));
  return b([...Array.from({ length: 6 }, (_, i) => s('ellipse', { cx: 0, cy: -8, rx: 4.4, ry: 7.5, fill: farbe, stroke: LINIE, 'stroke-width': 1.3, transform: `translate(0 ${-H}) rotate(${i * 60})` })), punkt(0, -H, 4.6, '#f2c14e', { stroke: LINIE, 'stroke-width': 1.3 })]); };
export const wolke = (b, k = 1, farbe = '#fffaf0', hoch = 1) => { const e = el('div', 'ld-wolke'), h = b * .4;
  const form = (w, H, y, q, n) => { const p = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n), j = i && i < n ? (zufall(q * 5 + i) - .5) * w * .07 : 0; return [Math.cos(a) * w / 2 + j, y - Math.sin(a) * H * (.82 + .3 * zufall(q + i))]; }); p[0][1] = p[n][1] = y; let d = `M${z(p[0][0])} ${z(y)}`; for (let i = 1; i <= n; i++) { const c = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); d += `A${z(c * .56)} ${z(c * .56)} 0 0 1 ${z(p[i][0])} ${z(p[i][1])}`; } return d + `Q${z(w * .2)} ${z(y + 7)} 0 ${z(y + 3)}T${z(-w / 2)} ${z(y)}Z`; };
  e.append(teil([-b / 2 - 30, -h * 1.45, b + 70, h * 1.45 + 26], [...blatt(form(b, h, 0, k, 6), misch(farbe, '#aebccb', .2), { hoch }), ...blatt(form(b * .72, h * .62, 5, k + 3, 5), farbe, { hoch: hoch * .7 })])); return e; };
export const vogel = (gr = 1, farbe = '#4a4450') => { const e = el('div', 'ld-klein'), f = (sp) => { const w = teil([-22, -20, 44, 26], [s('path', { d: sp ? 'M0 0Q-8 -14 -20 -12Q-12 -4 0 3Z' : 'M0 0Q8 -14 20 -12Q12 -4 0 3Z', fill: farbe })], '', gr); return regt(w, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(1)', offset: .55 }, { transform: 'scaleY(-.5)' }], 620); }; e.append(f(1), f(0)); return e; };
export const muehle = (gr = 1, offen = true) => { const f = (c) => offen ? c : leer(c), e = el('div', 'ld-klein'), L = { linie: offen ? 2.8 : 1.6, hoch: .9 };
  e.append(teil([-70, -190, 140, 200], [s('ellipse', { cx: 6, cy: 0, rx: 46, ry: 7, fill: DUNKEL, opacity: .13 }), ...blatt('M-30 0L-20 -96H20L30 0Z', f('#e9d8b4'), L), ...blatt('M-26 -92L0 -128L26 -92Z', f('#a5563f'), L), s('path', { d: 'M-9 0V-24Q0 -34 9 -24V0Z', fill: f('#7a4f30'), stroke: LINIE, 'stroke-width': 2.2 }), s('rect', { x: -7, y: -72, width: 14, height: 16, fill: f('#ffe3a0'), stroke: LINIE, 'stroke-width': 2.2 })], '', gr));
  const w = teil([-80, -80, 160, 160], Array.from({ length: 4 }, (_, i) => s('g', { transform: `rotate(${i * 90 + 20})` }, [...blatt('M4 -8V-74H26V-18Z', f('#fbf1dc'), { linie: offen ? 2.2 : 1.4, hoch: .5 }), strich('M4 -26H25M4 -42H26M4 -58H26M0 0V-76', f(LINIE), 1.8)])).concat([punkt(0, 0, 6, f('#8a5f3c'), { stroke: LINIE, 'stroke-width': 2 })]), '', gr); const h = el('div', 'ld-klein'); stelle(h, 0, -100 * gr); h.append(offen ? regt(w, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], 17000, { easing: 'linear', direction: 'normal' }) : w); e.append(h); return e; };
export const wellen = (b, h, farbe, k, hoch = 1, ms = 5200) => { let d = `M-60 ${h}V8`; const n = Math.round((b + 120) / 46), w = (b + 120) / n; for (let i = 0; i < n; i++) { const x = -60 + i * w; d += `Q${z(x + w * .5)} -9 ${z(x + w)} 8`; } const e = teil([-60, -14, b + 120, h + 14], blatt(d + `V${h}Z`, farbe, { hoch, kante: 2.4 })); return regt(e, [{ transform: 'translateX(-16px)' }, { transform: 'translateX(16px)' }], ms, { phase: k * .37 }); };
export const segler = (gr = 1, segel = '#f6e7c6') => { const e = el('div', 'ld-klein'); e.append(regt(teil([-50, -84, 100, 104], [...blatt('M2 -76L36 -12H2Z', segel, { linie: 2.4, hoch: .6 }), ...blatt('M-4 -62L-26 -12H-4Z', '#d98d5b', { linie: 2.4, hoch: .6 }), strich('M-1 -78V-6', LINIE, 3), ...blatt('M-34 -8H40Q34 12 22 12H-20Q-32 10 -34 -8Z', '#a5673f', { linie: 2.6, hoch: .6 })], '', gr), [{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg) translateY(2px)' }], 3400)); return e; };
export const ballon = (gr = 1) => { const e = el('div', 'ld-klein'), r = 40; e.append(regt(teil([-60, -120, 120, 150], [...blatt('M0 -104C32 -104 46 -78 40 -54C34 -34 16 -18 12 -8H-12C-16 -18 -34 -34 -40 -54C-46 -78 -32 -104 0 -104Z', '#e9a94c', { linie: 2.6 }), s('path', { d: 'M0 -104C-14 -84 -14 -36 -5 -8H5C14 -36 14 -84 0 -104Z', fill: '#f7dfa6', stroke: LINIE, 'stroke-width': 2 }), s('path', { d: 'M-24 -95C-38 -70 -30 -36 -12 -8M24 -95C38 -70 30 -36 12 -8', fill: 'none', stroke: LINIE, 'stroke-width': 2 }), strich('M-10 -7L-7 8M10 -7L7 8', LINIE, 1.8), ...blatt('M-9 8H9L7 21H-7Z', '#9a6a3e', { linie: 2.2, hoch: .4 })], '', gr), [{ transform: 'translateY(5px) rotate(-1.5deg)' }, { transform: 'translateY(-7px) rotate(1.500deg)' }], 5200)); return e; };
let kachel = ''; const kornKachel = () => { if (kachel) return kachel; const c = document.createElement('canvas'); c.width = c.height = 280; const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = .9; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = zufall(i) * 140, y = zufall(i + 50) * 140, a = zufall(i + 90) * 6.28; g.strokeStyle = i % 2 ? 'rgba(255,253,245,.4)' : 'rgba(90,70,54,.13)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.stroke(); } return kachel = c.toDataURL('image/png'); };
export const korn = (id) => s('pattern', { id, width: 140, height: 140, patternUnits: 'userSpaceOnUse' }, [s('image', { href: kornKachel(), width: 140, height: 140 })]);
export const festhalten = (svg, dichte) => { const [x, y, b, h] = svg.getAttribute('viewBox').split(' ').map(Number), B = +svg.getAttribute('width'), H = +svg.getAttribute('height'), q = svg.cloneNode(true); q.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); q.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink'); q.setAttribute('width', B * dichte); q.setAttribute('height', H * dichte); q.removeAttribute('style'); q.querySelectorAll('[class]').forEach(e => e.removeAttribute('class'));
  for (const id of new Set([...new XMLSerializer().serializeToString(q).matchAll(/url\(#([\w-]+)\)/g)].map(m => m[1]))) if (!q.querySelector('#' + id)) { const v = document.getElementById(id); if (v) q.prepend(v.cloneNode(true)); }
  const text = new XMLSerializer().serializeToString(q), d = new Image(); return new Promise(ok => { d.onload = () => { const K = 1024, halter = document.createElement('div'); halter.className = svg.getAttribute('class') + ' ld-fest'; halter.style.left = svg.style.left; halter.style.top = svg.style.top; halter.style.width = B + 'px'; halter.style.height = H + 'px'; halter.style.transformOrigin = svg.style.transformOrigin;
    for (let u = 0; u < B * dichte; u += K) for (let v = 0; v < H * dichte; v += K) { const c = document.createElement('canvas'), w = Math.min(K, Math.ceil(B * dichte - u)), l = Math.min(K, Math.ceil(H * dichte - v)); c.width = w + 2; c.height = l + 2;
      c.getContext('2d').drawImage(d, -u, -v); c.style.left = u / dichte + 'px'; c.style.top = v / dichte + 'px'; c.style.width = (w + 2) / dichte + 'px'; c.style.height = (l + 2) / dichte + 'px'; halter.append(c); }
    if (svg.isConnected) { svg.replaceWith(halter); } ok(halter); }; d.onerror = () => ok(null); d.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text); }); };
