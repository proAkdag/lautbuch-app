import { el, s, WEG, ruhig, KURVE, zu, warte, ortSvg, ausgeschnitten, zeichenVom, schreibhausBild, feuerSvg, kieselSvg } from './lb_land_basis.mjs';
import { zeichne, PLATZ, W, H, stelle, masstab, blick, knopfWeite, knopfStelle, SCHREIBHAUS, SCHREIB_AM } from './lb_land_karte.mjs';
import { festhalten } from './lb_land_papier.mjs';
import { wandern } from './lb_land_wandern.mjs';
import { laeufer, TEMPO } from './lb_land_gang.mjs';
import { kamera } from './lb_land_fahrt.mjs';
import { figurBild } from './lb_fig.mjs';
import { spieleOrt, haltOrt, leiseRegie } from './lb_orte_leben.mjs';
import { klang, ortKlang, leise } from './lb_klang.mjs';
import { verdeckt, beiVerdeckt } from './lb_verdeckt.mjs';
const SCHWELLE = 7;
const HALTEN = 900;
const AUSROLLEN = 90;
const KAMERA = ['neu', 'wind', 'bruch', 'alt'];
const DINGE = { truhe: 'Schatz', staffelei: 'Bilder', radio: 'Radio' };
const INSEL = { x: 1145, y: 738, breit: 2170, hoch: 1440 };
const FERN = .32;
const FINGER = 44;

