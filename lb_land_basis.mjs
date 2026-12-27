import { ding, brenne } from './lb_dinge.mjs';
import DINGE_BILD from './lb_dinge_daten.mjs';
import { radioDing } from './lb_radio_bild.mjs';
import WEG from './lb_weg.mjs';
import LB_BILDDATEN from './lb_bilder_daten.mjs';
import { ruhig, KURVE } from './lb_bewegung.mjs';
export { WEG, ruhig, KURVE };
export const s = WEG.s, z = (v) => +v.toFixed(1);
export const el = (tag, cls, kinder = []) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of [].concat(kinder)) if (k) e.append(k); return e; };
export const zufall = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const warte = (ms) => new Promise(r => setTimeout(r, ms));
export const zu = (stand) => stand === 'nebel' || stand === 'rand';

const BIS = [['berge', 'p3'], ['tal', 'e'], ['heide', 'ue'], ['hof', 'eu'], ['kueste', 'ziel']];
const LAND = {
  berge: { wiese: ['#b7c7a0', '#9db488'], baum: ['#7f9f86', '#64876f', '#4f7260'], art: ['tanne', 'tanne', 'pappel'], blume: ['stern', '#f7f0f4'] },
  tal: { wiese: ['#f0d683', '#e4c25f'], baum: ['#c3cf6f', '#a3b957', '#86a04a'], art: ['laub', 'pappel', 'laub'], blume: ['stern', '#e88f6a'] },
  heide: { wiese: ['#d7bcdc', '#bd9bc8'], baum: ['#e3b6c8', '#c993b4', '#a97a9f'], art: ['birke', 'birke', 'tanne'], blume: ['heide', '#8f62a8'] },
  hof: { wiese: ['#c3cf77', '#a5bd60'], baum: ['#a9c065', '#87a650', '#6b8a44'], art: ['obst', 'obst', 'laub'], blume: ['sonne', '#f0b93a'] },
  kueste: { wiese: ['#f0dcb0', '#e2c48f'], baum: ['#7d9f8d', '#5f8577', '#4a6d66'], art: ['kiefer', 'kiefer', 'tanne'], blume: ['stern', '#c9a7d8'] }
};
export const gegenden = (ids) => { let von = 0; return BIS.map(([id, ende]) => { const bis = Math.max(von, ids.indexOf(ende)), g = { id, von, bis, ...LAND[id] }; von = bis + 1; return g; }); };

const schatten = new Map();
const dunkel = (d) => { if (!d || !d.startsWith('data:image/svg+xml')) return null; if (schatten.has(d)) return schatten.get(d); const t = /;base64,/.test(d) ? new TextDecoder().decode(Uint8Array.from(atob(d.split(',')[1]), c => c.charCodeAt(0))) : decodeURIComponent(d.slice(d.indexOf(',') + 1));
  const u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#2a2520"').replace(/(fill|stroke):\s*(?!none)[^;"}]+/g, '$1:#2a2520')); schatten.set(d, u); return u; };
const img = (src, cls) => { const b = el('img', cls); b.src = src; b.alt = ''; b.draggable = false; b.decoding = 'async'; return b; };
const schnitt = (d) => el('span', 'ld-schnitt', d ? [dunkel(d) ? img(dunkel(d), 'ld-schnitt-schatten') : null, img(d)] : []);
export const ausgeschnitten = (k) => schnitt((LB_BILDDATEN[k] || {}).farbe);
const dinge = new Map();
export const zeichenVom = (art) => { if (!dinge.has(art)) { const q = art === 'radio' ? radioDing(128) : WEG.dingBild(art, 128); q.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); dinge.set(art, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(q))); } return el('span', 'ld-rund', img(dinge.get(art))); };
export const schreibhausBild = () => el('span', 'ld-schnitt', img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(DINGE_BILD.schreibhaus)));
export const feuerSvg = () => { const f = ding('feuer', 'ld-feuerbild'); f.setAttribute('aria-hidden', 'true'); f.removeAttribute('role'); brenne(f, () => { const b = f.closest('.ld-feuer-ding'); return !!b && b.classList.contains('ld-sichtbar') && !f.closest('.ld-ruht, .ld-windstill'); }); return f; };
export const kieselSvg = (n = 3) => s('svg', { viewBox: '-18 -10 40 24', width: 44, height: 26, 'aria-hidden': 'true' }, [[0, 0, 7, 5], [10, 3, 5.5, 4], [-8, 4, 5, 3.6]].slice(0, Math.max(1, Math.min(3, n))).flatMap(([cx, cy, rx, ry]) => [s('ellipse', { cx, cy, rx, ry, class: 'ld-kiesel' }), s('ellipse', { cx: cx - rx * .3, cy: cy - ry * .35, rx: rx * .35, ry: ry * .25, class: 'ld-kiesel-glanz' })]));

