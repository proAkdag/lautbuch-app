import { weich } from './lb_regung.mjs';
import DINGE from './lb_fig_requisiten.mjs';
const NS = 'http://www.w3.org/2000/svg', G = Math.PI / 180, KANAL = new Set(['x', 'y', 'r', 'sx', 'sy', 'o', 'R', 'weg', 'S']), NULL = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
export const S = (ms, z = [], w = {}) => ({ ms, z, ...w });
const wert = (w, u) => { if (w.length === 1) return w[0]; const n = w.length - 1, i = Math.min(n - 1, Math.floor(u * n)); return w[i] + (w[i + 1] - w[i]) * weich(u * n - i); };
const gerade = (w, u) => { const n = w.length - 1, i = Math.min(n - 1, Math.floor(u * n)); return w[i] + (w[i + 1] - w[i]) * (u * n - i); };
const gelesen = new Map();
export function lies(text) { let q = gelesen.get(text); if (q) return q; q = text.split(';').map((s) => { const [teile, ...w] = s.trim().split(/\s+/), spur = {}; let k = null; for (const x of w) { if (KANAL.has(x)) spur[k = x] = []; else { const n = Number(x); if (!k || !Number.isFinite(n)) throw new Error('Zettel unlesbar: ' + s); spur[k].push(n); } } return [teile.split('+'), spur]; }); gelesen.set(text, q); return q; }
const gegen = (v, P, Q) => { const c = Math.cos((v.r || 0) * G), s = Math.sin((v.r || 0) * G), sx = v.sx ?? 1, sy = v.sy ?? 1, dx = P[0] - Q[0], dy = P[1] - Q[1], A = c / sx, B = -s / sy, C = s / sx, D = c / sy, ex = -(A * (v.x || 0) + C * (v.y || 0)), ey = -(B * (v.x || 0) + D * (v.y || 0)); return [A, B, C, D, ex + dx - (A * dx + C * dy), ey + dy - (B * dx + D * dy)]; };
const frei = new Map(), bahn = (text) => { let q = frei.get(text); if (!q) frei.set(text, q = lies('_ ' + text)[0][1]); return q; };
const mal = ([a, b, c, d, e, f], [A, B, C, D, E, F]) => [a * A + c * B, b * A + d * B, a * C + c * D, b * C + d * D, a * E + c * F + e, b * E + d * F + f];

