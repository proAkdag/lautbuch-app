const W = {
  esel: [[452, 238], [400, 112], [['bein-vn', -.5]]], kamel: [[432, 160], [374, 84], [['bein-vn', -.5]]], hirsch: [[372, 168], [322, 70], [['bein-vn', -.5]]], nashorn: [[430, 276], [330, 112], [['bein-vn', -.4]]], schwein: [[280, 250], [300, 60], [['bein-vn', -.5]]], 'kuh-hut': [[395, 212], [340, 50], [['bein-vn', -.5]]],
  ziege: [[304, 188], [292, 84], []], hund: [[172, 150], [204, 34], [['pfote-nah', -.8]]], zauberer: [[238, 165], [200, 14], [['arm-nah', 1], ['arm-fern', -.5]]], robo: [[238, 196], [212, 34], [['arm-fern', -.8]]], elch: [[152, 160], [255, 28], [['arm-nah', .6], ['arm-fern', -1.6]]], kuh: [[206, 162], [206, 26], [['arm-r', -.3]]],
  'loewe-leo': [[228, 150], [236, 22], [['arm-nah', 1.6], ['arm-fern', -1.6]]], panda: [[262, 180], [266, 40], [['arm-fern', -1.6], ['arm-nah', .5]]], puma: [[290, 358], [290, 290], [['bein-r', .6], ['bein-l', -.6]]], maus: [[312, 206], [258, 96], [['arm-nah', -.4]]], drachenbaby: [[120, 160], [212, 44], [['fluegel-nah', -1], ['fluegel-fern', 1]]],
  moewe: [[428, 112], [320, 46], [['fluegel-nah', 1.4]]], storch: [[110, 120], [200, 20], [['fluegel-nah', -1.2]]], pinguin: [[158, 128], [246, 30], [['arm-nah', .6], ['arm-fern', -1.6]]], kueken: [[262, 196], [226, 66], [['fluegel-l', 1.2], ['fluegel-r', -.5]]], ara: [[396, 104], [300, 28], [['fluegel-nah', 1.2], ['fluegel-fern', -1.2]]],
  meise: [[380, 160], [290, 76], [['fluegel-nah', 1.3]]], 'eule-luna': [[244, 190], [248, 50], [['fluegel-l', 1], ['fluegel-r', -1]]], uhu: [[252, 184], [240, 70], [['fluegel-l', 1.3], ['fluegel-r', -.4]]], delfin: [[442, 184], [300, 96], [['flosse-nah', -.8]]], schnecke: [[62, 222], [110, 160], [['fuehler-l', -.5], ['fuehler-r', .5]]],
  'maus-spiel': [[213, 206], [204, 80], [['oberarm-nah', 1.5], ['oberarm-fern', -1.5]]], 'luna-spiel': [[204, 196], [206, 34], [['oberarm-nah', 1.7], ['oberarm-fern', -1.7]]],
  kraehe: [[384, 142], [318, 70], [['fluegel', 1.3]]], schaf: [[203, 178], [203, 60], []], lama: [[203, 160], [203, 34], []],
};
const KIND = [[203, 166], [203, 42], [['oberarm-nah', 2.6], ['oberarm-fern', -2.6]]], KOPF = 'kopf+kopf-hinten';
export const mund = (n) => (W[n] || KIND)[0], oben = (n) => (W[n] || KIND)[1], arme = (n) => (W[n] || KIND)[2];
export const istKind = (n) => !W[n];
export const kopf = (n) => W[n] ? 'kopf' : KOPF;
export const leib = (n) => n === 'delfin' ? 'koerper' : 'wurzel';
const blick = { elch: -1, drachenbaby: -1, storch: -1, pinguin: -1, schnecke: -1 };
export const vz = (n) => blick[n] || 1;
const K2 = (n) => n === 'delfin' ? 'koerper' : kopf(n);
export const R = {
  huepf: (n, ab = 0, h = 40, ms = 640) => [[ab, ms, `${leib(n)} y ${istKind(n) || n === 'delfin' ? 0 : 3} ${-h} ${-h * .82} 2${istKind(n) || ['schaf', 'lama', 'kraehe', 'delfin'].includes(n) ? '' : ' sy .92 1.05 1.03 .94 sx 1.05 .97 .98 1.04'}`]],
  nick: (n, ab = 0, mal = 2, g = 11) => [[ab, 330 * mal + 160, `${K2(n)} r ${Array.from({ length: mal * 2 - 1 }, (_, i) => i % 2 ? 0 : g * vz(n)).join(' ')}`]],
  schuettel: (n, ab = 0, mal = 3, g = 11) => [[ab, 220 * mal * 2, `${K2(n)} r ${Array.from({ length: mal * 2 }, (_, i) => i % 2 ? g : -g).join(' ')} x ${Array.from({ length: mal * 2 }, (_, i) => i % 2 ? 4 : -4).join(' ')}`]],
  hebe: (n, ab = 0, ms = 1100, g = 40, mal = 1) => arme(n).length ? [[ab, ms, arme(n).map(([t, v]) => `${t} r ${Array.from({ length: mal * 2 + 1 }, (_, i) => (v * g * (i % 2 ? .55 : 1)).toFixed(1)).join(' ')}`).join('; ')]] : [],
  wieg: (n, ab = 0, ms = 1400, g = 6, mal = 4) => [[ab, ms, `${leib(n)} r ${Array.from({ length: mal }, (_, i) => i % 2 ? -g : g).join(' ')}`]],
  zuck: (n, ab = 0, weg = 26) => [[ab, 900, `${leib(n)} x ${-weg * vz(n)} ${-weg * vz(n)} ${-weg * .8 * vz(n)} y ${-weg * .7} 0 0`], [ab, 900, `${K2(n)} r ${-9 * vz(n)} ${-9 * vz(n)} -4`]],
  staun: (n, ab = 0, ms = 1300) => [[ab, ms, `${K2(n)} r ${[-7, -9, -9, -7].map((v) => v * vz(n)).join(' ')} y -4 -5 -5 -3`]],
  jubel: (n, ab = 0) => [...R.huepf(n, ab, 46), ...R.huepf(n, ab + 620, 34, 560), ...R.hebe(n, ab, 1250, 44, 2)],
};
export function greif(m, seite, [hx, hy], halten = 5) {
  const N = seite === 'nah' ? 'N' : 'F', S = m['schulter' + N], E = m['ellbogen' + N], H = m['hand' + N], w = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), l1 = Math.hypot(E[0] - S[0], E[1] - S[1]), l2 = Math.hypot(H[0] - E[0], H[1] - E[1]), d = Math.min(l1 + l2 - .5, Math.max(Math.abs(l1 - l2) + .5, Math.hypot(hx - S[0], hy - S[1]))), z = w(S, [hx, hy]), b = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), aussen = S[0] < m.hals[0] ? -1 : 1;
  const lage = [z + b, z - b].map((a) => ({ a, x: S[0] + l1 * Math.cos(a), y: S[1] + l1 * Math.sin(a) })).sort((p, q) => aussen * (q.x - p.x) || q.y - p.y)[0], u = Math.atan2(S[1] + d * Math.sin(z) - lage.y, S[0] + d * Math.cos(z) - lage.x), g = (r) => { let v = r * 180 / Math.PI; while (v > 180) v -= 360; while (v < -180) v += 360; return v; };
  const o = g(lage.a - w(S, E)), v = g(u - w(E, H) - (lage.a - w(S, E))), wied = (q) => Array(halten).fill(q.toFixed(1)).join(' ');
  return `oberarm-${seite} r ${wied(o)}; unterarm-${seite} r ${wied(v)}`;
}
