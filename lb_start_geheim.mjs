import { regie } from './lb_spiel_regie.mjs';
import { zimmer } from './lb_spiel_zimmer.mjs';
import { hatschi, niesen } from './lb_spiel_wind.mjs';
import { meer, nachDerFlut, tropfen } from './lb_spiel_meer.mjs';
import { turm } from './lb_spiel_turm.mjs';
import { besuch, besuchWeg, topf } from './lb_spiel_besuch.mjs';
import { gaehnen } from './lb_spiel_gaehnen.mjs';
import { licht as lichtAus } from './lb_spiel_licht.mjs';
import { maus } from './lb_spiel_maus.mjs';
import { dackel } from './lb_spiel_dackel.mjs';
import { berg, bergHimmel, blueten, bluehe, brett, klopfspiel, pflanze, plumps, stiefel } from './lb_spiel_grund.mjs';
import { leben, ruhe } from './lb_spiel_ruhe.mjs';
import { standbild } from './lb_spiel_ruhig.mjs';
import { neueFassung } from './lb_start_neu.mjs';
import { merke } from './lb_spiel_gestern.mjs';
import { macke } from './lb_fig.mjs';
import LAUTBUCH_WEG_BILDER from './lb_weg_daten.mjs';

(() => {
  'use strict';
  if (!window.LB_START || !window.LB_START.erweitern) return;
  const P = window.LB_START_GEHEIM = Object.assign({ stunde: null, monat: null, takt: 1, zustand: null }, window.LB_START_GEHEIM || {});

  let nachtWahl = null;

  LB_START.erweitern((ctx) => {
    const { raum } = ctx, ruhig = () => ctx.ruhig();
    raum.querySelectorAll('[class^="sg-"], [class*=" sg-"]').forEach((e) => e.remove());
    const jetzt = new Date(), Z = zimmer(ctx, { stunde: P.stunde ?? jetzt.getHours(), monat: P.monat ?? jetzt.getMonth() + 1 }, nachtWahl); if (!Z) return null;
    const R = regie({ ruhig }), halt = new AbortController(), signal = halt.signal;
    const el = (cls) => { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };

    const ton = () => 'sg-licht sg-zeit-' + (nachtWahl !== null && nachtWahl !== (Z.tageszeit === 'nacht') ? nachtWahl ? 'nacht' : 'tag' : Z.tageszeit), licht = el(ton()), dunkel = el('sg-dunkel'), s = dunkel.style; raum.append(licht, dunkel); ctx.verblasst(licht); ctx.verblasst(dunkel);
    s.opacity = Z.nacht ? '1' : '0'; s.setProperty('--sg-x', (Z.links + Z.rechts) / 2 + 'px'); s.setProperty('--sg-y', Z.K.top - (Z.K.top - Z.oben) * .4 + 'px');
    s.setProperty('--sg-lx', Z.lampe.x + Z.lampe.w * .43 + 'px'); s.setProperty('--sg-ly', Z.lampe.y + Z.lampe.w * .8 + 'px'); Z.dunkel = dunkel;

    const himmel = Z.fenster.teile.himmel, laute = Z.daten.laute || []; let uhr = 0;
    const sterne = () => { himmel.querySelectorAll('.sg-stern').forEach((e) => e.remove()); if (Z.nacht) [[.18, .14], [.5, .08], [.42, .24], [.84, .36], [.2, .38], [.62, .38]].forEach(([x, y], k) => { const e = el('sg-stern'); e.textContent = laute.length ? String(laute[k % laute.length]) : ''; e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%'; himmel.append(e); }); }; sterne(); bergHimmel(Z);
    const schalte = Z.schalte; Z.schalte = (an, ms) => { schalte(an, ms); nachtWahl = an; licht.className = ton(); s.opacity = an ? '1' : '0'; dunkel.animate([{ opacity: an ? 0 : 1 }, { opacity: an ? 1 : 0 }], { duration: ms, easing: 'ease-in-out' }); sterne(); himmel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms }); bergHimmel(Z); };
    if (Z.jahreszeit !== 'sommer' && !ruhig()) uhr = setTimeout(() => { for (let k = 0; k < 6; k++) { const f = el('sg-' + (Z.jahreszeit === 'winter' ? 'flocke' : 'blatt')); f.style.left = 8 + k * 15 + '%'; f.style.top = '-8%'; himmel.append(f); f.animate([{ transform: 'translate(0, 0) rotate(0deg)' }, { transform: `translate(${k % 2 ? 8 : -8}px, ${Z.fenster.h * 1.1}px) rotate(${Z.jahreszeit === 'winter' ? 0 : 200}deg)` }], { duration: 9000 + k * 1300, delay: k * 1700, easing: 'linear' }).onfinish = () => f.remove(); } }, 4000);

    Z.plaetze.forEach((q, i) => {
      const d = q.daten || {}, turm = (LAUTBUCH_WEG_BILDER.farbe || {}).leuchtturm, r = ctx.lage.buecher[i]; if (q.leer) return;
      if (d.fertig && turm && q.ruecken) { const t = new Image(); t.className = 'sg-turm'; t.src = turm; t.alt = ''; q.ruecken.append(t); }
      if (d.hier) { const b = el('sg-band'); q.knopf.before(b); Object.assign(b.style, { left: r.links + (r.rechts - r.links) * .62 + 'px', top: Z.K.top - 9 + 'px', height: Z.VH * (Z.schmal ? .05 : .07) + 'px' }); }
    });

    const MOMENTE = { hatschi, meer, turm, besuch, gaehnen, licht: lichtAus, maus, dackel }; let tierTipps = 0, gegaehnt = false;
    const ohneNeu = neueFassung(raum);
    topf(Z); blueten(Z); nachDerFlut(Z);
    const spiele = async (name, ...mehr) => { if (R.spielt) return false; R.still('ruhe'); R.still('leben'); const r = await R.spiele(name, async (L) => { if (ruhig()) await standbild(name, L, Z); else await MOMENTE[name](L, Z, ...mehr); merke(name); }); leerlauf(); return r; };
    const klein = (name, fn) => { if (!ruhig()) R.nebenbei(name, (L) => fn(L, Z)); };
    const erstKlein = (name, fn) => {
      let soll = 0, ist = 0, dran = false; return () => {
        if (ruhig()) { spiele(name); return; } if (R.spielt) return; soll = Math.min(soll + 1, ist + 1); if (dran) return; dran = true; R.still('ruhe'); R.still('leben');
        const weiter = async (L, ms) => { const t = performance.now(); while (soll <= ist) { if (performance.now() - t >= ms) return 0; await L.warte(50); } return ++ist; };
        R.nebenbei(name, async (L) => { L.danach(() => { dran = false; }); await fn(L, Z, (ms) => weiter(L, ms)); }).then(() => { dran = false; if (ist < 4) { leerlauf(); return; } soll = ist = 0; spiele(name); });
      };
    };
    const lamaTipp = erstKlein('hatschi', niesen), bootTipp = erstKlein('meer', tropfen); let bergDran = false;
    const bergTipp = () => { if (R.spielt || bergDran) return; bergDran = true; klein('berg', (L) => { L.danach(() => { bergDran = false; }); return berg(L, Z); }); if (ruhig()) { bergDran = false; Z.schalte(!Z.nacht, 1); } };
    const klopf = klopfspiel(R, Z, () => { if (!R.spielt) spiele('maus'); });
    const leerlauf = () => { R.still('ruhe'); R.still('leben'); if (R.spielt) return; R.nebenbei('ruhe', (L) => ruhe(L, Z, P.takt)); R.nebenbei('leben', (L) => leben(L, Z, P.takt)); };

    const in_ = (q, x, y, min = 48) => { if (!q) return false; const mx = Math.max(0, (min - q.w) / 2), my = Math.max(0, (min - q.h) / 2); return x >= q.x - mx && x <= q.x + q.w + mx && y >= q.y - my && y <= q.y + q.h + my; };
    const amBuch = (x, y) => ctx.lage.buecher.findIndex((r) => x >= r.links && x <= r.rechts && y >= r.oben && y <= r.unten), K = Z.K;
    const flaechen = [
      [Z.lama && { x: Z.rechts, y: Z.lama.y, w: Math.max(Z.lama.h * .5, 48), h: Z.lama.h * .8 }, lamaTipp], [Z.lampe, () => spiele('licht')], [Z.bilder.boot, bootTipp],
      [Z.bilder.pflanze, () => klein('pflanze', pflanze)], [Z.bilder.berg, bergTipp],
      [Z.fenster, () => { if (Z.nacht || (Z.muede && !gegaehnt)) { gegaehnt = true; spiele('gaehnen'); } else spiele('besuch'); }],
      ...Z.bewohner.map((b) => [{ x: b.x, y: b.y, w: b.w * .92, h: b.h }, () => { if (R.spielt) return; if (++tierTipps % 3) macke(b.f); else spiele('turm'); }]),
      [Z.tuer, () => spiele('maus')], [Z.stiefel, () => klein('stiefel', stiefel)], [{ x: K.left, y: Z.hinten, w: K.width, h: K.bottom - Z.hinten + 4 }, (x) => klein('brett', (L) => brett(L, Z, x))],
    ];
    raum.addEventListener('click', (ev) => {
      const { clientX: x, clientY: y } = ev; if (ev.target.closest('button') || amBuch(x, y) >= 0 || !ctx.still()) return;
      const f = flaechen.find(([q]) => in_(q, x, y)); if (f) f[1](x, y); else if (y > K.bottom) { if (!ruhig()) klopf.tipp(x, y); } else klein('blüte', (L) => bluehe(L, Z, x, y));
    }, { signal });
    const finger = new Map(); let leer = [];
    raum.addEventListener('pointerdown', (ev) => {
      const { clientX: x, clientY: y } = ev, i = amBuch(x, y), t = performance.now(); leerlauf();
      if (i >= 0 && Z.plaetze[i].leer) { leer = leer.filter((q) => t - q < 1600); leer.push(t); if (leer.length === 3) { leer = []; klein('plumps', (L) => plumps(L, Z, i)); } }
      if (y > K.bottom && i < 0) { finger.set(ev.pointerId, x); const w = [...finger.values()]; if (w.length === 2 && Math.abs(w[0] - w[1]) > Z.VW * .22 && !R.spielt) { klopf.aus(); setTimeout(klopf.aus, 60); spiele('dackel', w); } }
    }, { capture: true, signal });
    for (const n of ['pointerup', 'pointercancel']) raum.addEventListener(n, (ev) => finger.delete(ev.pointerId), { capture: true, signal });
    if (ctx.begleit) ctx.begleit.addEventListener('click', () => { klopf.aus(); R.halt(); besuchWeg(Z); }, { capture: true, signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { klopf.aus(); R.halt(); } }, { signal });
    leerlauf();

    Object.assign(P, { spiele, regie: R, zimmer: Z, momente: Object.keys(MOMENTE), flaechen });
    P.zustand = () => ({ nacht: Z.nacht, tageszeit: Z.tageszeit, jahreszeit: Z.jahreszeit, bewohner: Z.bewohner.length, lama: !!Z.lama, spielt: R.spielt });
    return { aus() { klopf.aus(); R.halt(); halt.abort(); ohneNeu(); clearTimeout(uhr); besuchWeg(Z); himmel.querySelectorAll('.sg-flocke, .sg-blatt').forEach((e) => e.remove()); Z.bewohner.forEach((b) => b.f.halte(true)); } };
  });
})();
export default window.LB_START_GEHEIM;
