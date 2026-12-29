import { land } from './lb_land.mjs';
import { blattVon } from './lb_falz.mjs';
import { schreib, licht } from './lb_speicher.mjs';
import { klang } from './lb_klang.mjs';
import { radioDa, radioLicht } from './lb_radio.mjs';
import { schreibplatzFrei, weitester, platzStand } from './lb_fertig.mjs';

export function weltDaten(a, stand, { neuAm = null, vor = null, ausgezogen = [], gabe = false } = {}) {
  const { WEG, ortVon, perlenVon, bildPool, figurStand, figurVon, figurWahlen, figurBewohner, mbHat, mbId, wiederholenPool, zimmerDa } = a;
  const imHaus = new Set(zimmerDa ? window.LB_ZIMMER.drinnen() : []), bewohner = [], selbst = figurBewohner(), auf = (s) => s !== 'nebel' && s !== 'rand';
  const orte = WEG.teile.map((w) => {
    const st = stand[w.id], o = ortVon(w), q = { id: w.id, stand: st, perlen: perlenVon(w, st) };
    if (!o || !auf(st)) return q;
    const L = licht[o.t.id] || {};
    if (st === 'meister' && o.ids.includes('boss')) {
      if (o.t.schatz) q.truhe = L.schatz ? 'gold' : 'offen';
      if (bildPool(o.t).length) q.staffelei = L.bilder ? 'gold' : L.bilderOffen ? 'besucht' : 'offen';
      if (radioDa(o.t)) q.radio = { jetzt: 'offen', gold: 'gold' }[radioLicht(o.t)] || 'besucht';
      if (window.LB_BUECHER) q.buecher = window.LB_BUECHER.amOrt(o.t.id).map((id) => ({ id, zustand: 'offen' }));
      for (const b of o.t.bewohner || []) if (b.s !== selbst) bewohner.push({ s: b.s, name: b.wer, ort: w.id, drinnen: imHaus.has(b.s), von: ausgezogen.includes(b.s) ? 'haus' : w.id === neuAm ? 'ort' : undefined });
    }
    const steine = o.lv.reduce((n, lv) => n + ((L.stolper || {})[lv.id] || []).length, 0); if (steine) q.kiesel = Math.min(3, steine);
    return q;
  });
  const fs = figurStand(), hat = mbHat(), wer = figurVon(fs.wer) ? fs.wer : null, frisch = gabe && wer ? hat.filter((m) => !fs.gezeigt.includes(mbId(m))).pop() : null;
  const ortDer = (m) => (WEG.teile.find((w) => { const o = ortVon(w); return o && o.t.id === m[0] && o.ids.includes(m[1]); }) || {}).id;
  return { orte, bewohner, feuer: wiederholenPool.da(), haus: zimmerDa ? { neu: a.imZimmerNeu() } : null,
    schreiben: a.schreiben && schreibplatzFrei() && !(vor === 'ei' && weitester() === 'ei') ? { neu: !platzStand(1).besucht } : null,
    figur: wer ? { wer, traegt: hat.map((m) => m[2]), neu: frisch ? { name: frisch[2], ort: ortDer(frisch) } : null } : null,
    wahl: wer ? [] : figurWahlen().map((f) => ({ s: f.s, name: f.name })) };
}

const HOCH = '.ld-klappt, .ld-ort, .ld-ding, .ld-bewohner, .ld-figur, .ld-lebendig';
export function flach(k, an) {
  const w = k.el, war = w.classList.contains('ld-flach'); k.ruhe(an); w.classList.toggle('ld-flach', an);
  if (an) { w.querySelectorAll('.ld-steht').forEach((e) => e.classList.remove('ld-steht')); return; }
  const f = w.querySelector('.ld-figur'), r = f ? f.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2 };
  const l = [...w.querySelectorAll('.ld-klappt, .ld-ort')].map((e) => { const q = e.getBoundingClientRect(); return [e, Math.hypot(q.left - r.left, q.top - r.top), q.right > 0 && q.left < innerWidth && q.bottom > 0 && q.top < innerHeight]; });
  if (war && l.some(([, , da]) => da)) klang('land_klappt', 350);
  l.forEach(([e, weit, da]) => { if (!da) return; setTimeout(() => { if (w.isConnected) e.classList.add('ld-steht'); }, Math.min(520, weit * .7)); });
}

