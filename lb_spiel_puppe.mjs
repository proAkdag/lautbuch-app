import KINDER from './lb_fig_kinder.mjs';
import * as MENSCH from './lb_regung.mjs';
import * as TIER from './lb_fig_tier.mjs';
import { buehne } from './lb_fig_buehne.mjs';
const { figurVon, weich } = MENSCH;

export function puppe(L, platz, name, ansicht = 'seite') {
  const { svg: text, mass: m } = KINDER[name][ansicht], d = document.createElement('div'); d.innerHTML = text; const bild = d.firstElementChild;
  for (const [k, v] of Object.entries({ position: 'absolute', left: '10%', top: '0', width: '80%', height: '100%', overflow: 'visible' })) bild.style[k] = v;
  platz.append(bild);
  const B = m.tier ? TIER : MENSCH, f = figurVon(bild), bu = buehne(bild, () => B.stehen(m, 0), m), P = {
    svg: bild, mass: m, x: 0, blick: 1, y: 0,
    stelle() { platz.style.transform = `translate(${P.x.toFixed(2)}px, ${P.y.toFixed(2)}px) scaleX(${P.blick})`; },
    haltung(h) { f.setze({ ...bu.ruhe(), ...h }); },
    spiele(s, bis = 0) { bu.los(s); return L.bild((t) => { if (bu.szene !== s) return false; if (bis && t >= bis) { f.setze(bu.bild(bis)); return false; } if (t >= s.ms) { bu.aus(); f.setze(bu.ruhe()); return false; } f.setze(bu.bild(t)); }); },
    wende(b, ms = 220) { const von = P.blick; if (von === b) return Promise.resolve(); return L.bild((t) => { const u = Math.min(1, t / ms), c = Math.cos(Math.PI * u) * von; P.blick = u >= 1 ? b : Math.abs(c) < .05 ? .05 * b : c; P.stelle(); return u < 1; }); },
    geh(weg, tempo = 1) {
      const h = platz.offsetHeight, je = 2 * m.schritt / .6 * h / 500, x0 = P.x, n = Math.abs(weg) / je, ms = Math.max(350, n * m.zyklus / tempo) * 1.15; bu.aus();
      return L.bild((t) => { const u = Math.min(1, t / ms), s = weich(u); P.x = x0 + weg * s; P.stelle(); if (u >= 1) { f.setze(bu.ruhe()); return false; } f.setze(B.schritt(m, (n * s + .3) % 1, Math.min(1, 7 * u * (1 - u)))); });
    },
  };
  f.setze(B.stehen(m, 0)); return P;
}