const L = '#2c1810', form = (d, f, w = 3) => `<path d="${d}" fill="${f}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round"/>`;
const STERN = 'M0-17 5-5.5 17-4.6 7.8 3.4 10.7 15.5 0 9-10.7 15.5-7.8 3.4-17-4.6-5-5.5Z', kreis = (r, f, w = 3) => `<circle r="${r}" fill="${f}"${w ? ` stroke="${L}" stroke-width="${w}"` : ''}/>`;
const viele = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const FUNKEN = {
  sterne: () => viele(6, (i) => { const w = i * Math.PI / 3 - 1.57; return [form(STERN, i % 2 ? '#f8cd52' : '#fff3c4'), i * 35, 1000, (u) => [Math.cos(w) * 105 * weich(u), Math.sin(w) * 88 * weich(u) + 30 * u * u, 1.1 - .6 * u, u < .7 ? 1 : (1 - u) / .3, 160 * u]]; }),
  funke: () => viele(3, (i) => [form('M0-16 4-4 16 0 4 4 0 16-4 4-16 0-4-4Z', '#ffe9a0', 2.4), i * 130, 620, (u) => [[-26, 24, 2][i], [6, -8, -34][i], Math.sin(Math.PI * u) * 1.15, 1, 40 * u]]),
  noten: () => viele(3, (i) => [form(i % 2 ? 'M-13 10a7 5.6 0 1 0 9 4V-13L13-17V6a7 5.6 0 1 0 4 4V-24L-8-19Z' : 'M-3 11a7.4 6 0 1 0 5 5V-14C10-12 12-6 9 1 18-9 9-18 1-25H-3Z', '#4a78b0', 2), i * 330, 1500, (u) => [18 * i + 16 * Math.sin(5 * u + i), -86 * u - 6 * i, .7 + .5 * Math.min(1, u * 4), Math.min(1, u * 6, (1 - u) * 4), 12 * Math.sin(6 * u)]]),
  wolke: () => viele(3, (i) => [form('M-17 9C-28 8-27-8-15-8-13-20 7-20 9-10 22-12 25 7 13 9Z', '#fffaf0', 2.6), i * 170, 1150, (u) => [14 * i + 34 * u, -18 * i - 42 * u, .45 + .28 * i + .5 * u, Math.min(1, u * 7, (1 - u) * 2.4), 0]]),
  tropfen: () => viele(5, (i) => [form('M0-13C7-3 9 3 6 8 2 13-4 12-7 7-9 2-6-4 0-13Z', '#6fb8ea', 2.4), i * 30, 760, (u) => [(i - 2) * 34 * u, -150 * u * (1 - u) * (1 + .3 * (i % 2)) * 1.3 + 14 * u, .9, u < .85 ? 1 : (1 - u) / .15, (i - 2) * 30 * u]]),
  erde: () => viele(6, (i) => [form('M-8-4C-4-11 7-9 9-2 9 6-1 9-6 6Z', i % 2 ? '#8a6238' : '#a87b4a', 2.4), (i % 3) * 60, 640, (u) => [-(20 + i * 13) * u, -210 * u * (1 - u) * (.7 + .12 * i), .8 + .08 * i, u < .85 ? 1 : (1 - u) / .15, 220 * u]]),
  flamme: () => viele(5, (i) => [form('M0-15C10-6 13 3 6 11-2 17-13 11-11 2-10-4-3-5 0-15Z', i % 2 ? '#fac65f' : '#f79a35', 2.4), i * 85, 620, (u) => [84 * u + 5 * i, -10 * u + 7 * Math.sin(9 * u + i), .5 + 1.1 * Math.sin(Math.PI * u), Math.min(1, (1 - u) * 3), 78]]),
  licht: () => [[`<circle r="74" fill="#ffe08a" fill-opacity=".34"/><circle r="48" fill="#fff1bd" fill-opacity=".6"/>${viele(10, (i) => `<path d="M0-86V-104" stroke="#f6c445" stroke-width="6" stroke-linecap="round" transform="rotate(${36 * i})"/>`).join('')}`, 0, 1700, (u) => [0, 0, .4 + 1.05 * weich(Math.min(1, u * 2)), Math.min(1, u * 5, (1 - u) * 2.2), 34 * u]]],
  schall: () => viele(3, (i) => [`<path d="M0-${16 + 9 * i}Q${15 + 6 * i} 0 0 ${16 + 9 * i}" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`, i * 120, 520, (u) => [18 * i + 12 * u, 0, 1, Math.min(1, u * 5, (1 - u) * 3), 0]]),
  blitz: () => [[form('M0-46 9-14 38-28 17-3 46 8 14 12 20 42 0 20-20 42-14 12-46 8-17-3-38-28-9-14Z', '#fffbe6', 2.6), 0, 360, (u) => [0, 0, .3 + 1.2 * Math.sin(Math.PI * Math.min(1, u * 1.4)), Math.min(1, (1 - u) * 3), 12 * u]]],
  blase: () => viele(3, (i) => [`<circle r="12" fill="#dff2fb" fill-opacity=".75" stroke="#5d9cc4" stroke-width="2.6"/><path d="M-6-3Q-4-8 1-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`, i * 260, 1500, (u) => [22 * i - 14 + 10 * Math.sin(7 * u + i), -80 * u, .4 + .22 * i + .5 * u, u < .9 ? Math.min(1, u * 6) : (1 - u) * 10, 0]]),
  laub: () => viele(3, (i) => [form('M0-13C12-8 12 7 0 14-12 7-12-8 0-13Z', ['#7f9a55', '#b98a3e', '#8fae5f'][i], 2.4), i * 150, 1500, (u) => [(i - 1) * 46 + 22 * Math.sin(7 * u + 2 * i), -12 + 250 * u, .9, u < .85 ? 1 : (1 - u) / .15, 70 * Math.sin(6 * u + i)]]),
  federn: () => viele(4, (i) => [form('M0-17C8-8 7 8 1 17-7 9-8-8 0-17Z', '#fffaf0', 2.2), i * 70, 1300, (u) => [(i - 1.5) * 50 * weich(Math.min(1, 2 * u)) + 12 * Math.sin(8 * u + i), -46 * Math.sin(Math.min(1, 2 * u) * 1.57) + 120 * u * u, .9, u < .8 ? 1 : (1 - u) / .2, 80 * Math.sin(5 * u + i)]]),
};
export const FUNKENARTEN = Object.keys(FUNKEN);
const knoten = (html) => { const d = document.createElementNS(NS, 'g'); d.innerHTML = html; return d; };
const stell = (e, x, y, s, o, r, sy = s) => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)}, ${sy.toFixed(3)})`; e.style.opacity = Math.max(0, Math.min(1, o)).toFixed(3); };

export const ort = (g) => { let x = 0, y = 0; for (let e = g; e && e.tagName !== 'svg'; e = e.parentElement) { const q = e.dataset.teil ? null : /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(e.getAttribute('transform') || ''); if (q) { x += +q[1]; y += +q[2]; } } return [x, y]; };
export function requisit(ziel, d, { vor = null, versatz = [0, 0], sohle = 460 } = {}) {
  const B = DINGE[d.b]; if (!B) throw new Error('Ding fehlt: ' + d.b); const k = (d.g || B.breite) / B.breite, x0 = d.p[0] - versatz[0], y0 = (d.p.length > 1 ? d.p[1] : sohle - B.unten * k) - versatz[1], e = knoten(B.svg), w = bahn(d.s || 'x 0'), [von, bis] = d.t; ziel.insertBefore(e, vor); e.style.opacity = '0';
  return { e, bild(t) { if (t < von || t > bis) { if (e.style.opacity !== '0') e.style.opacity = '0'; return; } const u = (t - von) / (bis - von), q = (n) => w[n] ? (d.glatt ? gerade : wert)(w[n], u) : NULL[n], rein = d.rein ?? 170, raus = d.raus ?? 200, a = rein ? Math.min(1, (t - von) / rein) : 1, z = raus ? Math.min(1, (bis - t) / raus) : 1, m = k * (.4 + .6 * weich(a)); stell(e, x0 + q('x'), y0 + q('y'), m * q('sx'), q('o') * Math.min(a * 2, z), q('r'), m * q('sy')); } };
}
export function funken(ziel, art, x, y, ab, w = {}) { if (!FUNKEN[art]) throw new Error('Funken fehlen: ' + art); const T = FUNKEN[art]().map(([z, v, ms, fn]) => { const e = knoten(z); e.style.opacity = '0'; ziel.insertBefore(e, w.vor || null); return { e, v: ab + v, ms, fn }; }), k = w.g || 1; return { T, ende: Math.max(...T.map((q) => q.v + q.ms)), bild(t) { for (const q of T) { const u = (t - q.v) / q.ms; if (u < 0 || u > 1) { if (q.e.style.opacity !== '0') q.e.style.opacity = '0'; continue; } const [a, b, s, o, r] = q.fn(u); stell(q.e, x + a * k * (w.links ? -1 : 1), y + b * k, s * k, o, r); } } }; }

export function buehne(svg, ruhe, m) {
  const T = {}; for (const g of svg.querySelectorAll('[data-teil]')) T[g.dataset.teil] = g;
  let sz = null, D = []; const beruehrt = {};
  const grund = () => { const h = ruhe(); for (const t in beruehrt) h[t] = { ...beruehrt[t], ...h[t] }; return h; };
  const aus = () => { for (const q of D) for (const e of q.T ? q.T.map((x) => x.e) : [q.e]) e.remove(); D = []; sz = null; };
  return {
    ruhe: grund,
    get spielt() { return !!sz; }, get szene() { return sz; }, get ms() { return sz ? sz.ms : 0; }, aus,
    pruefe(s) { for (const [ab, ms, text] of s.z) { if (ab + ms > s.ms + 1) throw new Error(`Zettel länger als die Szene: ${text}`); for (const [n] of lies(text)) for (const t of n) if (!T[t]) throw new Error('Teil fehlt: ' + t); } for (const d of s.d || []) { if (!DINGE[d.b]) throw new Error('Ding fehlt: ' + d.b); for (const n of [d.an, d.unter]) if (n && !T[n]) throw new Error('Teil fehlt: ' + n); if (d.t[1] > s.ms) throw new Error('Ding bleibt übrig: ' + d.b); } for (const [a, , , , w] of s.f || []) if (!FUNKEN[a] || w && w.an && !T[w.an]) throw new Error('Funken: ' + a); },
    los(s) { aus(); sz = s; for (const [, , text] of s.z) for (const [n] of lies(text)) for (const t of n) beruehrt[t] = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
      for (const d of s.d || []) { const g = d.an ? T[d.an] : d.unter ? T[d.unter].parentElement.parentElement : svg; D.push(requisit(g, d, { vor: d.unter ? T[d.unter].parentElement : !d.hinter ? null : g === svg ? svg.querySelector(':scope > g') : g.firstChild, versatz: g === svg ? [0, 0] : ort(g), sohle: m.sohle })); }
      for (const [art, x, y, ab, w = {}] of s.f || []) { const g = w.an ? T[w.an] : svg, v = w.an ? ort(g) : [0, 0], licht = art === 'licht' && !w.vorn; D.push(funken(licht ? svg : g, art, licht ? x : x - v[0], licht ? y : y - v[1], ab, licht ? { ...w, vor: svg.querySelector(':scope > g') } : w)); } },
    bild(t) { const h = grund(); for (const q of D) q.bild(t);
      for (const [ab, ms, text] of sz.z) { const u = (t - ab) / ms; if (u <= 0 || u >= 1) continue; for (const [n, spur] of lies(text)) for (const teil of n) { const v = { x: 0, y: 0, r: 0, sx: 1, sy: 1, ...h[teil] }, a = { ...NULL };
        for (const k in spur) if (k === 'weg') a.o = 0; else if (k === 'S') { const [n, hoch, vx, vy] = spur.S, w = 360 * n * weich(u), c = Math.cos(w * G), s = Math.sin(w * G); a.r += w; a.x += vx - (vx * c - vy * s); a.y += vy - (vx * s + vy * c) - hoch * 4 * u * (1 - u); } else a[k === 'R' ? 'r' : k] = k === 'R' ? spur[k][0] * weich(u) : wert([NULL[k], ...spur[k], NULL[k]], u);
        if (v.m) { const c = Math.cos(a.r * G), s = Math.sin(a.r * G); h[teil] = { ...h[teil], m: mal([c * a.sx, s * a.sx, -s * a.sy, c * a.sy, a.x, a.y], v.m) }; } else { v.x += a.x; v.y += a.y; v.r += a.r; v.sx *= Math.abs(a.sx) < .12 ? (a.sx < 0 ? -.12 : .12) : a.sx; v.sy *= a.sy; if (spur.o || spur.weg) v.o = (v.o ?? 1) * a.o; h[teil] = v; } } }
      if (m.nurSteht && h.wurzel) for (const n of m.nurSteht) h[n] = { ...h[n], m: gegen(h.wurzel, m.d_wurzel, m['d_' + n]) };
      let lid = 0, lacht = false; for (const [a, b] of sz.lacht || []) { if (t >= a && t <= b) lacht = true; else if (t > a - 100 && t < a) lid = Math.max(lid, (t - a + 100) / 100); else if (t > b && t < b + 120) lid = Math.max(lid, 1 - (t - b) / 120); } for (const [a, b] of sz.zu || []) if (t > a && t < b) lid = Math.max(lid, Math.min(1, (t - a) / 160, (b - t) / 160)); if (lacht) lid = 0;
      if (lid || lacht) { h['lid-nah'] = { sy: lid }; if (T['lid-fern']) h['lid-fern'] = { sy: lid }; h.augen = { o: lacht ? 0 : 1 }; h.lachaugen = { o: lacht ? 1 : 0 }; if (T.lachmund) { h.mund = { o: lacht ? 0 : 1 }; h.lachmund = { o: lacht ? 1 : 0 }; } }
      return h; },
  };
}
