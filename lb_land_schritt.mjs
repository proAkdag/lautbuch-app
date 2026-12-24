import { figurVon, weich } from './lb_regung.mjs';
import { ruhe } from './lb_fig_leben.mjs';
const G = Math.PI / 180, DREH = 200, KREUZ = [['bein-hn', 0, 0], ['bein-vn', .25, .5], ['bein-hf', .5, .5], ['bein-vf', .75, 0]], PAARE = [['bein-l', 'bein-r'], ['schuh-nah', 'schuh-fern'], ['fuss-l', 'fuss-r']];
const beineIn = (svg, m) => { const da = (n) => svg.includes(`data-teil="${n}"`); if (KREUZ.every(([n]) => da(n))) return KREUZ; if (m.d_koerper && da('arm-l') && da('bein-l')) return [['arm-l', 0, 0], ['arm-r', .5, .5]]; const p = PAARE.find(([a, b]) => da(a) && da(b)); return p ? [[p[0], 0, 0], [p[1], .5, .5]] : null; };
export const hatBeine = (q) => !!beineIn(q.svg, q.mass);
const maasse = (m, vier, fuss, laenge) => { const weit = vier ? Math.min(58, .44 * laenge) : fuss ? 34 : Math.min(56, .5 * laenge), takt = weit < 36 ? 4.1 : 3.3; return { weit, vmax: 2 * weit / .38 * takt }; };
export const laufTempo = (q) => { const B = beineIn(q.svg, q.mass), m = q.mass, n = B[0][0]; return maasse(m, B.length === 4, /^(schuh|fuss)/.test(n), m.sohle - (m['d_' + n] || [0, 0])[1]).vmax; };

