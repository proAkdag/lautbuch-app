import { ruhig } from './lb_bewegung.mjs';

const sv = (name, attr, kinder = []) => { const e = document.createElementNS('http://www.w3.org/2000/svg', name); for (const k in attr) e.setAttribute(k, attr[k]); e.append(...kinder); return e; };

const ECKEN = 72, KNUELLEN = 380, ZIEHEN = [300, 780];
const FALLHOEHE = 95, DREHUNG = -26;
const weich = (x) => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, klemm = (x) => Math.min(1, Math.max(0, x));
const farbe = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mische = (a, b, u) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(' ')})`;
const KNICKE = [.9, -.5, .35, -1, .7, -.15, 1, -.75, .2, -.9, .8, -.4], KNITTER = Array.from({ length: ECKEN }, (_, i) => { const p = i / ECKEN * 12, k = Math.floor(p), u = p - k; return KNICKE[k] * (1 - u) + KNICKE[(k + 1) % 12] * u; });

export function wirdStein({ platte, karte, schale, n }) {
  const form = schale.querySelector(`[data-teil="stein-${n}"]`), m = form && form.parentNode.getScreenCTM();
  if (ruhig() || !m) { karte.remove(); return { da: Promise.resolve(), weg() {} }; }
  const pfad = form.querySelector('path'), p = platte.getBoundingClientRect(), k = karte.getBoundingClientRect(), klein = m.a, gross = Math.min(k.width * .2, 150) / 46;
  const L = pfad.getTotalLength(), dicht = Array.from({ length: 240 }, (_, i) => { const q = pfad.getPointAtLength(L * i / 240); return [Math.atan2(q.y, q.x), Math.hypot(q.x, q.y)]; });
  const rand = Array.from({ length: ECKEN }, (_, i) => {
    const w = i / ECKEN * 2 * Math.PI - Math.PI, c = Math.cos(w), s = Math.sin(w), r = Math.min(k.width / 2 / Math.abs(c || 1e-6), k.height / 2 / Math.abs(s || 1e-6));
    const st = dicht.reduce((a, b) => Math.abs(b[0] - w) < Math.abs(a[0] - w) ? b : a)[1]; return { c, s, r, st };
  });
  const papier = farbe('#fffaf0'), stein = farbe(pfad.getAttribute('fill') || '#aaa297');
  const flaeche = sv('path', { stroke: '#2c1810', 'stroke-linejoin': 'round' }), schatten = sv('path', { fill: '#2a2520', 'fill-opacity': '.2' }), falten = sv('path', { fill: 'none', stroke: '#2c1810', 'stroke-opacity': '.28', 'stroke-linecap': 'round' });
  const svg = sv('svg', { class: 'kt-steinflug', viewBox: `0 0 ${p.width} ${p.height}`, 'aria-hidden': 'true' }, [schatten, flaeche, falten]);
  platte.append(svg);
  const von = [k.left + k.width / 2 - p.left, k.top + k.height / 2 - p.top], nach = [m.e - p.left, m.f - FALLHOEHE * m.d - p.top], hoch = Math.min(von[1], nach[1]) - 26;
  karte.classList.add('geht'); karte.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards', easing: 'ease' });
  const male = (t) => {
    const q = weich(klemm(t / KNUELLEN)), z = weich(klemm((t - ZIEHEN[0]) / (ZIEHEN[1] - ZIEHEN[0]))), knick = Math.sin(Math.PI * klemm(t / (KNUELLEN * 1.15)));
    const f = Math.exp(Math.log(klein / gross) * z), w = (DREHUNG * z + 9 * knick) * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), v = 1 - z;
    const x = v * v * von[0] + 2 * v * z * (von[0] + nach[0]) / 2 + z * z * nach[0], y = v * v * von[1] + 2 * v * z * hoch + z * z * nach[1];
    const punkt = (r, a, b) => [(x + (a * c - b * s) * r).toFixed(1), (y + (a * s + b * c) * r).toFixed(1)].join(' ');
    const lage = rand.map((e, i) => punkt((e.r + (e.st * gross - e.r) * q) * (1 + .15 * knick * KNITTER[i]) * f, e.c, e.s)), d = 'M' + lage.join('L') + 'Z';
    flaeche.setAttribute('d', d); schatten.setAttribute('d', d); schatten.setAttribute('transform', `translate(${(9 * v + 1.6).toFixed(1)} ${(13 * v + 2.4).toFixed(1)})`);
    flaeche.setAttribute('fill', mische(papier, stein, klemm(q * 1.2 - .2))); flaeche.setAttribute('stroke-width', String((2 + (4.2 * gross * .62 - 2) * q) * f + 4.2 * klein * .38 * z));
    const g = rand[0].r * (1 - q) + 23 * gross * q;
    falten.setAttribute('d', [[-.6, -.3, -.1, .06], [-.1, .06, .55, -.24], [-.1, .06, .02, .42], [.55, -.24, .62, .2]].map(([a, b, a2, b2]) => 'M' + punkt(g * f, a, b) + 'L' + punkt(g * f, a2, b2)).join(''));
    falten.setAttribute('stroke-width', String(3 * f)); falten.setAttribute('opacity', String(knick * (1 - z)));
  };
  let lebt = true; const t0 = performance.now(); male(0);
  const da = new Promise((ok) => {
    const takt = (t) => { if (!lebt) return ok(); const u = Math.min(ZIEHEN[1], Math.max(0, t - t0)); male(u); if (u < ZIEHEN[1]) requestAnimationFrame(takt); else ok(); };
    requestAnimationFrame(takt); setTimeout(ok, ZIEHEN[1] + 400);
  });
  return { da: da.then(() => { karte.remove(); }), weg() { lebt = false; karte.remove(); svg.remove(); } };
}
