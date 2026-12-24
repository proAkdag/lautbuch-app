const G = Math.PI / 180, NS = 'http://www.w3.org/2000/svg';
export const HALT = {
  vorn: { kopf: [203, 34], hals: [203, 230], hand: { nah: [142, 347] }, tasche: [232, 334], riemen: [[-46, -112]] },
  seite: { kopf: [194, 32], hals: [205, 230], hand: { nah: [193, 348], fern: [211, 347] }, tasche: [198, 338], riemen: [[-14, -112], [26, -108]], taschePass: .84, fernTasche: [226, 334], quer: [[[208, 220], [240, 304]], [[202, 220], [167, 304]]] },
  hinten: { kopf: [203, 34], hals: [203, 222], hand: { fern: [264, 347] }, tasche: [174, 334], riemen: [[46, -112]] },
};
const armVon = (ansicht, blick) => ansicht === 'hinten' || (ansicht === 'seite' && blick < 0) ? 'fern' : 'nah';
const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const gruppe = (inhalt, x, y, teil, sx = 1, sy = sx) => { const a = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})${sx !== 1 || sy !== 1 ? ` scale(${sx} ${sy})` : ''}` }), i = el('g'); if (teil) i.dataset.teil = teil; i.innerHTML = inhalt; a.append(i); return a; };
const band = (l) => l.map(([[a, b], [c, d]]) => `<path fill="none" stroke="#2c1810" stroke-width="10" d="M${a} ${b}L${c} ${d}"/>`).join('') + l.map(([[a, b], [c, d]]) => `<path fill="none" stroke="#a86d38" stroke-width="4.8" d="M${a} ${b}L${c} ${d}"/>`).join('');
let nr = 0;
export function beladen(svg, mass, ansicht, { bilder, traegt, fein }) {
  const H = { ...HALT[ansicht], ...((mass.trage || {})[ansicht] || {}) }, T = (n) => svg.querySelector(`[data-teil="${n}"]`), art = { vorn: 'svg', seite: 'seite', hinten: 'hinten' }[ansicht];
  const bild = (n) => { const m = bilder[n], k = m[art] ? art : 'svg'; return (fein && m[k === 'svg' ? 'fein' : k + 'Fein']) || m[k]; }, ab = (dreh, p) => [p[0] - dreh[0], p[1] - dreh[1]], blicke = ansicht === 'seite' ? [1, -1] : [1];
  const nurBei = (g, b) => { if (ansicht === 'seite') g.dataset.blick = b; return g; };
  if (traegt.hatTasche) {
    const oben = (traegt.tasche || []).slice(-3).map((n, k, a) => { const [x0, y0, x1, y1] = bilder[n].box, s = 46 / Math.max(x1 - x0, y1 - y0), px = (k - (a.length - 1) / 2) * 25, py = -42 - (k === 1 ? 6 : 0); return `<g transform="translate(${(px - (x0 + x1) / 2 * s).toFixed(1)} ${(py - (y0 + y1) / 2 * s).toFixed(1)}) scale(${s.toFixed(3)})">${bilder[n].svg.replace(/ data-schatten=""/g, '')}</g>`; }).join('');
    const rumpf = T('rumpf'), vor = H.maul ? null : [...rumpf.children].find((c) => c.querySelector('[data-teil]')), an = (g) => vor ? rumpf.insertBefore(g, vor) : rumpf.append(g), pass = H.taschePass || 1;
    const nah = (p) => gruppe(band(H.riemen.map((q) => [[q[0] < 0 ? -30 : 30, -22].map((v, i) => i ? v : H.riemen.length > 1 ? v : v * .2), q.map((v) => v / .84)])) + oben + bild('tasche'), ...ab(mass.huefte, p), 'ding-tasche', .84 * pass, .84);
    if (ansicht !== 'seite' || H.maul) an(nah(H.tasche));
    else { an(nurBei(nah(H.tasche), -1)); an(nurBei(gruppe(band(H.quer.map((l) => l.map((p) => ab(mass.huefte, p)))), 0, 0), 1)); const w = T('wurzel'), g = gruppe(oben + bild('tasche'), H.fernTasche[0] - mass.huefte[0], H.fernTasche[1] - mass.huefte[1], 'ding-tasche2', .84 * .8, .84); w.prepend(nurBei(g, 1)); }
  }
  if (traegt.hals) { const r = T('rumpf'), g = gruppe(bild(traegt.hals), ...ab(mass.huefte, H.hals), bilder[traegt.hals].art === 'schild' ? 'ding-schild' : 'ding-hals', H.halsMass || 1), arm = T('oberarm-nah'), frei = !r.lastElementChild || r.lastElementChild.querySelector('[data-teil]');
    if (ansicht === 'vorn' || H.maul || !frei) r.append(g); else r.insertBefore(g, ansicht === 'seite' ? arm.parentElement : T('kopf').parentElement); }
  if (traegt.kopf) {
    const m = bilder[traegt.kopf], k = T('kopf'), s = H.kopfMass || 1, neu = () => gruppe(bild(traegt.kopf), ...ab(mass.hals, (ansicht === 'seite' && m.seit && H.kopfSeit) || H.kopf), 'ding-kopf', s);
    if (ansicht === 'seite' && m.seit) for (const b of blicke) { const nah = (m.seit === 'rechts') === (b > 0); if (nah) k.append(nurBei(neu(), b)); else if (traegt.kopf === 'feder') { const g = neu(); g.firstChild.dataset.teil = 'ding-kopf2'; k.prepend(nurBei(g, b)); } } else k.append(neu());
    if (m.deckt) {
      const haar = T('haar-oben'); if (haar) { const id = 'huttrick' + (++nr), c = el('clipPath', { id }); c.append(el('rect', { x: -260, y: (H.kopf[1] - mass.hals[1] + m.deckt * s).toFixed(1), width: 520, height: 520 })); haar.parentElement.append(c); haar.setAttribute('clip-path', `url(#${id})`); }
      for (const o of ['ohr-nah', 'ohr-fern']) if (T(o)) k.append(T(o).parentElement);
    }
  }
  if (traegt.hand && H.hand) {
    const m = bilder[traegt.hand], [x0, , x1, y1] = m.box, inhalt = m.art === 'steht' && !H.maul ? `<g transform="translate(${-(x0 + x1) / 2} ${12 - y1})">${bild(traegt.hand)}</g>` : bild(traegt.hand);
    if (H.maulVor) { const [, y0] = m.box, s = m.art === 'haengt' ? .9 : .8, i = m.art === 'steht' ? `<g transform="translate(${-(x0 + x1) / 2} ${-y0 - 4})">${bild(traegt.hand)}</g>` : inhalt; T('kopf').insertBefore(gruppe(i, ...ab(mass.hals, [H.hand[0], H.hand[1] + (m.art === 'fest' ? 20 : 0)]), 'ding-hand', s), T('mund').parentElement); }
    else if (H.maul) T('kopf').prepend(gruppe(inhalt, ...ab(mass.hals, H.hand), 'ding-hand'));
    else for (const b of blicke) { const s = armVon(ansicht, b), g = gruppe(inhalt, ...ab(mass[s === 'nah' ? 'handN' : 'handF'], H.hand[s]), s === 'nah' ? 'ding-hand' : 'ding-hand2'); T('hand-' + s).prepend(nurBei(g, b)); }
  }
  if (traegt.fuesse) for (const s of ['nah', 'fern']) { if (H.maul && T('bein-vn')) { const n = s === 'nah' ? 'vn' : 'vf', d = mass[s === 'nah' ? 'hVN' : 'hVF']; T('bein-' + n).append(gruppe(bilder['schuhe-seite-' + s].svg, 0, mass.sohle - 16 - d[1], '', .62)); continue; } T('fuss-' + s).append(gruppe(bilder[`schuhe-${ansicht === 'hinten' ? 'vorn' : ansicht}-${s}`].svg, 0, 0)); }
  wende(svg, 1);
}
export function wende(svg, blick) { for (const x of svg.querySelectorAll('text')) x.setAttribute('transform', `scale(${blick < 0 ? -1 : 1} 1)`); for (const g of svg.querySelectorAll('[data-blick]')) g.style.display = +g.dataset.blick === blick ? '' : 'none'; }
export function pendel({ bilder, traegt, ruhig }, maul, beuge = { seite: [4, -84] }) {
  const art = traegt.hand && bilder[traegt.hand].art; let phi = 0, v = 0, alt = null, zuletzt = '';
  return (h, ms, ansicht = 'vorn', blick = 1) => {
    const arm = armVon(ansicht, blick), vz = arm === 'nah' ? 1 : -1, seite = ansicht === 'seite', O = 'oberarm-' + arm, U = 'unterarm-' + arm, A = 'hand-' + arm, r = (n) => (h[n] || {}).r || 0;
    const froh = seite || maul ? 0 : Math.min(1, Math.max(0, Math.abs(r('oberarm-nah')) - 6) / 60);
    if (traegt.hatTasche && !maul && !seite) { const n = ansicht === 'vorn' ? 'oberarm-fern' : 'oberarm-nah'; h[n] = { ...h[n], r: r(n) + (ansicht === 'vorn' ? -9 : 9) * (1 - froh) }; }
    if (!art) return h;
    if (!maul && art !== 'haengt') {
      if (seite) { h[O] = { r: r(O) * .3 + beuge.seite[0] }; h[U] = { r: beuge.seite[1] + r(U) * .2 }; h[A] = { r: 0 }; }
      else { h[O] = { r: r(O) * (.3 + .7 * froh) + 12 * vz * (1 - froh) }; h[U] = { r: r(U) + 100 * vz * (1 - froh) }; h[A] = { r: r(A), sx: -1 }; }
    }
    const sum = maul ? r('kopf') : r('rumpf') + r(O) + r(U) + r(A), sx = maul ? 1 : (h[A] || {}).sx ?? 1, sy = maul ? 1 : ((h[O] || {}).sy ?? 1) * ((h[U] || {}).sy ?? 1);
    if (zuletzt !== ansicht + arm) { zuletzt = ansicht + arm; alt = null; }
    if (art === 'haengt') { if (alt !== null && !ruhig) v -= .9 * Math.max(-12, Math.min(12, sum - alt)); for (let rest = Math.min(ms, 60) / 1000; rest > 0; rest -= .008) { const d = Math.min(rest, .008); v += (-95 * phi - 5.5 * v) * d; phi = Math.max(-22, Math.min(22, phi + v * d)); } }
    else phi = maul ? (art === 'fest' ? 82 + sum : 0) : art === 'steht' ? 0 : seite ? 14 : -9 * vz;
    alt = sum; const w = (phi - sum) * G; h[maul || arm === 'nah' ? 'ding-hand' : 'ding-hand2'] = { r: phi - sum, m: [Math.cos(w) / sx, Math.sin(w) / sy, -Math.sin(w) / sx, Math.cos(w) / sy, 0, 0] };
    return h;
  };
}
export function traegtVon(folge, bilder) {
  const aus = { tasche: [], hatTasche: folge.includes('tasche') };
  for (const n of folge) { if (n === 'tasche') continue; const p = n === 'schuhe' ? 'fuesse' : bilder[n].platz; if (p === 'tasche') { aus.tasche.push(n); continue; } if (aus[p] && aus[p] !== 'schuhe') aus.tasche.push(aus[p]); aus[p] = n; }
  aus.tasche = aus.hatTasche ? aus.tasche.filter((n) => bilder[n].art !== 'schild').slice(-3) : []; return aus;
}