export function beinwerk(box, q) {
  const m = q.mass, d = document.createElement('div'); d.innerHTML = q.svg; const svg = d.firstElementChild, f = figurVon(svg); for (const [k, v] of Object.entries({ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' })) svg.style[k] = v; box.append(svg);
  const liste = beineIn(q.svg, m), vier = liste.length === 4, fuss = /^(schuh|fuss)/.test(liste[0][0]), steht0 = ruhe(m);
  const beine = liste.map(([n, geht, trabt]) => { const T = f.teile[n].parentElement.getAttribute('transform') || '', o = (T.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)/) || [0, 250, 0]).slice(1).map(Number), [hx, hy] = m['d_' + n] || o; return { n, geht, trabt, hx: hx - 250, len: m.sohle - hy, am: true, ort: null, u: 0, von: null, takt: -1 }; });
  const { weit, vmax } = maasse(m, vier, fuss, beine[0].len), hub = vier ? m.hub * 1.25 : fuss ? 15 : weit < 30 ? 12 : 20, sitz = m.blick || 1;
  let sp = m.ruheBlick ?? 1, von = 1, dreh = 1, p = 0, v = 0, a = 0, hy = 0, an = false, ort = [0, 0], e = .116;
  const heim = (b) => [ort[0] + b.hx * sp * e, ort[1]], stelleAlle = () => { for (const b of beine) { b.ort = heim(b); b.am = true; b.takt = -1; } };
  const male = (dt) => { if (dreh < 1) { const vor = dreh; dreh = Math.min(1, dreh + dt / DREH); if (vor < .5 && dreh >= .5) stelleAlle(); } const c = dreh < .5 ? von : sp; svg.style.transform = `scaleX(${(c * (dreh < 1 ? Math.max(.05, Math.abs(Math.cos(Math.PI * weich(dreh)))) : 1)).toFixed(3)})`; f.schaue(c);
    const w = 2 * Math.PI * p, h = { ...steht0, wurzel: { y: hy } }, seite = dreh < .5 ? von : sp;
    if (vier) { h.rumpf = { r: a * .8 * Math.sin(2 * w), sy: 1 }; h.kopf = { r: ((steht0.kopf || {}).r || 0) + a * 2.6 * Math.sin(2 * w - .8) }; h.schwanz = { r: a * 8 * Math.sin(w * 2) }; h['ohr-nah'] = { r: a * 5 * Math.cos(2 * w) }; h['ohr-fern'] = { r: -a * 5 * Math.cos(2 * w) }; }
    else { h.wurzel.r = a * 2.6 * Math.sin(w); h.kopf = { r: ((steht0.kopf || {}).r || 0) - a * 2.2 * Math.sin(w - .5) }; if (!m.d_koerper) { h['arm-nah'] = { ...steht0['arm-nah'], r: ((steht0['arm-nah'] || {}).r || 0) + a * 5 * Math.sin(w) }; h['arm-fern'] = { ...steht0['arm-fern'], r: ((steht0['arm-fern'] || {}).r || 0) - a * 5 * Math.sin(w) }; } if (m.d_schwanz) h.schwanz = { r: a * 7 * Math.sin(w) }; }
    for (const n of m.nurSteht || []) h[n] = { r: 0, o: 1 - weich(a * 2) };
    const wr = (h.wurzel.r || 0) * G, cos = Math.cos(wr), sin = Math.sin(wr);
    for (const b of beine) { const q = b.am ? [b.ort[0] - ort[0], b.ort[1] - ort[1]] : [heim(b)[0] - ort[0] + b.lage[0], b.lage[1]], hoch = b.am ? 0 : hub * (.75 + .25 * a) * Math.sin(Math.PI * b.u), X = q[0] / e * seite, Y = q[1] / e - hoch - hy, x = X * cos + Y * sin, y = Y * cos - X * sin;
      if (fuss) h[b.n] = { x: x - b.hx, y, r: b.am ? 0 : -12 * Math.sin(Math.PI * b.u) * sitz }; else { const dx = x - b.hx, L = b.len + y; h[b.n] = { r: Math.atan2(-dx, L) / G, sy: Math.hypot(dx, L) / b.len }; } }
    f.setze(h); };
  return {
    svg, vmax, get steht() { return !an && dreh >= 1; }, get spiegel() { return sp; },
    get fuesse() { return beine.filter(b => b.am).map(b => [b.n, ...b.ort]); },
    hin([x, y], mass, spiegel) { ort = [x, y]; e = mass; sp = spiegel; dreh = 1; v = a = hy = 0; an = true; p = .62 - .02; stelleAlle(); },
    weiter(dt, [x, y], vx, vy, mass) { const n = Math.max(1, Math.ceil(Math.min(400, dt) / 34)), [x0, y0] = ort; if (n > 1 && Math.hypot(x - x0, y - y0) < 90 * e) for (let i = 1; i < n; i++) schritt(Math.min(400, dt) / n, [x0 + (x - x0) * i / n, y0 + (y - y0) * i / n], vx, vy, mass); schritt(Math.min(400, dt) / n, [x, y], vx, vy, mass); male(Math.min(400, dt)); }
  };
  function schritt(ms, [x, y], vx, vy, mass) { const da = [x - ort[0], y - ort[1]]; ort = [x, y]; if (Math.abs(mass / e - 1) > .01) { e = mass; stelleAlle(); } if (Math.hypot(...da) > 90 * e) stelleAlle();
      const tempo = Math.hypot(vx, vy), V = tempo / e; v += (V - v) * Math.min(1, ms / 90); const r = Math.sign(vx) * sitz; if (tempo > 4 && Math.abs(vx) > Math.abs(vy) * .3 && r !== sp) { von = dreh < .5 ? von : sp; sp = r; dreh = dreh < .5 ? 1 - dreh : 0; }
      if (V > 10) { an = true; a = Math.min(1, a + ms / 220); const s = weich((v - 330) / 260), auf = .62 - .24 * s, R = weit * (.6 + .4 * s), ux = vx / tempo, uy = vy / tempo, greif = 1 / Math.hypot(ux / R, uy / (R * .55)), f1 = V * auf / (2 * greif), dp = f1 * ms / 1000;
        p += dp; hy += (-(m.wipp || 3) * (.6 + 1.6 * s) * a * Math.cos(4 * Math.PI * (p - (auf + .5) / 2)) - hy) * Math.min(1, ms / 40);
        for (const b of beine) { const q = p + b.geht + (b.trabt - b.geht) * s, n = Math.floor(q), H = heim(b);
          if (b.am && (q - n >= auf && b.takt !== n || Math.hypot(b.ort[0] - H[0], (b.ort[1] - H[1]) * 1.6) > 1.45 * R * e)) { b.am = false; b.takt = n; b.u = 0; b.von = [b.ort[0] - H[0], b.ort[1] - H[1]]; }
          if (!b.am) { b.u = Math.min(1, b.u + dp / (1 - auf)); const z = [ux * greif * e, uy * greif * e], k = weich(b.u); b.lage = [b.von[0] + (z[0] - b.von[0]) * k, b.von[1] + (z[1] - b.von[1]) * k]; if (b.u >= 1) { b.am = true; b.ort = [H[0] + b.lage[0], H[1] + b.lage[1]]; } } } }
      else if (an) { a = Math.max(0, a - ms / 200); hy *= Math.exp(-ms / 70); let oben = beine.filter(b => !b.am).length, offen = 0;
        for (const b of beine) { const H = heim(b); if (b.am && Math.hypot(b.ort[0] - H[0], b.ort[1] - H[1]) > 1.5 * e) { offen++; if (oben < (vier ? 2 : 1)) { oben++; b.am = false; b.u = 0; b.von = [b.ort[0] - H[0], b.ort[1] - H[1]]; } }
          if (!b.am) { offen++; b.u = Math.min(1, b.u + ms / 170); const k = 1 - weich(b.u); b.lage = [b.von[0] * k, b.von[1] * k]; if (b.u >= 1) { b.am = true; b.ort = H; } } }
        if (!offen && a === 0) { an = false; hy = 0; p = .6; } } }
}

export const wendetSich = (dx, dy) => !(dy > 0 && dy > 1.75 * Math.abs(dx));
export const WENDE = 170;
const STAND = .6, BEGINN = .3;
export function gangmodell(w, z = null) {
  const Z = { p: BEGINN, a: 0, u: 0, will: false, aus: false, x: 0, ...z };
  const weite = (ux, uy) => 1 / Math.hypot(ux / w.schritt, uy / (w.schritt * w.boden)), fuss = (q, fern, a, W) => a * W * (1 - 2 * ((q + (fern ? .5 : 0)) % 1) / STAND);
  return { Z, weite, get steht() { return Z.a === 0 && !Z.will; }, los() { if (Z.a === 0) { Z.p = BEGINN; Z.u = 0; Z.aus = false; } Z.will = true; }, halt() { Z.will = false; },
    weiter(ms, ux, uy) { const W = weite(ux, uy), x0 = Z.x; if (Z.a === 0 && !Z.will) return 0;
      for (let rest = ms / w.zyklus; rest > 1e-9; rest -= .01) { const d = Math.min(rest, .01), p0 = Z.p, a0 = Z.a; Z.p += d;
        if (!Z.aus && !Z.will && Z.a === 1 && Math.floor((p0 - BEGINN) * 2) !== Math.floor((Z.p - BEGINN) * 2)) { Z.aus = true; Z.u = 1; }
        if (Z.aus) { Z.u -= d; Z.a = weich(Z.u); if (Z.u <= 0) { Z.a = 0; Z.aus = false; Z.u = 0; } } else if (Z.a < 1 && (Z.will || Z.a > 0)) { Z.u = Math.min(1, Z.u + d / .5); Z.a = Z.u >= 1 ? 1 : weich(Z.u); }
        const fern = !(p0 % 1 >= .05 && p0 % 1 < .55); Z.x += Math.max(0, fuss(p0 % 1, fern, a0, W) - fuss(p0 % 1 + d, fern, Z.a, W)); if (Z.a === 0 && !Z.will) break; }
      return Z.x - x0; } };
}
export function schrittplan(B, w, { mass, rate, z = null, still = 0, warte = 0, genau = .04 }) {
  const N = Math.ceil(B.lang / 6) + 1, richtung = Array.from({ length: N }, (_, i) => { const a = B.an(i * 6), b = B.an(Math.min(B.lang, i * 6 + 24)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return l > .5 ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : null; }); for (let i = 1; i < N; i++) richtung[i] ||= richtung[i - 1]; const zeigt = (s) => richtung[Math.max(0, Math.min(N - 1, Math.floor(s / 6)))] || [1, 0];
  const rechne = (frueher) => { const M = gangmodell(w, z), weg = [0], uhr = [0], r = rate(); let s = 0, u = 0, halt = 0; M.los(); for (let i = 1; i < 6000; i++) { const t = i * 10, c = t <= still + warte ? 0 : r(t, s), [x, y] = zeigt(s); if (M.Z.will && B.lang - s <= 2 * M.weite(x, y) / STAND * mass * (.75 + frueher)) { M.halt(); halt = t; } s += M.weiter(10 * c, x, y) * mass; u += t <= still ? 0 : t <= still + warte ? 10 : 10 * c; weg.push(s); uhr.push(u); if (M.steht) break; } return { weg, uhr, halt, ende: s }; };
  const L = [0, -.3, .3, .6, -.6].map(rechne), q = L.sort((a, b) => Math.abs(a.ende - B.lang) - Math.abs(b.ende - B.lang))[0], k = B.lang / q.ende;
  if (k < 1 + genau) { q.weg = q.weg.map(v => v * k); q.ende = B.lang; } return q;
}
