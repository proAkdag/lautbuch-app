import * as MENSCH from './lb_regung.mjs';
import * as TIER from './lb_fig_tier.mjs';
import { beladen, pendel, wende } from './lb_fig_trage.mjs';
import { buehne } from './lb_fig_buehne.mjs';
const { figurVon, weich, FREUDE_MS } = MENSCH, STAND = .6, BEGINN = .3;
export const BODEN = .6;
export const DREH = { stand: 340, gang: 190 };
export function figurFrei(kasten, bilder, w = {}) {
  const A = {}, namen = ['vorn', 'seite', 'hinten'].filter((n) => bilder[n]), last = w.traegt ? w : null;
  for (const n of namen) { const d = document.createElement('div'); d.innerHTML = bilder[n].svg; const svg = d.firstElementChild, m = { ...bilder[n].mass, strecken: true }; if (w.schritt) m.schritt = w.schritt; if (w.zyklus) m.zyklus = w.zyklus; for (const [k, v] of Object.entries({ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' })) svg.style[k] = v; kasten.append(svg); if (last) beladen(svg, m, n, last); A[n] = { svg, m, f: figurVon(svg), P: last ? pendel(last, m.tier || m.schnabel, m.trageBeuge) : null }; }
  const M = { ...A.seite.m }, B = M.tier ? TIER : MENSCH, S0 = M.schritt;
  let sicht = 'vorn', blick = 1, neu = null, dreh = 1, drehMs = DREH.stand, U = [1, 0], will = false, aus = false, a = 0, u = 0, p = BEGINN, x = 0, art = 'steht', t = 0, fertig = null;
  const weite = () => 1 / Math.hypot(U[0] / S0, U[1] / (S0 * BODEN));
  const wohin = () => { const [dx, dy] = U, tief = Math.abs(dy) / (Math.abs(dx) || 1e-6), jetzt = neu ? neu[0] : sicht, war = will && jetzt !== 'seite'; if (tief > (war ? 1.15 : 1.75)) { const n = dy > 0 ? 'vorn' : 'hinten'; if (A[n]) return [n, blick]; } return ['seite', Math.abs(dx) < .12 ? blick : Math.sign(dx)]; };
  const wechsle = ([n, b], ms) => { const [zn, zb] = neu || [sicht, blick]; if (n === zn && (n !== 'seite' || b === zb)) return; if (neu && dreh < .5) { neu = [n, b]; if (n === sicht && (n !== 'seite' || b === blick)) { neu = null; dreh = 1; } return; } neu = [n, b]; dreh = 0; drehMs = ms; };
  const zeige = () => { for (const n of namen) A[n].svg.style.visibility = n === sicht ? 'visible' : 'hidden'; if (sicht === 'seite') { A.seite.f.schaue(blick); if (last) wende(A.seite.svg, blick); } };
  const setze = (h, ms) => { const q = A[sicht], c = neu ? Math.max(.05, Math.abs(Math.cos(Math.PI * weich(dreh)))) : 1; q.f.setze(q.P ? q.P(h, ms, sicht, sicht === 'seite' ? blick : 1) : h); q.svg.style.transform = `scaleX(${((sicht === 'seite' ? blick : 1) * c).toFixed(3)})`; };
  const haltung = () => { const S = weite(), m = A[sicht].m; if (sicht === 'seite') { M.schritt = S * Math.max(.05, Math.abs(U[0])); return B.schritt(M, p % 1, a, S * U[1]); } return B.schrittTief(m, p % 1, a, { x: S * U[0], y: S * U[1] }); };
  const bu = buehne(A.vorn.svg, () => B.stehen(A.vorn.m, 0), A.vorn.m);
  const ende = () => { const r = fertig; fertig = null; if (r) r(); };
  const boden = (q, fern, k) => k * weite() * (1 - 2 * ((q + (fern ? .5 : 0)) % 1) / STAND);
  zeige(); setze(B.stehen(A.vorn.m, 0), 0);
  return {
    get x() { return x; }, get steht() { return art === 'steht' && !neu; }, get blick() { return neu ? neu[1] : blick; }, get sicht() { return neu ? neu[0] : sicht; }, get auslauf() { return 2 * weite() / STAND * .75; },
    spiele(s) { if (w.ruhig || art === 'geht') return Promise.resolve(); return new Promise((ok) => { ende(); bu.aus(); fertig = ok; art = 'spielt'; t = 0; wechsle(['vorn', blick], DREH.stand); bu.los(s); }); }, svg: A.vorn.svg, mass: A.vorn.m, buehne: bu, schaue() {}, spiegel: 1,
    punkt([x, y]) { const r = A.vorn.svg.getBoundingClientRect(), k = kasten.getBoundingClientRect(); return [k.left + k.width * x / 400, r.top + r.height * y / 500]; },
    richtung(dx, dy) { const l = Math.hypot(dx, dy); if (l < 1e-6) return; U = [dx / l, dy / l]; if (will || art === 'geht') wechsle(wohin(), DREH.gang); },
    gehe(r = 1) { const stand = art !== 'geht', v = Array.isArray(r) ? r : [r, 0], l = Math.hypot(...v) || 1; U = [v[0] / l, v[1] / l]; if (art === 'spielt') { bu.aus(); setze(bu.ruhe(), 0); } if (stand) { art = 'geht'; a = 0; u = 0; p = BEGINN; aus = false; } wechsle(wohin(), stand ? DREH.stand : DREH.gang); will = true; return new Promise((ok) => { ende(); fertig = ok; }); },
    halte() { will = false; }, freue() { return new Promise((ok) => { ende(); bu.aus(); fertig = ok; art = 'freut'; t = 0; wechsle(['vorn', blick], DREH.stand); }); },
    weiter(ms) {
      t += ms;
      if (neu) { const vor = dreh; dreh = Math.min(1, dreh + ms / drehMs); if (vor < .5 && dreh >= .5) { [sicht, blick] = neu; zeige(); } if (dreh >= 1) neu = null; }
      if (art === 'spielt') { if (sicht !== 'vorn' || neu) { t = 0; return setze(B.stehen(A[sicht].m, 0), ms); } if (t >= bu.ms) { art = 'steht'; t = 0; bu.aus(); setze(bu.ruhe(), ms); return ende(); } return setze(bu.bild(t), ms); }
      if (art === 'freut') { if (sicht !== 'vorn') { t = 0; return setze(B.stehen(A[sicht].m, 0), ms); } setze(B.freuen(A.vorn.m, t), ms); if (t >= FREUDE_MS) { art = 'steht'; t = 0; ende(); } return; }
      if (art === 'geht' && !(a === 0 && neu && dreh < .5)) {
        for (let rest = ms / M.zyklus; rest > 0; rest -= .01) {
          const d = Math.min(rest, .01), p0 = p, a0 = a; p += d;
          if (!aus && !will && a === 1 && Math.floor((p0 - BEGINN) * 2) !== Math.floor((p - BEGINN) * 2)) { aus = true; u = 1; }
          if (aus) { u -= d; a = weich(u); if (u <= 0) { a = 0; aus = false; u = 0; } } else if (a < 1 && (will || a > 0)) { u = Math.min(1, u + d / .5); a = u >= 1 ? 1 : weich(u); }
          const fern = !(p0 % 1 >= .05 && p0 % 1 < .55); x += Math.max(0, boden(p0 % 1, fern, a0) - boden(p0 % 1 + d, fern, a));
          if (a === 0 && !will) { art = 'steht'; t = 0; wechsle(['vorn', blick], DREH.stand); ende(); break; }
        }
      }
      setze(a > 0 ? haltung() : B.stehen(A[sicht].m, sicht === 'vorn' ? t : 0), ms);
    },
  };
}
