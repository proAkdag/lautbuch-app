import { figur } from './lb_fig.mjs';
import { ton, schleife } from './lb_ton.mjs';

const RUHE = { transform: 'none', opacity: '1' };

export function regie({ ruhig }) {
  let lauf = null; const neben = new Set();
  const neu = (name) => {
    let tot = false; const uhren = new Set(), bilder = new Set(), bewegt = new Set(), dinge = [], figuren = [], klaenge = [], zurueck = [];
    const eigen = (e) => dinge.some((d) => d === e || d.contains(e));
    const L = {
      name, get tot() { return tot; }, get ruhig() { return ruhig(); },
      warte: (ms) => new Promise((ok) => { if (tot) return; const u = setTimeout(() => { uhren.delete(u); ok(); }, ms); uhren.add(u); }),
      nach(ms, fn) { if (tot) return; const u = setTimeout(() => { uhren.delete(u); if (!tot) fn(); }, ms); uhren.add(u); },
      neben(fn) { if (!tot) Promise.resolve().then(() => (tot ? null : fn())).catch((e) => console.warn(e)); },
      ding(ziel, cls = '', inhalt = '', lage = {}) {
        const e = document.createElement('div'); e.className = 'sg-ding ' + cls; e.setAttribute('aria-hidden', 'true'); if (inhalt) e.innerHTML = inhalt;
        L.lage(e, lage); if (!tot) { ziel.append(e); dinge.push(e); } return e;
      },
      lage(e, o) { for (const k in o) e.style[k] = typeof o[k] === 'number' && k !== 'opacity' && k !== 'zIndex' ? o[k].toFixed(1) + 'px' : o[k]; return e; },
      bewege(e, kf, ms, o = {}) {
        if (tot || !e) return new Promise(() => {});
        const a = e.animate(kf, { duration: Math.max(1, ms), easing: 'ease-in-out', fill: 'both', ...o }); a.id = 'sg-' + name; bewegt.add(a);
        return L.warte(Math.max(1, ms) * (o.iterations || 1) + (o.delay || 0));
      },
      bild: (fn) => new Promise((ok) => {
        if (tot) return; let t0 = 0, vor = 0; const s = { id: 0 }; bilder.add(s);
        const schritt = (t) => { if (tot) return; if (!t0) t0 = vor = t; const d = Math.min(50, t - vor); vor = t; if (fn(t - t0, d) === false) { bilder.delete(s); ok(); return; } s.id = requestAnimationFrame(schritt); };
        s.id = requestAnimationFrame(schritt);
      }),
      figur(platz, wer, w) { const f = figur(platz, wer, w); if (f) figuren.push(f); return f; },
      ton(n, { nach = 0, laut = .5 } = {}) { if (ruhig()) return; if (nach) L.nach(nach, () => ton(n, { laut })); else if (!tot) ton(n, { laut }); },
      schleife(n, laut = .3) { if (tot || ruhig()) return () => {}; const s = schleife(n, { laut }); klaenge.push(s); return s; },
      danach(fn) { zurueck.push(fn); },
      raeume(sofort) {
        if (tot) return; tot = true;
        uhren.forEach(clearTimeout); uhren.clear(); bilder.forEach((s) => cancelAnimationFrame(s.id)); bilder.clear(); klaenge.forEach((s) => s());
        for (const f of figuren) f.halte(true);
        for (const a of bewegt) {
          const e = a.effect && a.effect.target; if (!e) continue;
          if (sofort && eigen(e)) { try { a.pause(); } catch {} continue; }
          if (sofort && a.effect.composite !== 'add' && a.playState !== 'idle') { const g = getComputedStyle(e), jetzt = { transform: g.transform, opacity: g.opacity }; a.cancel(); e.animate([jetzt, { ...RUHE, opacity: getComputedStyle(e).opacity }], { duration: 220, easing: 'ease-out' }); } else a.cancel();
        }
        for (const fn of zurueck.reverse()) try { fn(); } catch (e) { console.warn(e); }
        const weg = () => { for (const f of figuren) f.zu(); for (const e of dinge) e.remove(); for (const a of bewegt) try { a.cancel(); } catch {} };
        const sichtbar = sofort ? dinge.filter((e) => e.isConnected && !dinge.some((d) => d !== e && d.contains(e))) : [];
        if (!sichtbar.length) { weg(); return; }
        const b = sichtbar.map((e) => e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }));
        b[0].onfinish = b[0].oncancel = weg;
      },
    };
    return L;
  };
  const R = {
    get spielt() { return lauf ? lauf.name : null; },
    async spiele(name, fn) {
      if (lauf) return false; const L = lauf = neu(name);
      L.nach(40000, () => { console.warn('Moment ohne Ende: ' + name); R.halt(); });
      try { await fn(L); } catch (e) { console.warn(e); }
      if (lauf === L) { lauf = null; L.raeume(false); }
      return true;
    },
    async nebenbei(name, fn) { if (neben.size > 7) return; const L = neu(name); neben.add(L); try { await fn(L); } catch (e) { console.warn(e); } if (neben.delete(L)) L.raeume(false); },
    still(name) { for (const n of [...neben]) if (n.name === name) { neben.delete(n); n.raeume(true); } },
    halt() { const L = lauf; lauf = null; if (L) L.raeume(true); for (const n of [...neben]) { neben.delete(n); n.raeume(true); } },
  };
  return R;
}