export const ortSvg = (id, gross = 1.62, perlen = []) => {
  const w = WEG.teile.find(t => t.id === id), sg = WEG.siegel(w.gestalt || 'rund', { krone: w.krone, edel: w.edel, gross: w.krone ? 1.1 : 1 });
  const zier = w.krone ? sg.oben - 16 : w.edel ? sg.oben - 12 : w.gestalt === 'tor' ? -36 : sg.oben;
  const ort = s('g', { class: 'ld-ortsbild', transform: `translate(0 ${(zier - 4 - 26 * gross).toFixed(1)}) scale(${gross})` }, WEG.ortTeile(w.ort, w.voegel));
  const kls = w.z === 'vok' ? 'vok' : (w.z === 'uml' || w.z === 'zwie') ? 'klang' : 'kon', schrift = [], [gz, kz] = w.zeichen;
  const text = (L, teile) => { const t = s('text', { class: 'ld-buchstabe', x: L.x, y: L.y + 1, 'font-size': L.gr }); for (const [c, a] of teile) { const x = s('tspan', { class: 'ld-' + kls, ...a }); x.textContent = c; t.append(x); } return t; };
  if (gz && !w.ziel) { if (sg.lagen.length > 1) [...gz].forEach((c, k) => schrift.push(text(sg.lagen[k], [[c, {}]]))); else schrift.push(text(sg.lagen[0], [[gz, {}], [kz, { dx: 3, 'font-size': 20 }]])); }
  const reihe = perlen.map((p, k) => { const x = (k - (perlen.length - 1) / 2) * 17; return s('circle', { cx: x, cy: 58 + Math.abs(x) / 7, r: 6, class: 'ld-perle' + (p === 'gold' ? ' ld-gold' : p === 'jetzt' ? ' ld-jetzt' : '') }); });
  const druck = s('g', { class: 'ld-druck' }, [...sg.halo, ...sg.form.map(f => { const q = f.cloneNode(); q.setAttribute('class', 'ld-siegel-schatten'); return s('g', { transform: 'translate(4 6)' }, [q]); }), ...sg.ring, ...sg.form, ...sg.schmuck, ...schrift]);
  return s('svg', { class: 'ld-ort-svg', viewBox: '-110 -200 220 270', width: 220, height: 270, 'aria-hidden': 'true' }, [s('g', { class: 'ld-steh' }, [ort]), druck, ...reihe]);
};
export const wegStuecke = (P) => P.slice(0, -1).map((b, i) => { const a = P[i - 1] || b, c = P[i + 1], d = P[i + 2] || c; return `M${z(b[0])} ${z(b[1])}C${z(b[0] + (c[0] - a[0]) / 6)} ${z(b[1] + (c[1] - a[1]) / 6)} ${z(c[0] - (d[0] - b[0]) / 6)} ${z(c[1] - (d[1] - b[1]) / 6)} ${z(c[0])} ${z(c[1])}`; });
export const wegMalen = (P, stand) => { const d = wegStuecke(P), gegangen = (i) => stand[i] === 'meister' && ['meister', 'hier', 'offen'].includes(stand[i + 1]), lage = (cls, wahl) => d.flatMap((x, i) => wahl(i) ? [s('path', { d: x, class: cls(i), 'data-stueck': i })] : []);
  return [...lage(() => 'ld-pfad-rand', gegangen), ...lage(() => 'ld-pfad-hell', gegangen), ...lage(() => 'ld-pfad-saum', gegangen), ...lage((i) => 'ld-pfad-punkte' + (stand[i + 1] === 'nebel' ? ' ld-fern' : ''), (i) => !gegangen(i))]; };
