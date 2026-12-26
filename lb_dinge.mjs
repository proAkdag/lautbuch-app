import DATEN from './lb_dinge_daten.mjs';
import { figurVon } from './lb_regung.mjs';
import * as R from './lb_dinge_regung.mjs';
import { ruhig } from './lb_bewegung.mjs';
import { verdeckt, leisteVerdeckt } from './lb_verdeckt.mjs';
import { imTakt } from './lb_takt.mjs';

export function ding(name, cls) {
  const h = document.createElement('template'); h.innerHTML = DATEN[name];
  const s =  (h.content.firstElementChild); if (cls) s.setAttribute('class', cls);
  s.fig = figurVon(s); s.name = name;
  return s;
}
export function rege(s, ...mehr) {
  const dauer = R.DAUER[s.name];
  if (s.laeuft) return;
  if (ruhig()) { s.fig.setze(R[s.name]({}, dauer, ...mehr)); return; }
  s.laeuft = true; const t0 = performance.now();
  const takt = (t) => { const u = Math.min(dauer, Math.max(0, t - t0)); s.fig.setze(R[s.name]({}, u, ...mehr)); if (u < dauer && s.isConnected) return void requestAnimationFrame(takt); s.laeuft = false; if (s.danach) { const d = s.danach; s.danach = null; halte(s, ...d); } };
  requestAnimationFrame(takt);
}
export const halte = (s, ...mehr) => { if (s.laeuft) s.danach = mehr; else s.fig.setze(R[s.name]({}, 99999, ...mehr)); };
export function brenne(s, darf) {
  const t0 = performance.now(); s.fig.setze(R.feuer({}, 0));
  let da = false; const uhr = setInterval(() => { if (da && !s.isConnected) { clearInterval(uhr); return; } da = s.isConnected;
    if (!ruhig() && !document.hidden && !(s.closest('.schiene') ? leisteVerdeckt() : verdeckt()) && s.isConnected && darf()) imTakt(() => s.fig.setze(R.feuer({}, performance.now() - t0))); }, 90);
}
