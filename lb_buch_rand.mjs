const T = '#3a2a1e', r1 = (x) => Math.round(x * 10) / 10;
const p = (d, f = 'none', s = T, w = 2) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const frei = (d, s, w) => `<path d="${d}" class="f" fill="none" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const k = (x, y, r, f, s = T, w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const e = (x, y, a, b, f, d = 0, s = T, w = 2) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}" transform="rotate(${d} ${x} ${y})"/>`;
const schatten = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#6b4a2a" opacity=".16"/>`;
const rund7 = (r) => [...Array(7)].map((_, i) => { const a = i * 2 * Math.PI / 7, x = r1(r * Math.cos(a)), y = r1(r * Math.sin(a)); return e(x, y, 7.5, 5, '#fffdf4', r1(a * 57.3), T, 1.8); }).join('');
const M = {
  kirsche: schatten(2, 19, 19, 4) + p('M-8 6 Q-4 -10 7 -17 Q8 -4 9 8', 'none', '#6f8f4e', 2.6) + p('M7 -17 Q-4 -22 -10 -15 Q0 -11 7 -17 Z', '#8bb469') + k(-9, 9, 8, '#c8455a') + k(9, 11, 8, '#d85a6a') + p('M-12 7 Q-11 4 -8 4 M6 9 Q7 6 10 6', 'none', '#ffe3e3', 2),
  einekirsche: schatten(1, 11, 11, 3) + p('M1 -8 Q3 -17 11 -20', 'none', '#6f8f4e', 2.6) + k(0, 1, 9.5, '#c8455a') + p('M-4 -1 Q-3 -5 1 -5', 'none', '#ffe3e3', 2.2),
  schoko: schatten(1, 9, 13, 3) + p('M-12 4 L-6 -8 L9 -6 L12 5 L2 9 Z', '#6b3f26') + p('M-6 -8 L-3 1 L2 9 M-3 1 L12 5', 'none', '#3a2013', 1.5),
  spur: `<g opacity=".8">` + e(0, 6, 9, 11, '#a9c886', 0, '#6f9a4c', 2) + [[-11, -9, -26], [0, -13, 0], [11, -9, 26]].map(([x, y, d]) => p(`M${x - 4} ${y + 4} Q${x} ${y - 11} ${x + 4} ${y + 4} Z`, '#a9c886', '#6f9a4c', 2).replace('/>', ` transform="rotate(${d} ${x} ${y})"/>`)).join('') + '</g>',
  teller: schatten(0, 13, 46, 8) + e(0, 4, 44, 14, '#fffdf6') + e(0, 2, 29, 8, '#f3ece0', 0, '#c9b38a', 1.6),
  kruemel: k(0, 0, 2.6, '#d9a867', T, 1.4) + k(9, 3, 1.9, '#d9a867', T, 1.2) + k(-6, 4, 1.6, '#6b3f26', T, 1),
  gabel: p('M0 24 V-2 M-6 -22 V-10 Q-6 -2 0 -2 Q6 -2 6 -10 V-22 M0 -22 V-8', 'none', T, 5) + p('M0 24 V-2 M-6 -22 V-10 Q-6 -2 0 -2 Q6 -2 6 -10 V-22 M0 -22 V-8', 'none', '#cfd6da', 2.4),
  hut: schatten(0, 25, 24, 4) + p('M-20 22 L2 -26 L20 22 Q0 30 -20 22 Z', '#6fb1dd') + p('M-13 8 Q2 14 15 9 M-7 -7 Q2 -3 9 -6', 'none', '#fff', 5) + p('M-20 22 L2 -26 L20 22 Q0 30 -20 22 Z') + k(2, -28, 6.5, '#f5cf5a'),
  konfetti: frei('M-20 -6 l7 -3 M-4 -14 l3 7 M14 -10 l7 4 M22 8 l-5 6 M4 12 l7 1 M-16 12 l5 -5', '#d9705c', 4) + frei('M-10 2 l5 4 M10 0 l2 -7', '#6fb1dd', 4) + k(-1, 2, 2.6, '#f5cf5a', 'none', 0) + k(18, -1, 2.6, '#8bb469', 'none', 0),
  stueck: schatten(0, 25, 34, 5) + p('M-32 6 L24 -10 L30 4 V22 L-32 22 Z', '#f0c987') + p('M-32 6 L24 -10 L30 4 L-32 8 Z', '#fffaf0') + p('M-32 14 H30', 'none', '#fffaf0', 5) + p('M-32 14 H30', 'none', '#c8455a', 2.6) + p('M-32 7 Q-27 13 -22 7 Q-16 14 -10 7 Q-4 14 2 7 Q9 14 15 6 Q23 12 30 4', '#fffaf0', T, 2) + p('M-32 6 L24 -10 L30 4 V22 L-32 22 Z') + p('M13 -13 Q15 -22 23 -24', 'none', '#6f8f4e', 2.4) + k(12, -8, 7, '#c8455a') + p('M9 -9 Q10 -12 13 -12', 'none', '#ffe3e3', 2),
  drache: p('M-30 20 Q-34 -4 -16 -10 L-20 -24 L-8 -14 L-2 -28 L6 -14 Q22 -14 32 -2 Q38 6 30 11 Q14 14 8 12 Q8 20 4 24 Z', '#7fb35a') + p('M-16 -10 L-20 -24 L-8 -14 M-8 -14 L-2 -28 L6 -14', '#f6e3a8') + p('M-6 24 Q-2 14 8 12', 'none', T, 2) + e(4, -3, 5, 6, '#fff') + k(5.5, -2, 2.2, T, T, 0) + k(28, 2, 1.6, T, T, 0) + p('M12 7 Q20 11 28 7', 'none', T, 2),
  kuchen: p('M-26 0 V16 Q0 26 26 16 V0 Z', '#f0c987') + p('M-26 8 Q0 18 26 8', 'none', '#c8455a', 3.6) + p('M-28 0 Q-28 -13 0 -13 Q28 -13 28 0 Q24 7 19 1 Q13 9 7 3 Q0 10 -6 3 Q-13 9 -18 2 Q-24 7 -28 0 Z', '#fffaf0') + k(-12, -13, 4.6, '#c8455a') + k(2, -16, 4.6, '#c8455a') + k(15, -12, 4.6, '#c8455a'),
  matsch: p('M-24 4 Q-26 -7 -13 -7 Q-8 -14 2 -9 Q15 -14 19 -4 Q29 0 21 8 Q8 15 -6 11 Q-21 14 -24 4 Z', '#8a5a38') + p('M-12 0 Q-5 -4 2 0', 'none', '#b98a62', 2.4) + k(33, -8, 3.4, '#8a5a38') + k(-34, -6, 2.6, '#8a5a38') + k(28, -19, 2.4, '#8a5a38'),
  flamme: p('M0 26 C-22 24 -22 4 -9 -8 C-9 0 -4 2 -2 -2 C2 -12 -4 -20 2 -30 C6 -18 22 -8 19 9 C17 21 10 26 0 26 Z', '#ef8b3a') + p('M1 25 C-11 23 -9 10 0 0 C2 8 11 8 9 17 C8 23 5 25 1 25 Z', '#f9d667', 'none', 0),
  funke: p('M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z', '#f6c445', T, 1.4),
  feder: p('M-26 16 Q-14 -12 24 -18 Q20 8 -14 14 Z', '#a9754a') + p('M-30 20 Q-6 6 22 -16', 'none', T, 2) + p('M-6 8 L-10 -2 M4 2 L1 -8 M-2 6 L8 8 M8 -2 L16 1', 'none', '#7a4f2e', 1.8),
  wolke: p('M-24 10 Q-34 8 -29 -2 Q-26 -11 -16 -8 Q-11 -20 2 -15 Q14 -20 18 -8 Q31 -8 28 3 Q26 11 16 10 Z', '#fffdf6'),
  mond: p('M5 -17 A17 17 0 1 0 14 10 A14 14 0 0 1 5 -17 Z', '#fbe39a') + p('M-9 1 Q-7 3 -5 1 M-9 8 Q-5 11 -1 9', 'none', T, 1.6),
  stern: p([...Array(10)].map((_, i) => { const r = i % 2 ? 5.5 : 13, a = (i - 2.5) * Math.PI / 5; return (i ? 'L' : 'M') + r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a)); }).join('') + 'Z', '#fbe39a'),
  note: p('M-6 14 V-16 L13 -20 V9', 'none', T, 3) + p('M-6 -14 L13 -18', 'none', T, 6) + e(-11, 15, 7, 5.2, '#86ad5c', -18) + e(8, 10, 7, 5.2, '#86ad5c', -18),
  noterot: p('M4 14 V-18 Q6 -8 15 -6', 'none', T, 3) + e(-1.5, 15, 7, 5.2, '#e0705c', -18),
  noteblau: p('M4 14 V-18 Q6 -8 15 -6', 'none', T, 3) + e(-1.5, 15, 7, 5.2, '#6fa9cf', -18),
  notegelb: p('M4 14 V-18 Q6 -8 15 -6', 'none', T, 3) + e(-1.5, 15, 7, 5.2, '#f2bf45', -18),
  schale: schatten(0, 24, 30, 5) + [[-18, -4], [-8, -9], [3, -10], [13, -6]].map(([x, y]) => p(`M${x - 8} 4 Q${x - 6} ${y - 8} ${x + 3} ${y - 4} Q${x + 10} ${y} ${x + 7} 5`, 'none', '#c98f2b', 5) + p(`M${x - 8} 4 Q${x - 6} ${y - 8} ${x + 3} ${y - 4} Q${x + 10} ${y} ${x + 7} 5`, 'none', '#f7d272', 2.6)).join('') + p('M-32 2 H32 Q30 24 10 24 H-10 Q-30 24 -32 2 Z', '#5fb8c4') + p('M-24 9 Q-20 17 -12 19', 'none', '#e4f6f8', 2.6),
  nudel: p('M-16 4 Q-10 -10 -3 0 T12 -2 T20 6', 'none', '#c98f2b', 6) + p('M-16 4 Q-10 -10 -3 0 T12 -2 T20 6', 'none', '#f7d272', 3.2),
  staub: p('M-16 7 Q-23 5 -18 -2 Q-14 -8 -7 -4 Q-2 -11 5 -5 Q13 -7 13 1 Q14 7 7 7 Z', '#e8d9bd', '#8f7d5e', 2),
  schuh: `<g opacity=".85">` + p('M-7 -14 Q0 -20 7 -14 Q9 -6 6 2 H-6 Q-9 -6 -7 -14 Z', '#a98566', '#6f523a', 1.8) + p('M-5 6 H5 Q7 15 0 16 Q-7 15 -5 6 Z', '#a98566', '#6f523a', 1.8) + '</g>',
  schraube: schatten(2, 20, 12, 3) + `<g transform="rotate(34)">` + p('M-4 -7 H4 V13 L0 19 L-4 13 Z', '#9cc3dc') + p('M-4 -1 L4 2 M-4 5 L4 8 M-4 11 L3 13', 'none', T, 1.5) + p('M-11 -14 Q0 -21 11 -14 V-7 H-11 Z', '#6fa3c4') + p('M-4 -14 L4 -11', 'none', T, 2) + '</g>',
  kissen: schatten(0, 24, 30, 5) + p('M-28 -18 Q0 -12 28 -18 Q22 2 28 22 Q0 16 -28 22 Q-22 2 -28 -18 Z', '#f0a3a0') + p('M-15 -6 L-9 0 M9 4 L15 10 M8 -8 L14 -4 M-14 10 L-8 8', 'none', '#fbe0dc', 3),
  popcorn: schatten(0, 11, 11, 3) + p('M-10 6 Q-17 0 -10 -5 Q-11 -14 -2 -12 Q5 -17 9 -9 Q17 -6 12 2 Q13 10 4 9 Q-3 13 -10 6 Z', '#fff7dc') + p('M-3 -3 Q1 1 5 -2 M0 3 L1 0', 'none', '#e0a93f', 2.4),
  tafel: schatten(0, 24, 36, 5) + p('M-32 -16 H20 Q18 -8 25 -7 Q24 0 32 1 V20 H-32 Z', '#7a4a2d') + p('M-32 2 H31 M-14 -16 V20 M4 -16 V20', 'none', '#4f2d19', 2) + p('M-32 -4 L-6 -2 L-10 6 L-2 12 L-6 22 H-34 Z', '#e8c65a') + p('M-32 6 H-12', 'none', '#fff3c4', 3),
  loeffel: p('M-2 -4 L-4 26 H4 L2 -4 Z', '#d9a867') + e(0, -14, 8, 11, '#e6bd82'),
  blume: rund7(11) + k(0, 0, 6, '#f2bf45'),
  halm: p('M-10 14 Q-12 -4 -18 -10 Q-8 -6 -5 13 Q-5 -10 0 -18 Q4 -8 3 13 Q8 -4 17 -9 Q10 2 9 14 Z', '#86b84f', '#4f7a2c', 1.8),
  kaefer: schatten(0, 10, 13, 3) + e(0, 0, 13, 10, '#d9584c') + p('M0 -10 V10', 'none', T, 2) + k(12, -1, 5.5, T, T, 0) + k(-5, -4, 2, T, T, 0) + k(-6, 4, 2, T, T, 0) + k(5, 5, 2, T, T, 0) + k(4, -5, 2, T, T, 0) + p('M15 -5 L20 -10 M17 -2 L23 -4', 'none', T, 1.6),
  hupe: p('M-30 -6 H4 L26 -19 V17 L4 6 H-30 Z', '#f0c04a') + e(26, -1, 5, 18, '#c98f2b') + k(-36, 0, 10, '#d9584c') + p('M-20 -2 H0', 'none', '#fff0bd', 2.6),
  schall: frei('M-6 -12 Q3 0 -6 12 M5 -19 Q18 0 5 19 M17 -26 Q34 0 17 26', '#d9705c', 4),
  tropfen: p('M0 -16 C8 -4 12 2 12 7 A12 11 0 0 1 -12 7 C-12 2 -8 -4 0 -16 Z', '#8fc4de') + p('M-6 7 Q-6 12 -1 13', 'none', '#f4fbff', 2.4),
  pfuetze: p('M-40 2 Q-38 -8 -18 -7 Q0 -13 18 -8 Q40 -8 41 2 Q36 12 8 11 Q-32 13 -40 2 Z', '#8fc4de') + p('M-22 0 Q-6 -5 10 0', 'none', '#e8f6fd', 2.6),
  krach: p([...Array(22)].map((_, i) => { const r = i % 2 ? 17 : 33 - (i % 4) * 2, a = i * Math.PI / 11; return (i ? 'L' : 'M') + r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a)); }).join('') + 'Z', '#f9d667') + p([...Array(18)].map((_, i) => { const r = i % 2 ? 8 : 16, a = i * Math.PI / 9 + .2; return (i ? 'L' : 'M') + r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a)); }).join('') + 'Z', '#fff7dc', '#ef8b3a', 2),
  schnecke: schatten(0, 17, 28, 4) + p('M-24 14 H20 Q30 13 29 1 Q28 -8 22 -7 Q17 -5 18 3 Q16 8 6 7 Z', '#e8c79a') + k(-4, -1, 15, '#c98a5a') + p('M-4 -1 Q0 -5 3 0 Q4 7 -4 8 Q-14 7 -13 -3 Q-10 -12 0 -11', 'none', '#7a4a2d', 2.6) + p('M23 -7 L21 -16 M27 -5 L30 -14', 'none', T, 2) + k(21, -17, 2, T, T, 0) + k(30, -15, 2, T, T, 0) + p('M23 4 Q26 6 28 3', 'none', T, 1.6),
  topf: schatten(0, 25, 34, 5) + p('M-28 -10 H28 V16 Q28 24 18 24 H-18 Q-28 24 -28 16 Z', '#a9b4ba') + e(0, -10, 28, 7, '#dfe6e9') + p('M-28 2 H-36 V8 H-28 M28 2 H36 V8 H28', 'none', T, 3) + p('M-20 4 V14', 'none', '#eef3f5', 3),
  serviette: schatten(0, 18, 32, 5) + p('M-32 6 L-8 -14 L32 -4 L8 18 Z', '#fffaf0') + p('M-20 -4 L20 7 M-14 -9 L26 1 M-26 1 L14 12 M4 -11 L-20 9 M18 -8 L-6 14', 'none', '#e58b84', 2),
  holz: schatten(0, 21, 36, 5) + [[-16, 10], [16, 10], [0, -8]].map(([x, y]) => p(`M${x - 14} ${y - 9} H${x + 12} V${y + 9} H${x - 14} Z`, '#a9744a') + e(x + 12, y, 6, 9, '#ecc890') + e(x + 12, y, 2.6, 4, 'none', 0, '#a9744a', 1.6) + p(`M${x - 9} ${y - 3} H${x + 1} M${x - 11} ${y + 3} H${x - 3}`, 'none', '#7a4f2e', 1.6)).join(''),
  seerose: e(0, 6, 34, 12, '#7fb35a') + p('M0 6 L22 14 L30 9 Z', '#8fc4de', 'none', 0) + p('M0 6 L-20 1 M0 6 L-8 15 M0 6 L10 -4', 'none', '#4f7a2c', 1.6) + p('M-16 0 Q-14 -14 -8 -12 Q-4 -22 0 -14 Q6 -20 7 -10 Q14 -10 10 0 Q-2 6 -16 0 Z', '#f6b8c4') + p('M-6 -2 Q-3 -9 -1 -2 Q3 -9 5 -2', 'none', '#c8687e', 1.6),
  filzhut: schatten(0, 19, 38, 5) + e(0, 12, 38, 9, '#5f8a4b') + p('M-22 12 Q-24 -14 -9 -14 Q0 -8 9 -14 Q24 -14 22 12 Q0 18 -22 12 Z', '#6f9a4c') + p('M-22 6 Q0 13 22 6', 'none', '#7a4a2d', 6) + p('M14 4 Q14 -14 28 -24 Q30 -6 18 5 Z', '#f3e3c4') + p('M15 4 L26 -19', 'none', '#c8455a', 2),
  pfote: `<g opacity=".85">` + e(0, 7, 10.5, 8.6, '#c58a56', 0, '#7a4f2e') + [[-13, -3, -24], [-5, -11, -8], [5, -11, 8], [13, -3, 24]].map(([x, y, d]) => e(x, y, 4.3, 5.8, '#c58a56', d, '#7a4f2e')).join('') + '</g>',
  tuecher: schatten(0, 27, 34, 5) + ['#f29ab0', '#f7d272', '#9ccb8a', '#8fbfe6'].map((f, i) => p(`M-28 ${-18 + i * 11} H24 Q32 ${-18 + i * 11} 32 ${-12.5 + i * 11} Q32 ${-7 + i * 11} 24 ${-7 + i * 11} H-28 Q-33 ${-12.5 + i * 11} -28 ${-18 + i * 11} Z`, f)).join(''),
  eisen: schatten(0, 18, 36, 4) + p('M-32 16 Q-30 -4 -2 -6 H26 V16 Z', '#8fc0da') + p('M-34 16 H28 V21 H-34 Z', '#dfe6e9') + p('M-6 -7 Q-6 -22 6 -22 H22 Q29 -22 27 -7', 'none', T, 9) + p('M-6 -7 Q-6 -22 6 -22 H22 Q29 -22 27 -7', 'none', '#e0705c', 5) + k(8, 5, 4, '#fff7dc'),
  dampf: frei('M-8 14 Q-14 6 -8 0 T-8 -14 M6 14 Q0 6 6 0 T6 -14', '#b9c6cc', 4),
  kaese: schatten(0, 21, 34, 5) + p('M-30 2 L20 -18 Q28 -10 30 2 V20 H-30 Z', '#f5cc4d') + p('M-30 2 H30', 'none', T, 2) + e(-12, 11, 5, 4, '#dfa92c', 0, '#a97716', 1.6) + e(10, 9, 6, 4.6, '#dfa92c', 0, '#a97716', 1.6) + e(14, -6, 5, 3, '#dfa92c', 0, '#a97716', 1.6),
  glocke: p('M-6 -20 Q0 -28 6 -20', 'none', T, 3) + p('M-10 -18 H10 L18 14 Q0 20 -18 14 Z', '#e8b04e') + k(0, 20, 5, '#a9744a') + p('M-7 -10 L-11 8', 'none', '#fff0bd', 3),
  aufbuch: schatten(0, 21, 42, 5) + p('M0 -10 Q-18 -20 -40 -13 V15 Q-18 9 0 18 Q18 9 40 15 V-13 Q18 -20 0 -10 Z', '#fffaf0') + p('M0 -10 V18', 'none', T, 2) + p('M-32 -5 Q-20 -9 -8 -3 M-32 2 Q-20 -2 -8 4 M-32 9 Q-22 5 -12 9', 'none', '#b9a88c', 2) + e(20, 0, 11, 8, '#c5dfa8', 0, '#6f9a4c', 1.6) + k(24, -3, 3, '#f2bf45', 'none', 0),
  brief: schatten(0, 19, 28, 4) + p('M-27 -16 H27 V17 H-27 Z', '#fff6df') + p('M-27 -16 L0 5 L27 -16 M-27 17 L-8 1 M27 17 L8 1', 'none', T, 1.8) + k(0, 5, 6, '#d9584c'),
  blattpapier: schatten(0, 31, 24, 4) + p('M-22 -30 H22 V22 L-22 30 Z', '#fffaf0') + p('M-22 14 L22 7 V22 L-22 30 Z', '#eadfc6') + p('M-14 -20 H14 M-14 -11 H10 M-14 -2 H13', 'none', '#9c8d72', 2.4),
  wuerfel: schatten(0, 20, 20, 4) + p('M-16 -10 L2 -17 L18 -8 V12 L0 20 L-16 11 Z', '#fffdf6') + p('M-16 -10 L0 -1 L18 -8 M0 -1 V20', 'none', T, 1.8) + k(-8, 6, 2.4, T, T, 0) + k(5, 2, 2, T, T, 0) + k(13, 9, 2, T, T, 0) + k(9, 6, 2, T, T, 0) + e(1, -9, 3, 1.8, T, 0, T, 0),
  hammer: `<g transform="rotate(38)">` + p('M-4 -10 H4 V30 H-4 Z', '#d9a867') + p('M-18 -22 H12 Q20 -20 22 -12 L12 -9 H-18 Z', '#9aa7ae') + p('M-13 -18 H4', 'none', '#e8eef1', 2.4) + '</g>',
  nagel: schatten(0, 14, 7, 2) + `<g transform="rotate(16)">` + p('M-2 -12 H2 V10 L0 15 L-2 10 Z', '#b9c6cc') + p('M-7 -14 H7', 'none', T, 4) + '</g>',
  strohhut: schatten(0, 17, 38, 5) + e(0, 9, 38, 10, '#f0cd7c') + p('M-20 8 Q-20 -18 0 -18 Q20 -18 20 8 Q0 14 -20 8 Z', '#f5da98') + p('M-20 3 Q0 10 20 3', 'none', '#d9584c', 6) + `<g transform="translate(17 3) scale(.6)">` + rund7(11) + k(0, 0, 6, '#f2bf45') + '</g>',
  buch: schatten(0, 25, 27, 4) + p('M-24 -24 H18 Q24 -24 24 -18 V20 Q24 25 18 25 H-24 Z', '#f6e8d2') + p('M-24 -24 H-16 V25 H-24 Z', '#c8455a') + `<g transform="translate(4 1) scale(.56)">` + p('M-26 0 V16 Q0 26 26 16 V0 Z', '#f0c987', T, 3) + p('M-28 0 Q-28 -13 0 -13 Q28 -13 28 0 Q24 7 19 1 Q13 9 7 3 Q0 10 -6 3 Q-13 9 -18 2 Q-24 7 -28 0 Z', '#fffaf0', T, 3) + k(-12, -13, 5, '#c8455a') + k(2, -16, 5, '#c8455a') + k(15, -12, 5, '#c8455a') + '</g>',
  rabenfeder: p('M-26 16 Q-14 -12 24 -18 Q20 8 -14 14 Z', '#4a4e5a') + p('M-30 20 Q-6 6 22 -16', 'none', T, 2) + p('M-6 8 L-10 -2 M4 2 L1 -8 M-2 6 L8 8 M8 -2 L16 1', 'none', '#8d94a6', 1.8),
  moewenfeder: p('M-26 16 Q-14 -12 24 -18 Q20 8 -14 14 Z', '#fbfbf7') + p('M8 -13 Q18 -17 24 -18 Q23 -8 17 0 Z', '#9aa7ae', 'none', 0) + p('M-26 16 Q-14 -12 24 -18 Q20 8 -14 14 Z') + p('M-30 20 Q-6 6 22 -16', 'none', T, 2) + p('M-6 8 L-10 -2 M4 2 L1 -8 M-2 6 L8 8', 'none', '#b9c6cc', 1.8),
  stein: schatten(1, 16, 28, 5) + p('M-26 6 Q-27 -13 -6 -16 Q18 -19 26 -2 Q29 13 8 16 Q-20 19 -26 6 Z', '#a9a6a0') + p('M-15 -5 Q-10 -11 -2 -11', 'none', '#dedbd5', 3) + k(8, 4, 1.6, '#7d7a74', 'none', 0) + k(-4, 7, 1.4, '#7d7a74', 'none', 0) + k(14, -4, 1.3, '#7d7a74', 'none', 0),
  delfin: p('M-34 8 Q-26 -16 0 -17 L6 -28 Q12 -22 12 -14 Q28 -8 34 8 Q42 10 44 20 Q36 18 32 17 Q29 24 21 25 Q22 17 25 13 Q8 0 -14 9 L-18 17 Q-24 14 -23 11 Q-30 15 -39 14 Q-41 10 -34 8 Z', '#8fa9ba') + p('M-34 10 Q-18 12 -6 2 Q-14 8 -23 11 Q-30 15 -39 14 Z', '#eef4f7', 'none', 0) + p('M-34 8 Q-26 -16 0 -17 L6 -28 Q12 -22 12 -14 Q28 -8 34 8 Q42 10 44 20 Q36 18 32 17 Q29 24 21 25 Q22 17 25 13 Q8 0 -14 9 L-18 17 Q-24 14 -23 11 Q-30 15 -39 14 Q-41 10 -34 8 Z') + k(-22, 0, 2.2, T, T, 0),
  wellen: frei('M-70 6 Q-58 -8 -46 4 Q-34 -8 -22 4 Q-10 -8 2 4 Q14 -8 26 4 Q38 -8 50 4 Q60 -6 70 6', '#6fa9cf', 4.4) + frei('M-48 18 Q-38 8 -28 17 Q-18 8 -8 17 Q2 8 12 17 Q22 8 32 17', '#a8cfe3', 4),
  turm: schatten(0, 41, 24, 4) + p('M-12 -18 H12 L18 40 H-18 Z', '#fffdf6') + p('M-13.4 -4 H13.4 L15 10 H-15 Z M-16.6 25 H16.6 L18 40 H-18 Z', '#d9584c', 'none', 0) + p('M-12 -18 H12 L18 40 H-18 Z') + p('M-9 -34 H9 V-18 H-9 Z', '#fbe39a') + p('M-12 -34 L0 -45 L12 -34 Z', '#d9584c') + p('M-16 -18 H16', 'none', T, 3.4),
  strahl: `<defs><linearGradient id="s"><stop offset="0" stop-color="#f9d667" stop-opacity=".85"/><stop offset="1" stop-color="#f9d667" stop-opacity="0"/></linearGradient></defs><path d="M4 -7 L190 -46 V46 L4 7 Z" fill="url(#s)"/>`,
  stift: `<g transform="rotate(35)">` + p('M-5 -30 H5 V16 L0 30 L-5 16 Z', '#f0c04a') + p('M-5 16 L0 30 L5 16 Z', '#f3dcb4') + p('M-1.8 25 L0 30 L1.8 25 Z', T, T, 1.6) + p('M-5 -30 H5 V-22 H-5 Z', '#e58b84') + p('M0 -21 V14', 'none', '#c98f2b', 1.6) + '</g>',
  zauberstab: `<g transform="rotate(48)">` + p('M-3 -14 H3 V34 H-3 Z', '#4a4e5a') + p('M-3 28 H3 V34 H-3 Z M-3 -14 H3 V-8 H-3 Z', '#fffdf6') + '</g>',
  ravioli: schatten(0, 15, 17, 3) + p('M-16 -13 L-11 -15 L-6 -13 L0 -15 L6 -13 L11 -15 L16 -13 L18 -7 L16 0 L18 7 L16 13 L10 15 L5 13 L0 15 L-5 13 L-10 15 L-16 13 L-18 7 L-16 0 L-18 -7 Z', '#f7de9c') + e(0, 0, 9, 7.6, '#fbeabc', 0, '#c98f2b', 1.8),
  angebissen: schatten(0, 24, 34, 5) + p('M-26 0 V16 Q-6 24 8 21 Q4 14 12 11 Q10 4 18 1 Z', '#f0c987') + p('M-26 8 Q-8 16 8 14', 'none', '#c8455a', 3.6) + p('M-28 0 Q-28 -13 0 -13 Q22 -13 26 -5 Q18 -4 18 2 Q12 7 7 3 Q0 10 -6 3 Q-13 9 -18 2 Q-24 7 -28 0 Z', '#fffaf0') + k(-12, -13, 4.6, '#c8455a') + k(2, -16, 4.6, '#c8455a') + k(26, 20, 2.4, '#d9a867', T, 1.3) + k(33, 16, 1.8, '#d9a867', T, 1.2),
  blase: (inhalt, links) => p(links ? 'M-46 -30 H46 Q58 -30 58 -18 V16 Q58 28 46 28 H-18 L-40 46 L-36 28 H-46 Q-58 28 -58 16 V-18 Q-58 -30 -46 -30 Z' : 'M-46 -30 H46 Q58 -30 58 -18 V16 Q58 28 46 28 H36 L40 46 L18 28 H-46 Q-58 28 -58 16 V-18 Q-58 -30 -46 -30 Z', '#fffdf6') + inhalt
};
const setz = ([n, x, y, s = 1, d = 0]) => (n[0] === '<' ? n : `<g transform="translate(${x} ${y}) rotate(${d}) scale(${s})">${M[n]}</g>`);
const halme = (l) => l.map(([x, y, w, h, b = 0]) => p(`M${x} ${y} q${w / 2} ${h + b} ${w} ${h}`, 'none', b > 4 ? '#f3c04a' : '#dd9a2c', 3.4)).join('');
const wimpel = (x0, x1, y, h, n) => { const f = ['#e8b04e', '#d9705c', '#7fb0c9', '#8bb469'], q = (t) => [x0 + (x1 - x0) * t, y + h * 4 * t * (1 - t)]; let s = p(`M${x0} ${y} Q${(x0 + x1) / 2} ${y + 2 * h} ${x1} ${y}`, 'none', T, 2.4); for (let i = 0; i < n; i++) { const [a, b] = q((i + .22) / n), [c, d] = q((i + .78) / n); s += p(`M${r1(a)} ${r1(b)} L${r1(c)} ${r1(d)} L${r1((a + c) / 2)} ${r1((b + d) / 2 + 34)} Z`, f[i % 4]); } return s; };
const doppel = (d, a, b, w) => p(d, 'none', T, w + 3.6) + p(d, 'none', a, w) + `<path d="${d}" fill="none" stroke="${b}" stroke-width="${w * .5}" stroke-dasharray="4 9" stroke-linecap="round"/>`;