export function land(platz, daten, rufe = {}, opt = {}) {
  const wurzel = el('div', 'lb-land'), melde = (t) => { if (opt.protokoll) opt.protokoll(t); }; platz.append(wurzel);
  const art = [opt.kamera, new URLSearchParams(location.search).get('kamera')].find(k => KAMERA.includes(k)) || 'neu';
  const seiten = new Set(); let D = daten, A = null, ganz = false, geschlossen = false, pausiert = false, tR = 0;

  let ab = null, zuletzt = 0, stumm = 0, flug = null;
  wurzel.addEventListener('pointerdown', (e) => { if (!A) return; if (!e.isPrimary) { ab = null; return; }
    const fuhr = A.W && A.W.fuehrt || A.kam.faehrt; flug = null; A.kam.halt(); if (A.W) A.W.lass();
    ab = { t: performance.now(), rollte: performance.now() - zuletzt < AUSROLLEN && !fuhr, x: A.roll.scrollLeft, y: A.roll.scrollTop }; }, true);
  const istTipp = () => { const jetzt = performance.now(); return jetzt >= stumm && !!ab && !ab.rollte && jetzt - ab.t < HALTEN && Math.hypot(A.roll.scrollLeft - ab.x, A.roll.scrollTop - ab.y) < SCHWELLE; };
  const tippbar = (e, fn, name) => { e.type = 'button'; e.setAttribute('aria-label', name); e.__tu = fn; e.addEventListener('click', (ev) => { ev.stopPropagation(); if (ev.detail === 0 || !(ganz && e.closest('.ld-roll')) && istTipp()) fn(ev); }); return e; };

  const heimBild = el('img'); heimBild.alt = ''; heimBild.draggable = false;
  const heim = tippbar(el('button', 'ld-heim', [el('span', 'ld-heim-pfeil'), el('span', 'ld-heim-bild', heimBild)]), () => { melde('zurück zu mir'); api.heim(); }, 'zurück zu mir');
  const nahBild = heimBild.cloneNode(), weltKnopf = tippbar(el('button', 'ld-ganz', [s('svg', { viewBox: '0 0 54 50', 'aria-hidden': 'true' }, [WEG.pfad('M4 12 19 6l16 6 15-6v32l-15 6-16-6-15 6z', 'ld-gk-blatt'), WEG.pfad('M19 6v32M35 12v32', 'ld-gk-falz'), WEG.pfad('M10 30q6 -10 13 -4t11 -4 11 -4', 'ld-gk-weg')]), el('span', 'ld-heim-bild ld-nah-bild', nahBild)]), () => ganz ? hinein(null) : hinaus(), 'ganze Welt');
  wurzel.append(heim, weltKnopf);

  const seite = (D, start = {}) => {
    const breit = wurzel.clientWidth, hoch = wurzel.clientHeight, S = masstab(breit, hoch), ids = D.orte.map(q => q.id), stand = D.orte.map(q => q.stand);
    if (ids.length !== PLATZ.length) throw new Error(`lb_land: ${ids.length} Orte, die Karte hat ${PLATZ.length} Plätze`);
    const hierI = stand.indexOf('hier') >= 0 ? stand.indexOf('hier') : Math.max(0, stand.lastIndexOf('meister')), B = zeichne(ids, stand, !!D.schreiben), weit = knopfWeite(S);
    const box = el('div', 'ld-seite' + (start.davor ? ' ld-sofort' : '')), roll = el('div', 'ld-roll'), boden = el('div', 'ld-boden'), welt = el('div', 'ld-welt'), fahrt = el('div', 'ld-fahrt' + (art === 'alt' ? '' : ' ld-schwebt')); box.append(roll); roll.append(boden); boden.append(fahrt); fahrt.append(welt); welt.append(...B.boden);
    boden.style.width = W * S + 'px'; boden.style.height = H * S + 'px'; welt.style.width = W + 'px'; welt.style.height = H + 'px'; welt.style.transform = `scale(${S})`; wurzel.style.setProperty('--ld-finger', Math.max(48, 46 / S) + 'px'); wurzel.style.setProperty('--ld-knopf', weit + 'px');
    if (start.davor) wurzel.insertBefore(box, start.davor); else wurzel.prepend(box);
    const K = { art, kam: kamera(roll, fahrt), box, roll, boden, welt, B, D, ids, stand, hierI, s: S, w: W, h: H, breit, hoch, PLATZ, wege: B.wandern, orte: [], figur: null, W: null, ganz: () => ganz, gross: 1, sicht: null, fest: false };
    K.wind = (an) => { K.windstill = !an; box.classList.toggle('ld-windstill', !an); welt.querySelectorAll('.ld-lebendig.ld-sichtbar').forEach(e => { if (e.__lebt) an && !pausiert ? e.__lebt.play() : e.__lebt.pause(); }); };
    K.punkt = (x, y) => { const b = welt.getBoundingClientRect(), m = b.width / W; return [(x - b.left) / m, (y - b.top) / m]; };
    K.heran = (i, sofort) => { if (!ganz) return 0; hinein(i, sofort); return sofort || ruhig() ? 0 : 950; };
    K.folgeGanz = (P, dt) => folgeGanz(P, dt);
    const setze = (e, x, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; welt.append(e); return e; };

    D.orte.forEach((q, i) => { const [x, y] = PLATZ[i], st = q.stand, w = WEG.teile.find(t => t.id === q.id), name = w.zeichen.join(' ').trim() || 'Leuchtturm', O = stelle(i);
      for (const [bx, by, b] of B.wald(i)) setze(b, bx, by);
      const o = tippbar(el('button', `ld-ort ld-${st}${w.ziel ? ' ld-ziel' : ''}`, ortSvg(q.id, 1.62, st === 'hier' || st === 'offen' ? q.perlen || [] : [])), () => { if (K.W) K.W.besuche(i); else if (!zu(st)) setTimeout(() => { if (!geschlossen && rufe.ort) rufe.ort(q.id); }, K.heran(i)); }, name);
      o.dataset.ort = q.id; K.orte.push(setze(o, x, y));
      const ding = (art, p, inhalt, wort, ruf, zustand, id, am = q.id) => { const d = tippbar(el('button', `ld-ding ld-${art}-ding${DINGE[art] ? ' ld-knopf' : ''}${zustand === 'offen' ? ' ld-licht' : zustand === 'gold' ? ' ld-voll' : ''}`, inhalt), () => { const tu = () => { melde(`${art} · ${am}${id ? ' · ' + id : ''}`); ruf(); }; if (K.W) K.W.zumDing(d, tu); else tu(); }, wort); d.dataset.am = am; d.dataset.art = art; if (id) d.dataset.id = id; return setze(d, x + p[0], y + p[1]); };
      if (!zu(st)) { const reihe = Object.keys(DINGE).filter(a => q[a]); for (const art of reihe) ding(art, knopfStelle(reihe.indexOf(art), reihe.length, weit), zeichenVom(art), DINGE[art], () => rufe[art] && rufe[art](q.id), q[art]);
        (q.buecher || []).slice(0, 2).forEach((b, k) => ding('buch', O.buch[k], ausgeschnitten('ding-buch'), 'Buch', () => rufe.buch && rufe.buch(q.id, b.id), b.zustand || 'offen', b.id));
        if (q.kiesel) ding('kiesel', st === 'meister' ? O.kiesel : O.kieselHier, kieselSvg(q.kiesel), 'Stolpersteine', () => rufe.kiesel && rufe.kiesel(q.id)); }
      if (i === 0 && D.haus) ding('haus', O.haus, ausgeschnitten('ding-haus'), 'Zimmer', () => rufe.haus && rufe.haus(), D.haus.neu ? 'offen' : null);
      if (i === SCHREIB_AM && D.schreiben) ding('schreib', [SCHREIBHAUS[0] - x, SCHREIBHAUS[1] - y], schreibhausBild(), 'Schreibplatz', () => rufe.schreiben && rufe.schreiben(), D.schreiben.neu ? 'offen' : null);
      if (i === hierI && D.feuer) ding('feuer', st === 'meister' ? O.feuerGold : O.feuer, feuerSvg(), 'Wiederholen', () => rufe.feuer && rufe.feuer()); });
    if (D.feuer) { const [fx, fy] = stand[hierI] === 'meister' ? stelle(hierI).feuerGold : stelle(hierI).feuer; B.wandern.sperren.push([PLATZ[hierI][0] + fx, PLATZ[hierI][1] + fy + 24, 34, 15]); }
    const belegt = {}; (D.bewohner || []).forEach((b, nr) => { const i = ids.indexOf(b.ort); if (i < 0) return; const k = belegt[i] = (belegt[i] ?? -1) + 1, Q = stelle(i).wohnt, q = Q[k] || [Q[k % Q.length][0] + 34, Q[k % Q.length][1] + 26], e = el('div', 'ld-bewohner' + (b.drinnen ? ' ld-drinnen' : ''), el('div', 'ld-lebt')); e.dataset.bewohner = b.s; e.dataset.ort = b.ort; e.firstChild.style.setProperty('--ld-d', -(nr * 1.7 % 5) + 's'); setze(e, PLATZ[i][0] + q[0], PLATZ[i][1] + q[1]); fassbar(e); });

    function fassbar(e) { let q = null; const lage = () => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.e, m.f]; }, haus = welt.querySelector('.ld-haus-ding'), Z = opt.zimmer,
        in_ = (ev, z, luft) => { const r = z.getBoundingClientRect(); return ev.clientX > r.left - luft && ev.clientX < r.right + luft && ev.clientY > r.top - luft && ev.clientY < r.bottom + luft; }, ueber = (ev) => Z && in_(ev, Z, 0) ? Z : haus && in_(ev, haus, 10) ? haus : null,
        zeigeZiel = (z) => { if (Z) Z.classList.toggle('nimmt', z === Z); if (haus) haus.classList.toggle('ld-nimmt', z === haus); };
      const an = (ev) => { const [x, y] = lage(), [px, py] = K.punkt(ev.clientX, ev.clientY); q = { x: ev.clientX, y: ev.clientY, dx: x - px, dy: y - py, zieht: false }; };
      const zug = (ev) => { if (!q) return; if (!q.zieht && Math.hypot(ev.clientX - q.x, ev.clientY - q.y) < SCHWELLE) return; if (!q.zieht) { q.zieht = true; if (K.W) K.W.gefasst(e); e.getAnimations().forEach(a => a.cancel()); e.classList.add('ld-gezogen'); } const [x, y] = K.punkt(ev.clientX, ev.clientY); e.style.transform = `translate(${x + q.dx}px,${y + q.dy}px)`; zeigeZiel(ueber(ev)); };
      const los = (ev) => { if (!q) return; const war = q; q = null; e.classList.remove('ld-gezogen'); zeigeZiel(null); if (!war.zieht) { if (ev.type === 'pointerup' && istTipp() && K.W) K.W.begegne(e); return; } if (!K.W) { e.style.transform = ''; return; } const [x, y] = lage(); if (ev.type === 'pointerup' && ueber(ev)) { K.W.insHaus(e, x, y); return; } melde('abgelegt · ' + e.dataset.bewohner); K.W.abgelegt(e, x, y); };
      e.__griff = { an, zug, los }; e.setAttribute('role', 'button'); e.addEventListener('click', (ev) => ev.stopPropagation());
      e.addEventListener('pointerdown', (ev) => { if (!ev.isPrimary || ganz) return; an(ev); try { e.setPointerCapture(ev.pointerId); } catch {} });
      e.addEventListener('pointermove', zug); e.addEventListener('pointerup', los); e.addEventListener('pointercancel', los); e.addEventListener('touchmove', (ev) => { if (q && ev.cancelable) ev.preventDefault(); }, { passive: false }); }

    const grenze = (x, y) => [Math.max(0, Math.min(W * S - breit, x)), Math.max(0, Math.min(H * S - hoch, y))], ziel = (i) => { const [cx, cy] = Array.isArray(i) ? i : blick(i); return grenze(cx * S - breit / 2, cy * S - hoch / 2); };
    K.springe = (i) => { flug = null; if (K.W) K.W.lass(); K.kam.glatt(); const [x, y] = ziel(i); roll.scrollLeft = x; roll.scrollTop = y; };
    K.fliege = (i) => { if (K.W) K.W.lass(); K.kam.glatt(); const [x, y] = ziel(i), x0 = roll.scrollLeft, y0 = roll.scrollTop, weit = Math.hypot(x - x0, y - y0); if (ruhig() || weit < 2) { K.springe(i); return Promise.resolve(); } const ms = Math.min(1500, 520 + weit * .32), t0 = performance.now(), ich = flug = {}, sanft = (u) => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      if (art === 'neu' || art === 'wind') return K.kam.fahre((t) => { const e = sanft(t / ms); return [x0 + (Math.round(x) - x0) * e, y0 + (Math.round(y) - y0) * e]; }, ms).then(() => { if (flug === ich) { flug = null; K.kam.halt(); K.zeigeHeim(); } });
      return new Promise(ok => { const takt = (t) => { if (flug !== ich) return ok(); const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = sanft(u); roll.scrollLeft = x0 + (x - x0) * e; roll.scrollTop = y0 + (y - y0) * e; if (u < 1) requestAnimationFrame(takt); else { flug = null; ok(); K.zeigeHeim(); } }; requestAnimationFrame(takt); }); };
    K.drin = (e, teil = .5) => { const r = e.getBoundingClientRect(), f = wurzel.getBoundingClientRect(); if (!r.width) return false; const x = Math.min(r.right, f.right) - Math.max(r.left, f.left), y = Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top); return x > 0 && y > 0 && x * y >= r.width * r.height * teil; };
    K.zeigeHeim = () => { if (K !== A) return; const da = ganz || !K.figur || K.drin(K.figur); heim.classList.toggle('ld-da', !da); if (!da) { const r = K.figur.getBoundingClientRect(), g = heim.getBoundingClientRect(); heim.firstChild.style.transform = `rotate(${Math.round(Math.atan2(r.top + r.height / 2 - g.top - g.height / 2, r.left + r.width / 2 - g.left - g.width / 2) * 180 / Math.PI)}deg)`; } };
    let takt = 0; roll.addEventListener('scroll', () => { zuletzt = performance.now(); if (!takt) takt = setTimeout(() => { takt = 0; K.zeigeHeim(); }, 140); }, { passive: true });

    if (D.figur && D.figur.wer) { K.figur = tippbar(el('button', 'ld-figur'), () => { K.W.freue(); melde('freut sich'); }, 'meine Figur'); welt.append(K.figur); const [x, y] = PLATZ[hierI], p = start.P || (stand[hierI] === 'meister' ? [x + 142, y + 8] : [x + 90, y + 38]);
      K.W = wandern(K, { start: p, wer: D.figur.wer, traegt: D.figur.traegt || [], tempo: opt.tempo, rufe, melde, gemeistert: opt.gemeistert || ((t) => D.orte.some(q => q.id === t && q.stand === 'meister')), bricht: () => { if (flug) { flug = null; K.kam.halt(); } }, stumm: () => { stumm = performance.now() + 80; } });
      if (start.schreib) K.W.stehtAmHaus(); else if (start.ab !== undefined && !zu(stand[start.ab])) K.W.stehtAn(start.ab);
      heimBild.src = nahBild.src = figurBild(D.figur.wer) || ''; }
    else welt.querySelectorAll('.ld-bewohner').forEach(e => laeufer(e.dataset.bewohner, e.firstChild, { gangart: TEMPO.zuegig, ruhig: true, saat: 1 }));
    weltKnopf.classList.toggle('ld-mit-bild', !!K.figur);
    const auge = new IntersectionObserver((L) => { for (const { target: e, isIntersecting: da } of L) { if (da && e.matches('.ld-klappt, .ld-ort')) e.classList.add('ld-steht'); e.classList.toggle('ld-sichtbar', da); if (e.__lebt) da && !pausiert && !K.windstill ? e.__lebt.play() : e.__lebt.pause(); if (e === K.figur) K.W.wach(da); } }, { root: roll, rootMargin: '80px' });
    welt.querySelectorAll('.ld-ort, .ld-bewohner, .ld-feuer-ding, .ld-figur, .ld-strahl-halter, .ld-lebendig, .ld-klappt').forEach(e => auge.observe(e));
    K.festhalten = festhalten(B.grund, Math.min(2, devicePixelRatio || 1) * S).then(() => { K.fest = true; });
    if (start.haus) { const [x, y] = PLATZ[0], [a, b] = stelle(0).haus; K.springe([x + a + 40, y + b + 70]); } else if (start.schreib) K.springe([SCHREIBHAUS[0], SCHREIBHAUS[1] + 40]); else if (start.scroll) { roll.scrollLeft = start.scroll[0]; roll.scrollTop = start.scroll[1]; } else { K.springe(start.ab ?? hierI); if (start.ab !== undefined && !zu(stand[start.ab]) && K.figur && !K.drin(K.figur, .95)) K.springe([(PLATZ[start.ab][0] + K.W.P[0]) / 2, PLATZ[start.ab][1] - 40]); }
    seiten.add(K); K.schluss = () => { seiten.delete(K); if (K.W) K.W.schluss(); K.kam.weg(); auge.disconnect(); clearTimeout(takt); box.querySelectorAll('canvas').forEach(c => { c.width = c.height = 0; }); box.remove(); };
    return K; };

  wurzel.addEventListener('click', (e) => { if (A && A.W && !ganz && !e.target.closest('button, .ld-bewohner, .ld-wahl') && istTipp()) A.W.tippLand(e.clientX, e.clientY); });
  let maus = null;
  wurzel.addEventListener('pointerdown', (e) => { if (!A || e.pointerType !== 'mouse' || ganz || !e.target.closest('.ld-roll') || e.target.closest('.ld-bewohner, .ld-figur')) return; maus = { x: e.clientX, y: e.clientY, sx: A.roll.scrollLeft, sy: A.roll.scrollTop, vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, t: performance.now(), weit: false }; });
  const mausZug = (e) => { if (!maus) return; const dx = e.clientX - maus.x, dy = e.clientY - maus.y; if (!maus.weit && Math.hypot(dx, dy) < SCHWELLE) return; maus.weit = true; const t = performance.now(), dt = Math.max(1, t - maus.t); maus.vx = .7 * maus.vx + .3 * (e.clientX - maus.lx) / dt; maus.vy = .7 * maus.vy + .3 * (e.clientY - maus.ly) / dt; maus.lx = e.clientX; maus.ly = e.clientY; maus.t = t; A.roll.scrollLeft = maus.sx - dx; A.roll.scrollTop = maus.sy - dy; };
  const mausLos = () => { const m = maus; maus = null; if (!m || !m.weit) return; stumm = performance.now() + 60; const ich = flug = {}; let { vx, vy } = m, vor = performance.now(); if (vor - m.t > 80) return;
    const rolle = (t) => { if (flug !== ich || !A) return; const dt = Math.min(40, Math.max(0, t - vor)); vor = t; A.roll.scrollLeft -= vx * dt; A.roll.scrollTop -= vy * dt; const k = Math.exp(-dt / 325); vx *= k; vy *= k; if (Math.hypot(vx, vy) > .03 && !ruhig()) requestAnimationFrame(rolle); else flug = null; }; requestAnimationFrame(rolle); };
  addEventListener('pointermove', mausZug); addEventListener('pointerup', mausLos);

  const lage = () => { const q = A.sicht; return `translate(${(A.roll.scrollLeft + A.breit / 2 - q.x * q.f).toFixed(1)}px, ${(A.roll.scrollTop + A.hoch / 2 - q.y * q.f).toFixed(1)}px) scale(${q.f})`; };
  const blicke = (x, y) => { const { f } = A.sicht, k = (v, mitte, land, fenster) => { const spiel = Math.max(0, (land - fenster / f) / 2); return Math.max(mitte - spiel, Math.min(mitte + spiel, v)); }; A.sicht.x = k(x, INSEL.x, INSEL.breit, A.breit); A.sicht.y = k(y, INSEL.y, INSEL.hoch, A.hoch); };
  const folgeGanz = ([x, y], dt) => { const q = A.sicht, vx = q.x, vy = q.y, rx = A.breit * .24 / q.f, ry = A.hoch * .24 / q.f, k = 1 - Math.exp(-dt / 260); if (g && g.weit) return true; blicke(vx + (Math.max(x - rx, Math.min(x + rx, vx)) - vx) * k, vy + (Math.max(y - ry, Math.min(y + ry, vy)) - vy) * k); if (Math.hypot(q.x - vx, q.y - vy) < .3) return true; A.welt.style.transform = lage(); return false; };
  let tS = 0; const steige = (an) => { clearTimeout(tS); A.welt.classList.toggle('ld-steigt', an); if (an) { const K = A; tS = setTimeout(() => K.welt.classList.remove('ld-steigt'), 1000); } };
  const mass_ = (gross, weit) => { A.gross = gross; wurzel.style.setProperty('--ld-gross', gross.toFixed(3)); if (A.W) A.W.groesse(weit); };
  const hinaus = (sofort) => { if (ganz || !A) return; flug = null; if (A.W) A.W.lass(); A.kam.glatt(); ganz = true; wurzel.classList.add('ld-alles'); weltKnopf.setAttribute('aria-label', 'nah heran'); if (!sofort) melde('ganze Welt');
    const f = Math.max(FERN, Math.min(A.breit / INSEL.breit, A.hoch / INSEL.hoch)), P = A.W ? A.W.P : PLATZ[A.hierI]; A.sicht = { f, x: 0, y: 0 }; blicke(...P); steige(!sofort && !ruhig()); A.welt.style.transform = lage(); mass_(Math.max(1.3, Math.min(1.9, .69 / f)), Math.max(1, 46 / (86 * f))); A.welt.querySelectorAll('.ld-klappt, .ld-ort').forEach(e => e.classList.add('ld-steht')); A.zeigeHeim(); };
  const hinein = (wohin, sofort) => { if (!ganz) return; const K = A; ganz = false; g = null; wurzel.classList.remove('ld-alles'); weltKnopf.setAttribute('aria-label', 'ganze Welt'); steige(false); K.springe(wohin ?? (K.W ? [K.W.P[0], K.W.P[1] - 60] : K.hierI)); K.welt.style.transform = lage(); void K.welt.offsetWidth; steige(!sofort && !ruhig()); K.welt.style.transform = `scale(${K.s})`; mass_(1, 1); melde(wohin === null ? 'zurück auf die Karte' : 'dorthin · ' + K.ids[wohin]); setTimeout(K.zeigeHeim, 60); };

  let g = null;
  const treffer = (x, y) => { let best = null, d = 1.08; for (const e of A.welt.querySelectorAll('.ld-ort, .ld-haus-ding, .ld-schreib-ding, .ld-feuer-ding, .ld-bewohner:not(.ld-drinnen, .ld-im-haus), .ld-figur')) { const b = (e.matches('.ld-bewohner') ? e.firstChild : e).getBoundingClientRect(), q = Math.hypot((x - b.left - b.width / 2) / Math.max(FINGER, b.width), (y - b.top - b.height / 2) / Math.max(FINGER, b.height)) * 2; if (q < d) { d = q; best = e; } } return best; };
  wurzel.addEventListener('pointerdown', (e) => { if (!ganz || !A || !e.isPrimary || !e.target.closest('.ld-roll')) return; const t = treffer(e.clientX, e.clientY); g = { K: A, t, x: e.clientX, y: e.clientY, sx: A.sicht.x, sy: A.sicht.y, weit: false, griff: t && t.__griff || t && t === A.figur && A.W.hand || null }; try { A.roll.setPointerCapture(e.pointerId); } catch {} if (g.griff) g.griff.an(e); }, true);
  const ganzZug = (e) => { if (!g || !e.isPrimary || g.K !== A) return; if (g.griff) { g.griff.zug(e); return; } const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.weit && Math.hypot(dx, dy) < SCHWELLE) return; g.weit = true; steige(false); blicke(g.sx - dx / A.sicht.f, g.sy - dy / A.sicht.f); A.welt.style.transform = lage(); };
  const ganzLos = (e) => { if (!g || !e.isPrimary) return; const q = g, tipp = e.type === 'pointerup' && !q.weit && istTipp(); g = null; if (q.K !== A) return; const zog = q.griff ? q.griff.los(e) : false; if (tipp && q.t && !q.t.__griff && !zog) q.t.__tu(e); else if (tipp && !q.t && A.W) A.W.tippLand(e.clientX, e.clientY); stumm = performance.now() + 80; };
  addEventListener('pointermove', ganzZug); addEventListener('pointerup', ganzLos); addEventListener('pointercancel', ganzLos); wurzel.addEventListener('touchmove', (e) => { if (ganz && e.cancelable) e.preventDefault(); }, { passive: false });

  let wahl = null; const zeigeWahl = () => { if (wahl) { wahl.remove(); wahl = null; } if (D.figur && D.figur.wer || !(D.wahl || []).length) return; wahl = el('div', 'ld-wahl'); for (const f of D.wahl) { const b = el('img'); b.src = figurBild(f.s) || ''; b.alt = ''; b.draggable = false; const k = tippbar(el('button', '', b), () => { melde('Figur · ' + f.s); if (rufe.figur) rufe.figur(f.s); }, f.name); wahl.append(k); } wurzel.append(wahl); };
  const auftritte = (K, verzug = 0) => { if (!K.W) return; const neue = (K.D.bewohner || []).filter(b => b.von && !b.drinnen); neue.filter(b => b.von === 'ort').forEach((b, k) => { const [x, y] = PLATZ[K.ids.indexOf(b.ort)]; K.W.kommtVon(b.s, [x, y - 26], verzug + k * 380); }); K.W.ausDemHaus(neue.filter(b => b.von === 'haus').map(b => b.s), K.imHaus); K.imHaus = false; const g = K.D.figur.neu; if (g) setTimeout(() => { if (K === A) { const [x, y] = PLATZ[Math.max(0, K.ids.indexOf(g.ort))]; K.W.gabe(g.name, [x, y - 40]); } }, ruhig() ? 0 : verzug + 500); };

  let meerAus = null; const meer = () => { const frei = !geschlossen && !pausiert; if (frei && !meerAus) meerAus = leise('meer', .12); else if (!frei && meerAus) { meerAus(); meerAus = null; } };
  let abgeloest = false; const ruheSetzen = () => { const an = abgeloest || verdeckt(); if (geschlossen || !an && !pausiert) return; pausiert = an; meer(); if (!A) return; if (an) A.orte.forEach(haltOrt); if (A.W) A.W.pause(an); A.welt.querySelectorAll('.ld-lebendig').forEach(e => { if (!e.__lebt) return; if (an || !e.classList.contains('ld-sichtbar') || A.windstill) e.__lebt.pause(); else e.__lebt.play(); }); wurzel.classList.toggle('ld-ruht', an); };
  const deckt = beiVerdeckt(ruheSetzen);
  const ortArt = (id) => WEG.teile.find(t => t.id === id).ort, leiseAus = leiseRegie(() => A ? A.orte.map((e, i) => [e, ortArt(A.ids[i])]).filter(([e]) => !e.matches('.ld-rand, .ld-nebel')) : [], { ruhig, darf: () => !pausiert && !ganz && !!A && !A.kam.faehrt });
  const api = {
    el: wurzel,
    neu(daten) { if (geschlossen) return; const alt = A, ohne = (d) => JSON.stringify({ ...d, haus: !!d.haus, schreiben: !!d.schreiben, bewohner: (d.bewohner || []).map(b => b.s + b.ort), orte: d.orte.map(({ truhe, staffelei, radio, buecher, ...q }) => ({ ...q, t: !!truhe, f: !!staffelei, r: !!radio, b: (buecher || []).map(b => b.id) })) }), gleich = ohne(D) === ohne(daten); D = daten;
      if (gleich) { alt.D = D; for (const d of alt.welt.querySelectorAll('.ld-truhe-ding, .ld-staffelei-ding, .ld-radio-ding, .ld-buch-ding')) { const q = D.orte.find(x => x.id === d.dataset.am), z = d.dataset.art === 'buch' ? (q.buecher.find(b => b.id === d.dataset.id).zustand || 'offen') : q[d.dataset.art]; d.classList.toggle('ld-licht', z === 'offen'); d.classList.toggle('ld-voll', z === 'gold'); } const h = alt.welt.querySelector('.ld-haus-ding'); if (h) h.classList.toggle('ld-licht', !!D.haus.neu); const sh = alt.welt.querySelector('.ld-schreib-ding'); if (sh) sh.classList.toggle('ld-licht', !!D.schreiben.neu); if (alt.W) { for (const b of D.bewohner || []) alt.W.drinnen(b.s, !!b.drinnen); auftritte(alt); } return; }
      const fern = ganz; if (fern) hinein(null, true); alt.kam.glatt(); const start = alt.W && daten.figur ? { P: [...alt.W.P], scroll: [alt.roll.scrollLeft, alt.roll.scrollTop] } : { scroll: [alt.roll.scrollLeft, alt.roll.scrollTop] }; A = seite(D, { ...start, davor: alt.box }); alt.schluss(); if (fern) hinaus(true); zeigeWahl(); auftritte(A); A.zeigeHeim(); },
    async aufgehen(id, daten) { if (geschlossen) return; if (ruhig() || !A.W || !daten.figur) { api.neu(daten); A.springe(A.hierI); return; } if (ganz) hinein(A.ids.indexOf(id), true);
      const alt = A, i = alt.ids.indexOf(id), P = alt.W.platzAm(i); alt.springe(i); melde('Lichtung · ' + id); D = daten;
      const neu = seite(D, { P: [...alt.W.P], scroll: [alt.roll.scrollLeft, alt.roll.scrollTop], davor: alt.box }), j = neu.hierI, o = alt.orte[i]; alt.box.classList.add('ld-geht');
      const stueck = i < PLATZ.length - 1 && j > i ? [...neu.B.weg.querySelectorAll(`[data-stueck="${i}"]`)] : [], dinge = [...neu.welt.querySelectorAll(`.ld-ding[data-am="${id}"]:not(.ld-haus-ding, .ld-schreib-ding, .ld-feuer-ding, .ld-kiesel-ding)`)], schreib = alt.D.schreiben ? null : neu.welt.querySelector('.ld-schreib-ding'), frisch = (D.bewohner || []).filter(b => b.von === 'ort' && !b.drinnen).map(b => neu.welt.querySelector(`[data-bewohner="${CSS.escape(b.s)}"]`)).filter(Boolean);
      for (const e of [...stueck, ...dinge, ...frisch, ...(schreib ? [schreib] : [])]) e.style.visibility = 'hidden';
      o.classList.remove('ld-hier', 'ld-offen'); o.classList.add('ld-meister'); o.querySelector('.ld-druck').animate([{ transform: 'none' }, { transform: 'scale(1.16)', offset: .4 }, { transform: 'scale(.98)', offset: .75 }, { transform: 'none' }], { duration: 900, easing: KURVE }); alt.W.freue(); await Promise.all([warte(1250), Promise.race([neu.festhalten, warte(2500)])]); if (geschlossen) return;
      const bleibt = new Set([...neu.welt.querySelectorAll('[data-wo]')].map(e => e.dataset.wo)), ziel = PLATZ[j]; const zieht = []; alt.welt.querySelectorAll('[data-wo]').forEach(e => { if (bleibt.has(e.dataset.wo)) return; const x = parseFloat(e.style.left), y = parseFloat(e.style.top), q = x < ziel[0] ? -1 : 1, v = Math.min(500, Math.hypot(x - ziel[0], y - ziel[1]) * .9); zieht.push(v); e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${q * 120}px, -46px) scale(1.12)`, opacity: 0 }], { duration: 1500, delay: v, easing: 'ease-in-out', fill: 'forwards' }); });
      if (zieht.length) klang('boss_wolken', Math.min(...zieht) + 750);
      const fort = alt.box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500, delay: 550, easing: 'ease-in-out', fill: 'forwards' }); await Promise.race([fort.finished.catch(() => {}), warte(2600)]); if (geschlossen) return; A = neu; alt.schluss();
      stueck.forEach(p => { p.style.visibility = ''; const L = p.getTotalLength(); if (p.classList.contains('ld-pfad-saum')) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 1000, fill: 'backwards' }); else p.animate([{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], { duration: 1300, easing: KURVE }); });
      const [ox, oy] = PLATZ[i]; dinge.sort((a, b) => 'tsrb'.indexOf(a.dataset.art[0]) - 'tsrb'.indexOf(b.dataset.art[0])).forEach((d, k) => { d.style.visibility = ''; const x = ox - parseFloat(d.style.left), y = oy - 20 - parseFloat(d.style.top); d.animate([{ transform: `translate(${x}px, ${y}px) scale(.3)`, opacity: 0 }, { opacity: 1, offset: .18 }, { transform: 'translateY(-16px) scale(1.1)', offset: .7 }, { transform: 'scale(1.05, .95)', offset: .87 }, { transform: 'none', opacity: 1 }], { duration: 1150, delay: 250 + k * 280, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }); });
      frisch.forEach(e => { e.style.visibility = ''; }); auftritte(neu, 500); zeigeWahl(); await warte(700); if (geschlossen) return;
      if (j !== i) await Promise.race([new Promise(ok => neu.W.gehe(neu.W.platzAm(j), 'lichtung', ok)), warte(12000)]); if (geschlossen || A !== neu) return; neu.W.freue(); spieleOrt(neu.orte[j], ortArt(neu.ids[j]), 'gross', { ruhig: ruhig() }); ortKlang(neu.orte[j], ortArt(neu.ids[j])); melde('angekommen · ' + neu.ids[j]);
      if (schreib) { await warte(500); if (geschlossen || A !== neu) return; schreib.style.visibility = ''; const bild = schreib.firstElementChild; bild.style.visibility = 'hidden'; if (!neu.drin(schreib, .95)) await Promise.race([neu.fliege([(SCHREIBHAUS[0] + neu.W.P[0]) / 2, (SCHREIBHAUS[1] + neu.W.P[1]) / 2 - 20]), warte(1800)]); bild.style.visibility = ''; if (geschlossen || A !== neu) return; klang('land_klappt', 300); schreib.animate([{ transform: 'perspective(700px) rotateX(-88deg)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'perspective(700px) rotateX(10deg)', offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.3,.9,.4,1)' }); melde('Schreibhaus steht'); } },
    heim() { if (!A) return; if (ganz) { hinein(null); return; } if (A.W) A.fliege([A.W.P[0], A.W.P[1] - 60]).then(() => A && A.W && A.W.freue()); else A.fliege(A.hierI); },
    zeige(id) { if (!A) return Promise.resolve(); const i = id ? Math.max(0, A.ids.indexOf(id)) : A.hierI; if (ganz) { hinein(i); return warte(ruhig() ? 0 : 950); } return A.fliege(i); },
    ruhe(an) { abgeloest = !!an; ruheSetzen(); },
    zu() { if (geschlossen) return; geschlossen = true; deckt(); meer(); leiseAus(); flug = null; clearTimeout(tR); mass.disconnect(); removeEventListener('pointermove', mausZug); removeEventListener('pointerup', mausLos); clearTimeout(tS); removeEventListener('pointermove', ganzZug); removeEventListener('pointerup', ganzLos); removeEventListener('pointercancel', ganzLos); for (const K of [...seiten]) K.schluss(); A = null; wurzel.remove(); },
    get _() { return A; }, _hinaus: hinaus, _hinein: hinein, get _ganz() { return ganz; }, _treffer: treffer
  };
  const mass = new ResizeObserver(() => { if (!A || geschlossen || wurzel.clientWidth === A.breit && wurzel.clientHeight === A.hoch || !wurzel.clientWidth) return; clearTimeout(tR); tR = setTimeout(() => { if (geschlossen || !A) return; const alt = A, fern = ganz; if (fern) hinein(null, true); A = seite(D, { P: alt.W ? [...alt.W.P] : null, davor: alt.box }); alt.schluss(); if (A.W) A.springe([A.W.P[0], A.W.P[1] - 40]); if (fern) hinaus(true); A.zeigeHeim(); }, 160); });
  const abI = D.orte.findIndex(q => q.id === opt.ab), ausHaus = opt.ab === 'haus' && !!D.haus; A = seite(D, ausHaus ? { haus: true } : opt.ab === 'schreiben' && D.schreiben ? { schreib: true } : abI >= 0 ? { ab: abI } : {}); A.imHaus = ausHaus; mass.observe(wurzel); zeigeWahl(); auftritte(A, 600); setTimeout(() => A && A.zeigeHeim(), 200);
  meer(); return api;
}
