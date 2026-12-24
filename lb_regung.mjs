const G = Math.PI / 180, sin = Math.sin, cos = Math.cos;
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const weich = (u) => { u = klemm(u); return u * u * (3 - 2 * u); };
const zwischen = (a, b, u) => a + (b - a) * u;
export const leiste = (marken, t) => {
  if (t <= marken[0][0]) return marken[0][1];
  for (let i = 1; i < marken.length; i++) if (t <= marken[i][0]) return zwischen(marken[i - 1][1], marken[i][1], weich((t - marken[i - 1][0]) / (marken[i][0] - marken[i - 1][0])));
  return marken[marken.length - 1][1];
};

const STAND = .6;
export function fussBahn(m, p, a) {
  const s = m.schritt, rolle = m.rolle ?? 1, f1 = -16 * G * a * rolle, f2 = 34 * G * a * rolle, H = m.sohle - m.knoechelN[1], [ferse, ballen] = m.fuss;
  const um = (cx, dreh, f) => { const dx = -dreh, dy = -H; return [cx * a + dreh + dx * cos(f) - dy * sin(f), H + dx * sin(f) + dy * cos(f)]; };
  const bodenX = (q) => s * (1 - 2 * q / STAND);
  const stand = (q) => q < .09 ? [um(bodenX(q), ferse, f1 * (1 - q / .09)), f1 * (1 - q / .09)]
    : q > .36 ? [um(bodenX(q), ballen, f2 * weich((q - .36) / (STAND - .36))), f2 * weich((q - .36) / (STAND - .36))]
      : [[bodenX(q) * a, 0], 0];
  if (p < STAND) { const [[x, y], f] = stand(p); return { x, y, f }; }
  const u = (p - STAND) / (1 - STAND), [A] = stand(STAND), [B] = stand(0);
  return { x: zwischen(A[0], B[0], weich(u)), y: zwischen(A[1], B[1], u) - sin(Math.PI * u) * m.hub * a, f: zwischen(f2, f1, weich(klemm(u * 1.15))) };
}
function bein(m, seite, hx, hy, fuss) {
  const S = seite === 'nah' ? 'N' : 'F', hu = m['huefte' + S], kn = m['knie' + S], kl = m['knoechel' + S];
  const L1 = Math.hypot(kn[0] - hu[0], kn[1] - hu[1]), L2 = Math.hypot(kl[0] - kn[0], kl[1] - kn[1]);
  const dx = kl[0] + fuss.x - hu[0] - hx, dy = kl[1] + fuss.y - hu[1] - hy, D = klemm(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - .01), lang = m.strecken ? Math.max(1, Math.hypot(dx, dy) / (L1 + L2)) : 1;
  const w = Math.atan2(-dx, dy), a1 = Math.acos(klemm((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), a2 = Math.acos(klemm((L2 * L2 + D * D - L1 * L1) / (2 * L2 * D), -1, 1));
  const o1 = Math.atan2(-(kn[0] - hu[0]), kn[1] - hu[1]), o2 = Math.atan2(-(kl[0] - kn[0]), kl[1] - kn[1]);
  const k = m['knick' + S] ?? m.knick ?? 1, g1 = w - k * a1, g2 = w + k * a2;
  const r1 = g1 - o1, r2 = g2 - o2 - r1;
  return { ['oberschenkel-' + seite]: { x: hx, r: r1 / G, ...(m.strecken ? { sy: lang } : {}) }, ['unterschenkel-' + seite]: { r: r2 / G }, ['fuss-' + seite]: { r: (fuss.f - r1 - r2) / G } };
}
export const beine = (m, hx, hy, N, F) => ({ ...bein(m, 'nah', hx, hy, N), ...bein(m, 'fern', -hx, hy, F) });
const FEST = { x: 0, y: 0, f: 0 };

export const ATEM_MS = 4600, BLINZEL_MS = 250;
export const blinzelZeiten = (() => { const z = []; let t = 4000, k = 1; while (z.length < 400) { z.push(t); k = (k * 16807) % 2147483647; t += 8000 + 6000 * (k / 2147483647); } return z; })();
export function stehen(m, t, atem = 1) {
  const u = sin(2 * Math.PI * t / ATEM_MS), b = blinzelZeiten.find((z) => t >= z && t < z + BLINZEL_MS), lid = b === undefined ? 0 : sin(Math.PI * (t - b) / BLINZEL_MS);
  const r = { r: 0, sy: 1 + .007 * m.atem * u * atem };
  return {
    wurzel: { x: 0, y: 0 }, 'rumpf-hinten': r, rumpf: r, kopf: { r: 0 }, 'kopf-hinten': { r: 0 },
    'haar-hinten': { r: 0 }, 'haar-nah': { r: 0 }, 'haar-fern': { r: 0 },
    'oberarm-nah': { r: .9 * u * atem }, 'oberarm-fern': { r: -.9 * u * atem }, 'unterarm-nah': { r: 0 }, 'unterarm-fern': { r: 0 }, 'hand-nah': { r: 0 }, 'hand-fern': { r: 0 },
    ...beine(m, 0, 0, FEST, FEST),
    ...(m.schwanzweg ? { schwanz: { r: .5 * m.schwanzweg * u * atem } } : {}),
    'lid-nah': { sy: Math.min(1, lid * 1.4) }, 'lid-fern': { sy: Math.min(1, lid * 1.4) }, augen: { o: 1 }, lachaugen: { o: 0 }, mund: { o: 1 }, lachmund: { o: 0 }, brauen: { y: 0 },
  };
}

export const fussLage = (p) => p < STAND ? 1 - 2 * p / STAND : -1 + 2 * weich((p - STAND) / (1 - STAND));
export function schritt(m, p, a, tiefe = 0) {
  const q = (v) => ((v % 1) + 1) % 1, N = fussBahn(m, q(p), a), F = fussBahn(m, q(p + .5), a);
  const w = 2 * Math.PI, hoch = cos(2 * w * (p - .3)), hy = a * (m.senk - m.wipp * hoch), hx = m.eng * a; N.x += hx; F.x -= hx; if (tiefe) { N.y += a * tiefe * fussLage(q(p)); F.y += a * tiefe * fussLage(q(p + .5)); }
  const arm = cos(w * (p - .02)), nach = cos(w * (p - .12)), haar = cos(2 * w * (p - .46));
  const r = { r: 2.2 * a, sy: 1 };
  return {
    wurzel: { x: 0, y: hy }, 'rumpf-hinten': r, rumpf: r, kopf: { r: a * (-1.6 + .8 * haar) }, 'kopf-hinten': { r: a * (-1.6 + .8 * haar) },
    'haar-hinten': { r: a * m.haar * (2.4 + 1.5 * haar) }, 'haar-nah': { r: a * m.haar * (1.8 + 1.7 * haar) }, 'haar-fern': { r: a * m.haar * (1.2 + 1.5 * haar) },
    'oberarm-nah': { r: a * (m.armweg * arm + 2) }, 'oberarm-fern': { r: a * (-m.armweg * arm - 2) },
    'unterarm-nah': { r: a * m.beuge * (-.6 + .4 * nach) }, 'unterarm-fern': { r: a * m.beuge * (-.6 - .4 * nach) }, 'hand-nah': { r: a * 4 * nach }, 'hand-fern': { r: -a * 4 * nach },
    ...beine(m, hx, hy, N, F),
    ...(m.schwanzweg ? { schwanz: { r: a * m.schwanzweg * cos(w * (p - .2)) } } : {}),
    'lid-nah': { sy: 0 }, 'lid-fern': { sy: 0 }, augen: { o: 1 }, lachaugen: { o: 0 }, mund: { o: 1 }, lachmund: { o: 0 }, brauen: { y: 0 },
  };
}
export function schrittTief(m, p, a, weg) {
  const q = (v) => ((v % 1) + 1) % 1, w = 2 * Math.PI, hy = a * (2 - 3.4 * cos(2 * w * (p - .3))), sway = 3.2 * a * cos(w * (p - .3)), arm = cos(w * (p - .02)), haar = cos(2 * w * (p - .46)), h = stehen(m, 0, 0);
  h.wurzel = { x: sway, y: hy }; h.rumpf = h['rumpf-hinten'] = { r: -1.1 * a * cos(w * (p - .3)), sy: 1 }; h.kopf = h['kopf-hinten'] = { r: a * 1.3 * cos(w * (p - .3)) };
  if (m.schwanzweg) h.schwanz = { r: a * m.schwanzweg * cos(w * (p - .2)) };
  h['haar-hinten'] = { r: a * m.haar * 1.6 * cos(w * (p - .4)) }; h['haar-nah'] = { r: a * m.haar * 1.8 * cos(w * (p - .4)) }; h['haar-fern'] = { r: a * m.haar * 1.8 * cos(w * (p - .4)) };
  const vz = weg.y < 0 ? -1 : 1; for (const [s, k] of [['nah', 1], ['fern', -1]]) { h['oberarm-' + s] = { r: k * a * 3, sy: 1 - vz * k * a * .13 * arm }; h['unterarm-' + s] = { r: -k * a * 5, sy: 1 - vz * k * a * .1 * arm }; }
  for (const [s, S, v] of [['nah', 'N', 0], ['fern', 'F', .5]]) {
    const u = q(p + v), l = fussLage(u), auf = u < STAND ? 0 : m.hub * a * sin(Math.PI * (u - STAND) / (1 - STAND)), H = m['huefte' + S], K = m['knoechel' + S], x0 = K[0] - H[0], y0 = K[1] - H[1], x = x0 + a * weg.x * l - sway, y = y0 + a * weg.y * l - auf - hy;
    const r = (Math.atan2(-x, y) - Math.atan2(-x0, y0)) / G, sy = Math.hypot(x, y) / Math.hypot(x0, y0); h['oberschenkel-' + s] = { r, sy }; h['unterschenkel-' + s] = { r: 0 }; h['fuss-' + s] = { r: -r, sy: 1 / sy };
  }
  return h;
}
export const wegJeZyklus = (m) => 2 * m.schritt / STAND;
const BEGINN = .3;
export function gang(m, haltung = schritt) {
  let p = BEGINN, a = 0, u = 0, will = false, aus = false, x = 0;
  const boden = (q, fern, w) => { const z = (q + (fern ? .5 : 0)) % 1; return w * m.schritt * (1 - 2 * z / STAND); };
  return {
    los() { if (!will) { will = true; if (a === 0) p = BEGINN; } }, halt() { will = false; },
    get steht() { return a === 0 && !will; }, get x() { return x; }, get auslauf() { return wegJeZyklus(m) * .75; },
    weiter(ms) {
      for (let rest = ms / m.zyklus; rest > 0; rest -= .01) {
        const d = Math.min(rest, .01), p0 = p, a0 = a; p += d;
        if (!aus && !will && a === 1 && Math.floor((p0 - BEGINN) * 2) !== Math.floor((p - BEGINN) * 2)) { aus = true; u = 1; }
        if (aus) { u -= d; a = weich(u); if (u <= 0) { a = 0; aus = false; u = 0; } } else if (a < 1 && (will || a > 0)) { u = Math.min(1, u + d / .5); a = u >= 1 ? 1 : weich(u); }
        const fern = !(p0 % 1 >= .05 && p0 % 1 < .55); x += Math.max(0, boden(p0, fern, a0) - boden(p0 % 1 + d, fern, a));
        if (a === 0 && !will) break;
      }
      return a === 0 ? null : haltung(m, p % 1, a);
    },
  };
}

export const FREUDE_MS = 1500;
export function freuen(m, t) {
  const k = m.freude, hy = leiste([[0, 0], [210, 13 * k], [400, -20 * k], [500, -21 * k], [680, 7 * k], [900, 0]], t);
  const luft = leiste([[290, 0], [430, 1], [520, 1], [660, 0]], t), arm = leiste([[60, 0], [440, 1], [860, .92], [1420, 0]], t), offen = leiste([[215, 0], [265, 1], [1140, 1], [1190, 0]], t), lach = t >= 235 && t < 1170 ? 1 : 0;
  const lid = t < 235 ? leiste([[110, 0], [215, 1]], t) : t < 1170 ? 0 : leiste([[1190, 1], [1310, 0]], t);
  const rueck = leiste([[0, 0], [210, 1], [420, -.5], [900, 0]], t), haar = leiste([[180, 0], [330, -1], [600, 1.2], [800, -.6], [1020, .3], [1250, 0]], t);
  const d = leiste([[170, 1], [360, -1], [1000, -1], [1240, 1]], t), dreh = (d < 0 ? -1 : 1) * Math.max(.45, Math.abs(d));
  const f = { x: 0, y: -16 * k * luft, f: 24 * G * luft * (m.kipp ?? 1) }, r = { r: 1.5 * rueck, sy: 1 };
  return {
    wurzel: { x: 0, y: hy }, 'rumpf-hinten': r, rumpf: r, kopf: { r: -2.5 * arm }, 'kopf-hinten': { r: -2.5 * arm },
    'haar-hinten': { r: m.haar * 1.6 * haar }, 'haar-nah': { r: m.haar * 4 * haar }, 'haar-fern': { r: -m.haar * 4 * haar },
    'oberarm-nah': { r: m.jubel[0] * arm }, 'unterarm-nah': { r: m.jubel[1] * arm }, 'hand-nah': { r: m.jubel[2] * arm, sx: dreh },
    'oberarm-fern': { r: -m.jubel[0] * arm }, 'unterarm-fern': { r: -m.jubel[1] * arm }, 'hand-fern': { r: -m.jubel[2] * arm, sx: m.handspiegel ? dreh : 1 },
    ...beine(m, 0, hy, f, f),
    ...(m.schwanzweg ? { schwanz: { r: 2.4 * m.schwanzweg * haar } } : {}),
    'lid-nah': { sy: lid }, 'lid-fern': { sy: lid }, augen: { o: 1 - lach }, lachaugen: { o: lach }, mund: { o: offen < 1 ? 1 : 0 }, lachmund: { o: offen }, brauen: { y: -5 * lach },
  };
}

export function figurVon(svg) {
  const T = {}; for (const g of svg.querySelectorAll('[data-teil]')) { g.removeAttribute('transform'); g.removeAttribute('opacity'); T[g.dataset.teil] = g; }
  const alt = {}; let blick = 1;
  const schatten = [...svg.querySelectorAll('[data-schatten]')].map((g) => { g.removeAttribute('transform'); const kette = []; for (let e = g.closest('[data-teil]'); e; e = e.parentElement.closest('[data-teil]')) kette.unshift(e.dataset.teil); return { g, kette }; });
  return {
    teile: T,
    schaue(b) { blick = b; },
    setze(h) {
      for (const n in h) {
        const v = h[n], g = T[n]; if (!g) continue;
        if (v.o !== undefined) { const o = v.o.toFixed(3); if (alt[n + 'o'] !== o) g.style.opacity = alt[n + 'o'] = o; if (v.r === undefined && v.y === undefined && v.sy === undefined && !v.m) continue; }
        const s = v.m ? `matrix(${v.m.map((q) => q.toFixed(4)).join(', ')})` : (v.x || v.y ? `translate(${(v.x || 0).toFixed(2)}px, ${(v.y || 0).toFixed(2)}px) ` : '') + (v.r ? `rotate(${v.r.toFixed(2)}deg) ` : '') + ((v.sy ?? 1) !== 1 || (v.sx ?? 1) !== 1 ? `scale(${(v.sx ?? 1).toFixed(3)}, ${(v.sy ?? 1).toFixed(4)})` : '');
        if (alt[n] !== s) g.style.transform = (alt[n] = s) || 'none';
      }
      schatten.forEach(({ g, kette }, i) => {
        const w = kette.reduce((a, n) => a + ((h[n] || {}).r || 0), 0) * G, sx = Math.sign((h[kette[kette.length - 1]] || {}).sx ?? 1), s = `translate(${(sx * (4 * blick * cos(w) + 6 * sin(w))).toFixed(1)}px, ${(6 * cos(w) - 4 * blick * sin(w)).toFixed(1)}px)`;
        if (alt['s' + i] !== s) g.style.transform = alt['s' + i] = s;
      });
    },
  };
}
