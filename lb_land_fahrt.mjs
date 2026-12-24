export const uhr = () => Number(document.timeline.currentTime) || performance.now();
const TAKT = 10, BILD = 50, ANLAUF = 280;
const zwischen = (L, t) => { const i = Math.max(0, Math.min(L.length - 1, t / TAKT)), a = Math.floor(i), b = Math.min(L.length - 1, a + 1), u = i - a; return typeof L[a] === 'number' ? L[a] + (L[b] - L[a]) * u : [L[a][0] + (L[b][0] - L[a][0]) * u, L[a][1] + (L[b][1] - L[a][1]) * u]; };

export function vorausrechnen(B, { tempo, v0 = 0, warte = 0, kamera = null, weg: fertig = null }) {
  const weg = fertig || [0], cam = kamera ? [[...kamera.ab]] : null, richtung = []; if (!fertig) for (let s = 0; s <= B.lang; s += 12) { const a = B.an(s), b = B.an(Math.min(B.lang, s + 34)); richtung.push(tempo(b[0] - a[0], b[1] - a[1]) || richtung[richtung.length - 1] || .1); }
  if (!fertig) { const vMax = Math.max(...richtung), zug = vMax / ANLAUF; let s = 0, v = v0, t = 0;
  while (B.lang - s > .3 && t < 60000) { t += TAKT; if (t > warte) { const soll = Math.min(richtung[Math.min(richtung.length - 1, Math.floor(s / 12))], Math.sqrt(2 * zug * (B.lang - s)) + .004); v += Math.max(-zug * 2.5 * TAKT, Math.min(zug * TAKT, soll - v)); s = Math.min(B.lang, s + v * TAKT); } weg.push(s); }
  weg.push(B.lang); } const T = (weg.length - 1) * TAKT;
  if (cam) { const k = 1 - Math.exp(-TAKT / 260); let c = cam[0], n = 0; for (;;) { const i = ++n, z = kamera.ziel(B.an(weg[Math.min(i, weg.length - 1)]), c); c = [c[0] + (z[0] - c[0]) * k, c[1] + (z[1] - c[1]) * k]; cam.push(c); if (i >= weg.length && Math.hypot(z[0] - c[0], z[1] - c[1]) < .5 || i > 6200) break; }
    const e = cam[cam.length - 1]; cam.push(...Array.from({ length: 6 }, (_, i) => [0, 1].map(q => e[q] + (Math.round(e[q]) - e[q]) * (i + 1) / 6))); }
  return { T, TK: cam ? (cam.length - 1) * TAKT : 0, faehrt: !!cam && cam.some(c => Math.hypot(c[0] - cam[0][0], c[1] - cam[0][1]) > .6), s: (t) => zwischen(weg, t), v: (t) => (zwischen(weg, t + TAKT) - zwischen(weg, t)) / TAKT, kamera: cam && ((t) => zwischen(cam, t)) };
}
export function nachlaufen(B, { p, vor, abstand, vmax, v0 = 0, gemach = .62 }) { const weg = [0], zug = vmax / 260; let s = 0, v = Math.min(v0, vmax * 1.2), t = 0;
  while (B.lang - s > .3 && t < 40000) { t += TAKT; const da = !p || t > p.T, luecke = vor + (p ? p.s(Math.min(t, p.T)) : 0) - s - abstand, soll = Math.min(vmax, Math.sqrt(1.7 * zug * (B.lang - s)) + .004, Math.max(da ? vmax * gemach : 0, da ? 0 : p.v(t) + luecke * .0026)); v += Math.max(-zug * 1.6 * TAKT, Math.min(zug * TAKT, soll - v)); v = Math.max(0, v); s = Math.min(B.lang, s + v * TAKT); weg.push(s); }
  weg.push(B.lang); return { T: (weg.length - 1) * TAKT, s: (t) => zwischen(weg, t), v: (t) => (zwischen(weg, t + TAKT) - zwischen(weg, t)) / TAKT, ende: B.lang }; }
export const ausReihe = (L) => (t) => zwischen(L, t);
export const gleite = (e, lage, T, t0) => { const n = Math.max(1, Math.ceil(T / BILD)), a = e.animate(Array.from({ length: n + 1 }, (_, i) => { const [x, y] = lage(T * i / n); return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` }; }), { duration: Math.max(1, T), easing: 'linear', fill: 'both' }); a.startTime = t0; return a; };

export function kamera(roll, e) {
  let F = null, rest = [0, 0];
  const setzeRest = (x, y) => { rest = [x, y]; const t = Math.hypot(x, y) < .01 ? '' : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`; if (e.style.transform !== t) e.style.transform = t; };
  const lage = () => F ? F.lage(Math.max(0, Math.min(F.T, uhr() - F.t0))) : [roll.scrollLeft - rest[0], roll.scrollTop - rest[1]];
  const setze = (x, y) => { roll.scrollLeft = Math.round(x); roll.scrollTop = Math.round(y); const dx = roll.scrollLeft - x, dy = roll.scrollTop - y; setzeRest(Math.abs(dx) <= 1 ? dx : 0, Math.abs(dy) <= 1 ? dy : 0); };
  const halt = () => { if (!F) return; const f = F, [x, y] = lage(); F = null; setze(x, y); f.a.cancel(); f.ok(); };
  return { lage, setze, halt, get faehrt() { return !!F; }, fertig: () => !F || uhr() - F.t0 >= F.T,
    glatt() { halt(); setzeRest(0, 0); },
    fahre(l, T, t0 = uhr()) { const [sx, sy] = [roll.scrollLeft, roll.scrollTop], alt = F, a = gleite(e, (t) => { const [x, y] = l(t); return [sx - x, sy - y]; }, T, t0); return new Promise(ok => { F = { a, lage: l, T, t0, ok }; a.finished.then(ok, () => {}); if (alt) { alt.a.cancel(); alt.ok(); } }); },
    weg() { if (F) { F.a.cancel(); F = null; } } };
}