const in_blase = (m, x, y, links, s = 1.25, g = 1) => [`<g transform="translate(${x} ${y}) scale(${s})">${M.blase(`<g transform="scale(${g})">${M[m]}</g>`, links)}</g>`];
const flug = (d) => [`<path d="${d}" class="f" fill="none" stroke="#a8987c" stroke-width="3.2" stroke-dasharray="2 11" stroke-linecap="round"/>`];
const kruemelweg = (pkt, n = 5) => { let z = 7, s = ''; const w = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (let i = 0; i < pkt.length - 1; i++) for (let j = 0; j < n; j++) { const q = j / n, x = pkt[i][0] + (pkt[i + 1][0] - pkt[i][0]) * q + (w() - .5) * 12, y = pkt[i][1] + (pkt[i + 1][1] - pkt[i][1]) * q + (w() - .5) * 14; s += k(r1(x), r1(y), r1(3 + w() * 3.4), w() > .25 ? '#d9a867' : '#8a5a38', T, 1.4); } return [`<g>${s}</g>`]; };
const nudelbahn = (d) => [p(d, 'none', '#c98f2b', 9) + p(d, 'none', '#f7d272', 5)];

export const RAND = {
  b0a: [
    { lage: 'oben', kante: 'gras', r: [['noterot', 256, 104, 2.6, -8]] },
    { lage: 'oben', kante: 'gras', r: [['noterot', 196, 108, 2.5, -10], ['noteblau', 322, 96, 2.5, 10]] },
    { lage: 'oben', kante: 'gras', r: [['noterot', 146, 112, 2.4, -10], ['noteblau', 262, 88, 2.4, 8], ['notegelb', 378, 114, 2.4, -6]] },
    { lage: 'oben', kante: 'gras', r: [['schale', 262, 106, 2.5]] },
    { lage: 'oben', kante: 'gras', r: [nudelbahn('M520 58 Q470 20 420 62 T320 72 T220 92 T120 104 T0 122'), ['staub', 404, 146, 1.5], ['staub', 300, 160, 1.1]], l: [nudelbahn('M520 22 Q470 63 430 40 T350 50')] },
    { lage: 'oben', kante: 'gras', r: [nudelbahn('M30 128 Q90 84 150 124 T270 124 T390 124 T496 118'), ['noterot', 92, 72, 2, -10], ['noteblau', 206, 90, 2, 8], ['notegelb', 318, 72, 2, -6], ['note', 430, 90, 1.9, 6]] }
  ],
  b0b: [
    { lage: 'oben', kante: 'gras', blick: 'tief', r: [['schuh', 430, 44, 1.5, -112], ['schuh', 346, 86, 1.5, -100], ['schuh', 256, 76, 1.5, -86], ['schuh', 164, 116, 1.5, -104], ['schuh', 74, 110, 1.5, -92]], l: [['schuh', 498, 52, 1.5, -108], ['schuh', 412, 50, 1.5, -88]] },
    { lage: 'oben', kante: 'pinsel', r: [['kissen', 224, 104, 2.2, -8], ['schraube', 366, 122, 1.8]] },
    { lage: 'unten', kante: 'pinsel', blick: 'tief', r: [['popcorn', 150, 126, 1.7, -20], ['popcorn', 214, 70, 2], ['popcorn', 296, 118, 1.8, 40], ['popcorn', 352, 56, 1.5, -30], ['popcorn', 416, 112, 1.9, 15]] },
    { lage: 'oben', kante: 'gras', r: [['schuh', 414, 46, 1.5, -118], ['schuh', 338, 98, 1.5, -104], ['schuh', 244, 92, 1.5, -84], ['schuh', 160, 134, 1.5, -102], ['schraube', 84, 116, 1.6, -20]] },
    { lage: 'oben', kante: 'pinsel', r: [['loeffel', 170, 104, 2, 68], ['schoko', 268, 112, 2, 6], ['schoko', 336, 132, 1.5, -26], ['schoko', 392, 112, 1.2, 30]] },
    { lage: 'oben', kante: 'gras', r: [['tafel', 262, 104, 2.3, -5]] }
  ],
  b0c: [
    { lage: 'oben', kante: 'gras', r: [['halm', 176, 124, 1.9], ['blume', 226, 104, 1.8], ['kaefer', 338, 120, 1.8, -8]] },
    { lage: 'oben', kante: 'gras', r: [[`<path d="M430 140 Q386 20 330 140 Q286 40 236 140 Q202 66 160 140" class="f" fill="none" stroke="#c98a5a" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round"/>`], ['staub', 432, 148, 1.6], ['staub', 332, 148, 1.8], ['staub', 236, 148, 1.6], ['staub', 158, 148, 1.3]] },
    { lage: 'oben', kante: 'gras', r: [['hupe', 236, 106, 2.3, -8], ['schall', 354, 88, 1.9, -8]] },
    { lage: 'oben', kante: 'gras', r: [['pfuetze', 262, 146, 2.3], ['tropfen', 178, 78, 1.6, -24], ['tropfen', 236, 46, 1.3, -8], ['tropfen', 300, 54, 1.7, 10], ['tropfen', 356, 90, 1.3, 26]] },
    { lage: 'oben', kante: 'gras', r: [['krach', 262, 102, 2.3], ['schraube', 382, 130, 1.5, 20], ['schraube', 150, 134, 1.2, -50]] },
    { lage: 'oben', kante: 'gras', r: [['schnecke', 262, 112, 2]] },
    { lage: 'oben', kante: 'gras', r: [['topf', 256, 118, 2], ['loeffel', 178, 72, 1.8, -52], ['loeffel', 344, 70, 1.8, 48], ['noterot', 118, 104, 1.6, -10], ['noteblau', 420, 108, 1.6, 10]] }
  ],
  b0d: [
    { lage: 'oben', kante: 'pinsel', r: [['serviette', 346, 88, 2], kruemelweg([[262, 112], [150, 96], [0, 132]], 7)], l: [kruemelweg([[520, 34], [390, 62]], 8)] },
    { lage: 'oben', kante: 'gras', r: [['halm', 330, 98, 2.6], ['blume', 398, 114, 1.4], kruemelweg([[520, 154], [380, 158], [220, 142], [0, 112]], 6)], l: [kruemelweg([[520, 14], [390, 52]], 8)] },
    { lage: 'oben', kante: 'gras', blick: 'hoch', r: [['holz', 318, 84, 2.1], kruemelweg([[520, 128], [430, 158], [210, 156], [0, 116]], 6)], l: [kruemelweg([[520, 18], [390, 56]], 8)] },
    { lage: 'oben', kante: 'gras', r: [['seerose', 320, 86, 2.1], ['tropfen', 420, 60, 1, 14], kruemelweg([[520, 140], [360, 160], [190, 140], [0, 120]], 6)], l: [kruemelweg([[520, 22], [390, 58]], 8)] },
    { lage: 'oben', kante: 'gras', r: [['filzhut', 320, 88, 2.1, -6], kruemelweg([[520, 146], [370, 160], [190, 148], [0, 116]], 6)], l: [kruemelweg([[520, 18], [390, 54]], 8)] },
    { lage: 'oben', kante: 'gras', r: [[`<g transform="translate(270 92) scale(3.1)">${M.wolke}</g>`], ['stueck', 262, 90, 1.25], ['wolke', 164, 150, .7], ['wolke', 132, 174, .4]] },
    { lage: 'oben', kante: 'gras', r: [['stueck', 262, 98, 2], kruemelweg([[176, 150], [360, 152]], 9)] },
    { lage: 'oben', kante: 'gras', r: [['teller', 224, 104, 1.9], ['pfote', 366, 116, 1.5, 24], ['pfote', 426, 82, 1.5, 34]] }
  ],
  b0e: [
    { lage: 'unten', kante: 'pinsel', r: [['mond', 262, 104, 3], ['stern', 156, 74, 1.4, -10], ['stern', 366, 60, 1.6, 12], ['stern', 402, 142, 1], ['stern', 118, 148, .9, 14]] },
    { lage: 'oben', kante: 'pinsel', r: [['tuecher', 262, 98, 2.2]] },
    { lage: 'oben', kante: 'pinsel', r: [['eisen', 262, 118, 2.2], ['dampf', 154, 72, 1.5, -10], ['dampf', 384, 62, 1.2, 12]] },
    { lage: 'unten', kante: 'pinsel', blick: 'fuss', r: [['kaese', 262, 106, 2.3]] },
    { lage: 'oben', kante: 'pinsel', r: [['glocke', 262, 102, 2.2, -10], ['noteblau', 150, 112, 1.7, -8], ['notegelb', 376, 92, 1.7, 10]] },
    { lage: 'oben', kante: 'pinsel', r: [['aufbuch', 262, 106, 2.4]] },
    { lage: 'unten', kante: 'pinsel', r: [['wolke', 312, 84, 2.3], ['wolke', 200, 130, 1.3], ['wolke', 142, 166, .7], ['stern', 134, 74, 1.1, -12], ['stern', 430, 130, 1.2, 10]] }
  ],
  b2: [
    { lage: 'oben', kante: 'gras', r: [flug('M40 158 Q150 176 196 118 Q230 60 176 60 Q132 66 170 110 Q214 150 306 104'), ['brief', 366, 86, 1.8, -12]] },
    { lage: 'oben', kante: 'gras', blick: 'halb', r: [['wuerfel', 176, 106, 2], ['gabel', 278, 98, 2.2, 28], ['brief', 390, 118, 1.5, 8]] },
    { lage: 'oben', kante: 'gras', r: [['blattpapier', 262, 100, 2.4, -4]] },
    { lage: 'oben', kante: 'pinsel', r: [['hammer', 226, 96, 2], ['nagel', 334, 128, 1.7], ['nagel', 380, 112, 1.7, 24], ['nagel', 416, 142, 1.5, -40]] },
    { lage: 'oben', kante: 'gras', r: [['eisen', 192, 116, 1.8], ['dampf', 108, 76, 1.1, -8], ['strohhut', 366, 110, 1.8, 6]] },
    { lage: 'oben', kante: 'gras', blick: 'halb', r: [['kuchen', 158, 106, 2.2], ['buch', 372, 100, 2.1, 6]] },
    { lage: 'oben', kante: 'gras', r: [['buch', 262, 102, 2.4, -6], ['funke', 160, 74, 1.4], ['funke', 372, 66, 1.6, 20], ['funke', 388, 138, 1]] },
    { lage: 'oben', kante: 'gras', r: [['kuchen', 220, 106, 2.3], ['rabenfeder', 384, 118, 1.6, 12]] },
    { lage: 'oben', kante: 'gras', blick: 'halb', r: [['note', 420, 86, 2.7, 26], ['noterot', 314, 104, 2, -30], ['noteblau', 228, 116, 1.4, 34], ['notegelb', 164, 124, 1, -24], ['noterot', 116, 130, .7, 20]] },
    { lage: 'oben', papier: 'weiss', r: [['stein', 262, 116, 2], ['halm', 172, 132, 1.3], ['blume', 352, 132, 1.1]] },
    { lage: 'oben', kante: 'pinsel', r: [['mond', 372, 84, 2.4], ['stern', 288, 58, 1.2, 10], ['stern', 442, 140, .9], ['brief', 206, 122, 1.6, -8]] },
    { lage: 'oben', papier: 'traum', r: [['wolke', 262, 84, 2.6], ['wolke', 150, 130, 1.2], ['wolke', 104, 164, .6], ['strohhut', 398, 124, 1.4, 8]] }
  ],
  b3: [
    { lage: 'oben', kante: 'pinsel', r: [['moewenfeder', 366, 74, 1.7, 6], ['moewenfeder', 262, 128, 1.3, 50], ['kruemel', 166, 132, 2], ['kruemel', 124, 142, 1.5, 60]] },
    { lage: 'oben', kante: 'pinsel', r: [in_blase('delfin', 290, 72, true, 1.35, .82), ['stein', 172, 162, 1.5]] },
    { lage: 'oben', kante: 'pinsel', r: [['blattpapier', 262, 100, 2.3, 5]] },
    { lage: 'oben', kante: 'pinsel', r: [['strahl', 174, 54, 1.5], ['turm', 174, 104, 1.9], ['noterot', 306, 74, 1.5, -20], ['noteblau', 372, 108, 1.5, 24], ['notegelb', 438, 66, 1.5, -14]] },
    { lage: 'oben', kante: 'pinsel', r: [['stein', 262, 108, 2.4]] },
    { lage: 'oben', kante: 'pinsel', r: [['blattpapier', 212, 102, 2, -8], ['stift', 348, 100, 2]] },
    { lage: 'oben', kante: 'pinsel', r: [[frei('M60 132 Q76 92 92 128 T126 126 T160 128 Q178 92 194 130 T232 126 T268 130 Q290 100 302 128 T330 126', '#4a6f9c', 4.4)], ['stift', 368, 80, 2]] },
    { lage: 'oben', papier: 'brief', r: [['zauberstab', 212, 116, 2.1], ['stern', 288, 48, 1.8, 10], ['ravioli', 372, 108, 1.5, 12], ['ravioli', 430, 70, 1.2, -14], ['funke', 332, 40, 1.2]] },
    { lage: 'oben', papier: 'hell', r: [['filzhut', 150, 108, 1.7, -6], ['wuerfel', 278, 114, 1.6], ['gabel', 386, 102, 1.9, 24]] },
    { lage: 'oben', papier: 'brief', r: [['angebissen', 190, 106, 2.1], ['kaese', 370, 112, 1.6]] },
    { lage: 'oben', papier: 'abend', r: [['noterot', 122, 104, 1.9, -12], ['noteblau', 208, 82, 1.9, 10], ['notegelb', 296, 106, 1.9, -8], ['stueck', 408, 118, 1.3]] },
    { lage: 'oben', kante: 'pinsel', r: [['brief', 262, 104, 2.4, -6]] },
    { lage: 'oben', kante: 'pinsel', r: [flug('M150 150 Q230 176 264 112 Q286 58 240 62 Q206 70 236 108 Q276 150 352 92'), ['brief', 404, 72, 1.4, -14], ['hut', 104, 110, 1.6, -8]] },
    { lage: 'oben', kante: 'pinsel', r: [['delfin', 262, 78, 2], ['wellen', 262, 140, 2.2]] }
  ],
  b1: [
    { lage: 'oben', kante: 'heu', r: [[halme([[120, 150, 70, -16, 8], [190, 160, 90, -10], [300, 158, 80, -18, 9], [240, 168, 110, -4]])], ['kirsche', 178, 118, 1.7, -6], ['schoko', 262, 132, 1.5, 8], ['schoko', 318, 146, 1.1, -24], ['einekirsche', 366, 128, 1.4, 14]] },
    { lage: 'oben', kante: 'heu', r: [['spur', 420, 46, 1.25, -118], ['spur', 330, 92, 1.25, -100], ['spur', 236, 82, 1.25, -78], ['spur', 146, 126, 1.25, -104]], l: [['spur', 470, 66, 1.25, -84]] },
    { lage: 'oben', kante: 'heu', r: [['teller', 262, 104, 2.1], ['kruemel', 268, 104, 1.9], ['gabel', 398, 104, 1.7, 14]] },
    { lage: 'oben', alt: true, r: [['hut', 262, 104, 1.9, -9], ['konfetti', 160, 100, 1.5], ['konfetti', 366, 108, 1.5, 150]] },
    { lage: 'oben', kante: 'heu', blick: 'hoch', r: [[`<g transform="translate(170 92) scale(1.25)">${M.blase(`<g transform="translate(0 2) scale(.95)">${M.kuchen}</g>`, true)}</g>`], [`<g transform="translate(352 104) scale(1.25)">${M.blase(`<g transform="translate(-2 1) scale(.98)">${M.drache}</g>`, false)}</g>`]] },
    { lage: 'oben', alt: true, r: [['einekirsche', 438, 44, 1.35, 10], ['einekirsche', 330, 92, 1.5, -14], ['einekirsche', 206, 98, 1.5, 20], ['einekirsche', 88, 134, 1.6, -8]], l: [['einekirsche', 474, 48, 1.6, 16], ['einekirsche', 352, 76, 1.7, -12]] },
    { lage: 'oben', alt: true, r: [[doppel('M520 40 C430 20 400 96 300 84 S150 60 96 112 S40 150 0 128', '#d9a867', '#a9754a', 7)], ['matsch', 214, 138, 1.5, -6], ['matsch', 402, 128, 1.05, 12]], l: [[doppel('M520 28 C476 8 452 30 462 52 S430 92 398 74', '#d9a867', '#a9754a', 7)]] },
    { lage: 'oben', alt: true, r: [['flamme', 262, 104, 2, 4], ['funke', 178, 78, 1.5], ['funke', 346, 66, 1.8, 20], ['funke', 148, 134, 1, 12], ['funke', 384, 128, 1.2], ['funke', 318, 146, .8]] },
    { lage: 'oben', alt: true, r: [[wimpel(20, 500, 16, 22, 9)], ['stueck', 262, 140, 1.75]] },
    { lage: 'oben', kante: 'heu', blick: 'hoch', r: [['feder', 424, 52, 1.5, 8], ['feder', 318, 104, 1.45, 58], ['feder', 186, 140, 1.5, -22]] },
    { lage: 'unten', kante: 'pinsel', r: [['mond', 398, 78, 2.3], ['wolke', 232, 110, 1.7], ['wolke', 142, 152, 1], ['stern', 300, 44, 1.1, 10], ['stern', 470, 128, .8], ['stern', 96, 66, .9, -12]] }
  ]
};
const hell = (f) => { const h = f.length === 4 ? f.slice(1).split('').map((c) => parseInt(c + c, 16)) : [1, 3, 5].map((q) => parseInt(f.slice(q, q + 2), 16)); return (h[0] * .3 + h[1] * .59 + h[2] * .11) / 255; };
const nurLinie = (s) => s.replace(/fill="#[0-9a-f]{3,6}"/g, 'fill="#fff"').replace(/fill="url[^"]+"/g, 'fill="none"').replace(/ opacity="[.\d]+"/g, '')
  .replace(/<path([^>]*) class="f"([^>]*)stroke="#[0-9a-f]{3,6}" stroke-width="[.\d]+"/g, `<path$1$2stroke="${T}" stroke-width="2.2"`).replace(/stroke="(#[0-9a-f]{3,6})"/g, (_, f) => `stroke="${hell(f) > .66 ? '#fff' : T}"`);
