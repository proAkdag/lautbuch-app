const Z = 20, PFAD = .68; let fest = null;
export function netz(M) {
  const B = Math.ceil(M.w / Z), H = Math.ceil(M.h / Z), n = B * H, kosten = new Float32Array(n), { land, ort, zu, sperren, pfad } = M.wandern;
  if (!fest) { fest = { land: new Uint8Array(n), ort: new Uint8Array(n) }; for (let k = 0; k < n; k++) { const x = (k % B + .5) * Z, y = (Math.floor(k / B) + .5) * Z; fest.land[k] = land(x, y) ? 1 : 0; fest.ort[k] = fest.land[k] ? ort(x, y) : 255; } }
  const L = fest.land, O = fest.ort, offen = (k) => L[k] && !zu(O[k]);
  for (let j = 1; j < H - 1; j++) for (let i = 2; i < B - 2; i++) { const k = j * B + i; if (offen(k) && offen(k - 1) && offen(k + 1) && offen(k - B) && offen(k + B) && L[k - 2] && L[k + 2]) kosten[k] = 1; }
  for (const [a, b, rx, ry] of sperren) for (let j = Math.max(0, Math.floor((b - ry) / Z)); j <= Math.min(H - 1, Math.floor((b + ry) / Z)); j++) for (let i = Math.max(0, Math.floor((a - rx) / Z)); i <= Math.min(B - 1, Math.floor((a + rx) / Z)); i++) if ((((i + .5) * Z - a) / rx) ** 2 + (((j + .5) * Z - b) / ry) ** 2 < 1) kosten[j * B + i] = 0;
  for (const [x, y] of pfad) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const i = Math.floor(x / Z) + di, j = Math.floor(y / Z) + dj, k = j * B + i; if (kosten[k] && Math.hypot((i + .5) * Z - x, (j + .5) * Z - y) < 19) kosten[k] = PFAD; }
  const zelle = (x, y) => Math.max(0, Math.min(H - 1, Math.floor(y / Z))) * B + Math.max(0, Math.min(B - 1, Math.floor(x / Z))), punkt = (k) => [(k % B + .5) * Z, (Math.floor(k / B) + .5) * Z];
  const nah = (x, y, gut) => { let best = -1, d = 1e9; for (let k = 0; k < n; k++) if (gut(k)) { const [a, b] = punkt(k), q = (a - x) ** 2 + (b - y) ** 2; if (q < d) { d = q; best = k; } } return best; };
  const strecke = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / 8)); let s = 0; for (let i = 0; i <= m; i++) { const c = kosten[zelle(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m)]; if (!c) return Infinity; s += c; } return s / (m + 1) * l; };
  const dist = new Float64Array(n), vor = new Int32Array(n);
  return { kosten, B, H, Z,
    betretbar: (x, y) => kosten[zelle(x, y)] > 0,
    weg(von, nach) {
      let a = zelle(...von); if (!kosten[a]) a = nah(...von, (k) => kosten[k] > 0);
      dist.fill(Infinity); dist[a] = 0; vor[a] = -1; const S = [], F = [];
      const rein = (k, d) => { let i = S.length; S.push(k); F.push(d); while (i) { const p = (i - 1) >> 1; if (F[p] <= d) break; S[i] = S[p]; F[i] = F[p]; i = p; } S[i] = k; F[i] = d; };
      const raus = () => { const k = S[0], d = F[0], lk = S.pop(), ld = F.pop(); if (S.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= S.length) break; if (c + 1 < S.length && F[c + 1] < F[c]) c++; if (F[c] >= ld) break; S[i] = S[c]; F[i] = F[c]; i = c; } S[i] = lk; F[i] = ld; } return [k, d]; };
      const ziel = zelle(...nach), gut = kosten[ziel] > 0; rein(a, 0);
      while (S.length) { const [k, d] = raus(); if (d > dist[k]) continue; if (gut && k === ziel) break; const i = k % B, j = (k - i) / B;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const x = i + di, y = j + dj; if (x < 0 || y < 0 || x >= B || y >= H) continue; const q = y * B + x; if (!kosten[q] || (di && dj && (!kosten[j * B + x] || !kosten[y * B + i]))) continue;
          const e = d + (di && dj ? 1.4142 : 1) * (kosten[k] + kosten[q]) / 2; if (e < dist[q] - 1e-9) { dist[q] = e; vor[q] = k; rein(q, e); } } }
      const genau = gut && dist[ziel] < Infinity, z = genau ? ziel : nah(...nach, (k) => dist[k] < Infinity), P = []; for (let k = z; k >= 0; k = vor[k]) P.push(punkt(k)); P.reverse();
      P[0] = [...von]; if (genau) P.length > 1 ? P[P.length - 1] = [...nach] : P.push([...nach]);
      let Q = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = i + 1, s = 0; const teuer = [0]; for (let k = i + 1; k < Math.min(P.length, i + 45); k++) { s += strecke(P[k - 1], P[k]); if (!(s < Infinity)) s = teuer[teuer.length - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); teuer.push(s); if (strecke(P[i], P[k]) <= s * 1.03) j = k; } Q.push(P[j]); i = j; }
      const eckig = Q; for (let r = 0; r < 3; r++) Q = Q.length < 3 ? Q : [Q[0], ...Q.slice(0, -1).flatMap((p, i) => { const q = Q[i + 1], m = (u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; return [...(i ? [m(.25)] : []), ...(i < Q.length - 2 ? [m(.75)] : [])]; }), Q[Q.length - 1]];
      return bahn(Q.every((q, i) => !i || i === 1 || i === Q.length - 1 || strecke(Q[i - 1], q) < Infinity) ? Q : eckig);
    } };
}
export function bahn(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const lang = L[L.length - 1];
  return { P, lang, an(s) { if (s <= 0) return P[0]; if (s >= lang) return P[P.length - 1]; let i = 1; while (L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } }; }