export function weltModul(a) {
  const { WEG, ortVon, wegStand, FIGUR_KEY, figurStand, mbHat, mbId, zimmerDa } = a;
  let karte = null, vomSchreiben = false;
  const gezeigt = () => { const fs = figurStand(); if (fs.wer) schreib(FIGUR_KEY, Object.assign(fs, { gezeigt: mbHat().map(mbId) })); };
  const frisch = (w = {}) => { const d = weltDaten(a, wegStand(), w); if (w.gabe) gezeigt(); return d; };
  const teil = (id) => ortVon(WEG.teile.find((w) => w.id === id));
  const tipp = (ort, was) => { blattVon.tipp = { ort, e: document.querySelector(was) }; };
  const rufe = {
    ort: (id) => { const o = teil(id); if (!o) return; tipp(id, `.ld-ort[data-ort="${id}"]`); a.titel(o.t, { ort: id }); },
    truhe: (id) => { tipp(id, `.ld-truhe-ding[data-am="${id}"]`); a.schatz(teil(id).t); }, staffelei: (id) => { tipp(id, `.ld-staffelei-ding[data-am="${id}"]`); a.bilderRaum(teil(id).t); }, radio: (id) => { tipp(id, `.ld-radio-ding[data-am="${id}"]`); a.radio(teil(id).t); },
    buch: (_, id) => { window.LB_BUECHER.aufheben(id); a.buchAuf(id, () => karte && karte.neu(frisch())); },
    kiesel: (id) => { const o = teil(id), lv = o.lv.find((l) => ((licht[o.t.id].stolper || {})[l.id] || []).length); if (lv) { tipp(id, `.ld-kiesel-ding[data-am="${id}"]`); a.level(o.t, lv, 'ueben', 'stolper'); } },
    feuer: () => a.wiederholen(), haus: () => a.zimmer(),
    schreiben: () => { tipp(null, '.ld-schreib-ding'); vomSchreiben = true; a.schreiben(); },
    einziehen: (s) => { const e = window.LB_ZIMMER.einziehen(s, a.zimmerApi()); if (e && e.drin) setTimeout(() => karte && karte.neu(frisch({ ausgezogen: e.raus ? [e.raus] : [] })), 0); return !!(e && e.drin); },
    figur: (s) => { schreib(FIGUR_KEY, { wer: s, gezeigt: mbHat().map(mbId) }); karte.neu(frisch()); },
  };
  for (const n of ['ort', 'truhe', 'staffelei', 'radio', 'buch', 'kiesel', 'feuer', 'haus', 'schreiben']) { const f = rufe[n]; rufe[n] = (...x) => { if (!a.unterwegs()) f(...x); }; }
  function zeichne(platz, neu) {
    const ausgezogen = zimmerDa && window.LB_ZIMMER.auszug ? window.LB_ZIMMER.auszug(a.zimmerApi()) : [];
    const k = karte = land(platz, neu ? weltDaten(a, wegStand(neu.id), { ausgezogen, vor: neu.id }) : frisch({ ausgezogen, gabe: true }), rufe,
      { zimmer: document.querySelector('.schienen-knopf[data-ziel=zimmer]'), ab: blattVon.ort || (vomSchreiben && 'schreiben') || undefined }); vomSchreiben = false;
    blattVon.karte = k; a.beimGehen(() => { k.zu(); if (karte === k) karte = null; if (blattVon.karte === k) blattVon.karte = null; });
    if (neu) { a.lesezeichenWeiter(neu); a.nachRegal(() => setTimeout(() => a.nachRegal(async () => { if (karte !== k) return; await k.aufgehen(neu.id, frisch({ neuAm: neu.id, gabe: true })); if (karte === k && neu.ziel) a.finale(); }), a.ruhig() ? 0 : 700)); }
    setTimeout(verdeckt, 0);
    return k;
  }
  function verdeckt() { const k = karte; if (!k || !window.LB_START || !window.LB_START.offen()) return; flach(k, true); a.nachRegal(() => { if (karte === k) flach(k, false); }); }
  return { zeichne, verdeckt, karte: () => karte };
}