const uri = (w, h, i) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${i}</svg>`);
const bild = (cls, src) => { const i = document.createElement('img'); i.className = cls; i.alt = ''; i.draggable = false; i.src = src; return i; };
export const zeichnung = (r, teil, linie = false) => { const f = (l) => { const s = l.map(setz).join(''); return linie ? nurLinie(s.replace(/<ellipse[^>]*fill="#6b4a2a"[^>]*\/>/g, '')) : s; };
  return teil === 'r' ? bild('bk-rand bk-r', uri(520, 220, f(r.r))) : bild('bk-rand bk-ganz', uri(1040, 220, `<g transform="translate(520 0)">${f(r.r)}</g><g transform="translate(0 100)">${f(r.l)}</g>`)); };
export function kante(farbe, art, saat = 1) {
  let z = saat * 97 + 13; const w = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const f1 = 1.1 + w() * .8, f2 = 3.2 + w() * 1.5, p1 = w() * 6, p2 = w() * 6, mitte = art === 'heu' ? 62 : 94, hub = art === 'heu' ? 20 : 15, linie = (x) => mitte + hub * Math.sin(p1 + x / 1040 * f1 * 6.28) + hub * .4 * Math.sin(p2 + x / 1040 * f2 * 6.28);
  let d = `M0 140 L0 ${r1(linie(0))}`; for (let x = 20; x <= 1040; x += 20) d += ` L${x} ${r1(linie(x) + (w() - .5) * 5)}`;
  let heu = '';
  if (art === 'heu') {
    const F = ['#d8942a', '#efb640', '#c98222', '#f7cf68', '#e3a534'];
    for (let b = 0; b < 15; b++) {
      const bx = (b + .15 + w() * .7) * 1040 / 15, neig = (w() - .5) * 1.5, n = 5 + Math.floor(w() * 9);
      for (let i = 0; i < n; i++) { const x = bx + (w() - .5) * 74, y = linie(Math.max(0, Math.min(1040, x))) - 16 - w() * 12, lang = 24 + w() * 34, dx = lang * (neig + (w() - .5) * .9), dy = lang * (.45 + w() * .45);
        heu += `<path d="M${r1(x)} ${r1(y)} q${r1(dx * .35)} ${r1(dy * .75)} ${r1(dx)} ${r1(dy)}" fill="none" stroke="${F[Math.floor(w() * 5)]}" stroke-width="${r1(3 + w() * 3)}" stroke-linecap="round"/>`; }
    }
  }
  if (art === 'gras') {
    const F = ['#6fae3a', '#8cc63f', '#5a9632', '#a5d65a'];
    for (let b = 0; b < 17; b++) {
      const bx = (b + .1 + w() * .8) * 1040 / 17, n = 4 + Math.floor(w() * 7);
      for (let i = 0; i < n; i++) { const x = Math.max(4, Math.min(1036, bx + (w() - .5) * 56)), y = linie(x) + 7, h = 18 + w() * 30, dx = (x - bx) * .5 + (w() - .5) * 16, b2 = 2.6 + w() * 2.4;
        heu += `<path d="M${r1(x - b2)} ${r1(y)} Q${r1(x + dx * .3)} ${r1(y - h * .6)} ${r1(x + dx)} ${r1(y - h)} Q${r1(x + dx * .5 + b2)} ${r1(y - h * .5)} ${r1(x + b2)} ${r1(y)} Z" fill="${F[Math.floor(w() * 4)]}"/>`; }
    }
  }
  const saum = art === 'heu' || art === 'gras' ? '' : `<path d="${d} L1040 140 Z" transform="translate(0 -9)" fill="${farbe}" opacity=".45"/><path d="${d} L1040 140 Z" transform="translate(0 -18)" fill="${farbe}" opacity=".28"/>`;
  return bild('bk-kante', uri(1040, 140, `${saum}<path d="${d} L1040 142 L0 142 Z" fill="${farbe}"/>${heu}`));
}
