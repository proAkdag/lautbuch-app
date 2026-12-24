const G = Math.PI / 180;
export const bild = (m, x, y, z) => [m.links + x + z * m.schraeg[0], m.sohle - y - z * m.schraeg[1]];
export const dreh = (m, [z, y], grad) => { const c = Math.cos(grad * G), s = Math.sin(grad * G), dz = z - m.tief; return [m.tief + dz * c + y * s, -dz * s + y * c]; };
export function streifen(m, i, grad) {
  const a = dreh(m, m.bogen[i], grad), b = dreh(m, m.bogen[i + 1], grad), l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = bild(m, 0, m.hoch + a[1], a[0]), Q = bild(m, 0, m.hoch + b[1], b[0]);
  return { matrix: [1, 0, (Q[0] - P[0]) / l, (Q[1] - P[1]) / l, P[0], P[1]], aussen: Q[1] < P[1] };
}
export function wange(m, x, grad) {
  const o = dreh(m, [0, 0], grad), z = dreh(m, [1, 0], grad), y = dreh(m, [0, 1], grad), O = bild(m, x, m.hoch + o[1], o[0]), Z = bild(m, x, m.hoch + z[1], z[0]), Y = bild(m, x, m.hoch + y[1], y[0]);
  return [Z[0] - O[0], Z[1] - O[1], O[0] - Y[0], O[1] - Y[1], O[0], O[1]];
}
export function truhe(m, auf) {
  const grad = m.weit * auf, h = {}, n = m.bogen.length - 1;
  for (let i = 0; i < n; i++) { const s = streifen(m, i, grad); h['aussen-' + i] = { m: s.matrix, o: s.aussen ? 1 : 0 }; h['innen-' + i] = { m: s.matrix, o: s.aussen ? 0 : 1 }; }
  h['wange-links'] = { m: wange(m, 0, grad), o: auf > .02 ? 1 : 0 }; h['wange-rechts'] = { m: wange(m, m.breit, grad) };
  h.deckelschatten = { o: Math.max(0, 1 - auf / .35) };
  h.inhalt = { y: 62 * (1 - Math.max(0, Math.min(1, (auf - .45) / .55))), o: auf > .3 ? 1 : 0 };
  return h;
}
