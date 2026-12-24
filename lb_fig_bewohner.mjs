import { figurVon, gang, weich } from './lb_regung.mjs';
import { ruhe, regung, geste, schritt, REGUNG_MS, ART, artVon, anteil } from './lb_fig_leben.mjs';
import * as KRAEHE from './lb_fig_kraehe.mjs';
import { buehne } from './lb_fig_buehne.mjs';
const DREH_MS = 200;
const LEBEN = { ruhe, regung, geste, schritt }, KALA = { ruhe: (m) => KRAEHE.stehen(m, 0), regung: (m, u) => KRAEHE.stehen(m, u * REGUNG_MS), geste: (m, u) => KRAEHE.freuen(m, u * KRAEHE.FREUDE_MS), schritt: KRAEHE.schritt };
export function bewohner(kasten, bild, { fein = false, ruhig = false, saat = 1, regt = true } = {}) {
  const d = document.createElement('div'); d.innerHTML = (fein && bild.fein) || bild.svg; const svg = d.firstElementChild, kala = !bild.mass.d_wurzel, m = kala ? { ...bild.mass, geste: { ms: KRAEHE.FREUDE_MS } } : bild.mass, W = kala ? KALA : LEBEN, f = figurVon(svg), artB = artVon(m), M = ART[artB], G = m.tier || kala ? gang(m, W.schritt) : null, bu = buehne(svg, () => W.ruhe(m), m);
  for (const [k, v] of Object.entries({ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' })) svg.style[k] = v; kasten.append(svg);
  let z = (saat * 7919) % 2147483647 || 1; const zufall = () => (z = z * 16807 % 2147483647) / 2147483647;
  let art = 'ruht', t = 0, warte = 2000 + 20000 * zufall(), fertig = null, x = 0, blick = m.ruheBlick ?? 1, dreh = 1, von = blick, p = 0, a = 0, will = false;
  const ende = () => { const r = fertig; fertig = null; if (r) r(); }, kippe = () => { const c = dreh < .5 ? von : blick; svg.style.transform = `scaleX(${(c * (dreh < 1 ? Math.max(.05, Math.abs(Math.cos(Math.PI * weich(dreh)))) : 1)).toFixed(3)})`; f.schaue(c); };
  const still = () => { bu.aus(); f.setze(bu.ruhe()); };
  kippe(); f.setze(W.ruhe(m));
  return {
    get x() { return x; }, get steht() { return art === 'ruht' || art === 'regt'; }, get blick() { return blick * (m.blick || 1); }, get auslauf() { return G ? G.auslauf : M.weg * .6; }, mass: m, svg, buehne: bu,
    spiele(s) { if (ruhig || art === 'geht') return Promise.resolve(); return new Promise((ok) => { ende(); still(); fertig = ok; art = 'spielt'; t = 0; bu.los(s); }); },
    schaue(r) { const n = r * (m.blick || 1); if (n !== blick) { von = dreh < .5 ? von : blick; blick = n; dreh = ruhig ? 1 : 0; if (ruhig) kippe(); } },
    get spiegel() { return blick < 0 ? -1 : 1; },
    punkt([x, y]) { const r = svg.getBoundingClientRect(); return [r.left + r.width * (blick < 0 ? 500 - x : x) / 500, r.top + r.height * y / 500]; },
    geste() { if (ruhig || art === 'geht') return Promise.resolve(); return new Promise((ok) => { ende(); still(); fertig = ok; art = 'zeigt'; t = 0; }); },
    gehe(r = 1) { const n = r * (m.blick || 1); if (n !== blick) { von = dreh < .5 ? von : blick; blick = n; dreh = 0; } if (art !== 'geht') { still(); art = 'geht'; p = 0; a = 0; } will = true; if (G) G.los(); return new Promise((ok) => { ende(); fertig = ok; }); },
    halte() { will = false; if (G) G.halt(); },
    weiter(ms) {
      if (dreh < 1) { dreh = Math.min(1, dreh + ms / DREH_MS); kippe(); }
      if (art === 'geht') {
        if (G) { const h = G.weiter(ms); x = G.x; if (h) f.setze(h); if (G.steht) { art = 'ruht'; f.setze(W.ruhe(m)); ende(); } return true; }
        const vor = anteil(artB, p); a = Math.min(1, Math.max(0, a + (will || artB === 'huepft' && p > .02 ? 1 : -1) * ms / 260)); p += ms / M.zyklus; let w = anteil(artB, Math.min(1, p)) - vor;
        if (p >= 1) { p -= 1; w += anteil(artB, p); if (!will && (artB === 'huepft' || artB === 'springt')) a = 0; } x += M.weg * w * (artB === 'huepft' || artB === 'springt' ? 1 : a);
        if (!will && a === 0) { art = 'ruht'; p = 0; f.setze(ruhe(m)); ende(); } else f.setze(schritt(m, p, artB === 'huepft' || artB === 'springt' ? 1 : a)); return true;
      }
      if (art === 'spielt') { t += ms; if (t >= bu.ms) { art = 'ruht'; still(); ende(); } else f.setze(bu.bild(t)); return true; }
      if (art === 'zeigt') { t += ms; if (t >= m.geste.ms) { art = 'ruht'; f.setze(W.ruhe(m)); ende(); } else f.setze(W.geste(m, t / m.geste.ms)); return true; }
      if (ruhig || !regt) return dreh < 1;
      if (art === 'regt') { t += ms; if (t >= REGUNG_MS) { art = 'ruht'; warte = 12000 + 14000 * zufall(); f.setze(W.ruhe(m)); } else f.setze(W.regung(m, t / REGUNG_MS)); return true; }
      warte -= ms; if (warte <= 0) { art = 'regt'; t = 0; } return dreh < 1;
    },
  };
}
