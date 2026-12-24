import { einst, einstSpeichern } from './lb_speicher.mjs';

 let K = null;
 let aus = null;
 let daten = null;
let holt = null;
const hole = () => holt ||= import('./lb_ton_klang.mjs').then((m) => { daten = m.default; }).catch(() => { holt = null; });
setTimeout(hole, 2500);
const fertig = new Map(), dran = new Map(), laufend = new Set();
const UEBER = .35;

export const tonAn = () => einst.ton !== false;
export function tonSchalten(an = !tonAn()) { einst.ton = an; einstSpeichern(); if (aus && K) aus.gain.setTargetAtTime(an ? 1 : 0, K.currentTime, .03); return an; }

const wecke = () => { if (K && K.state !== 'running' && !document.hidden) K.resume().catch(() => {}); };
function start() {
  if (!K) {
    const AC = window.AudioContext ||  (window).webkitAudioContext; if (!AC) return;
    const sitzung =  (navigator).audioSession; if (sitzung) try { sitzung.type = 'ambient'; } catch {}
    K = new AC(); aus = K.createGain(); aus.gain.value = tonAn() ? 1 : 0; aus.connect(K.destination);
    hole();
  }
  wecke();
}
for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, start, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!K) return; if (document.hidden) K.suspend().catch(() => {}); else wecke(); });

const ausText = (b64) => { const s = atob(b64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };
function puffer(n) {
  if (!K || !daten || !daten[n]) return Promise.resolve(null);
  if (!fertig.has(n)) fertig.set(n, K.decodeAudioData(ausText(daten[n])).catch(() => null));
  return fertig.get(n);
}
export const vorladen = (...namen) => { for (const n of namen) for (const w of fassungen(n)) puffer(w); };
const fassungen = (n) => daten ? [n, n + '_2', n + '_3', n + '_4'].filter((w) => daten && w in daten) : [];

export async function ton(name, { nach = 0, laut = 1 } = {}) {
  if (!tonAn() || document.hidden) return; const da = performance.now(); await hole(); if (!K) return; const f = fassungen(name); if (!f.length) return;
  const i = dran.get(name) || 0; dran.set(name, i + 1); const b = await puffer(f[i % f.length]); if (!b || !K || !aus) return;
  const warte = nach - (performance.now() - da); if (warte < -250) return;
  const q = K.createBufferSource(), g = K.createGain(); q.buffer = b; g.gain.value = laut; q.connect(g).connect(aus); q.start(K.currentTime + Math.max(0, warte) / 1000);
}
export function schleife(name, { laut = 1 } = {}) {
  let halt = false, uhr = 0; const g =  ([]);
  const lauf = async () => {
    if (halt) return; const b = await puffer(name); if (halt) return;
    if (!b || !K || !aus || K.state !== 'running') { uhr = window.setTimeout(lauf, 400); return; }
    const t = K.currentTime + .02, ende = t + b.duration - .06, q = K.createBufferSource(), v = K.createGain(); q.buffer = b;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(laut, t + UEBER); v.gain.setValueAtTime(laut, ende - UEBER); v.gain.linearRampToValueAtTime(0, ende);
    q.connect(v).connect(aus); q.start(t); q.stop(ende); g.push(v); q.onended = () => { g.splice(g.indexOf(v), 1); };
    const naechster = () => { if (halt || !K) return; const rest = ende - UEBER - K.currentTime; if (rest <= .05) lauf(); else uhr = window.setTimeout(naechster, Math.min(1000, rest * 900)); }; naechster();
  };
  const stopp = () => { if (halt) return; halt = true; clearTimeout(uhr); laufend.delete(stopp); if (K) for (const v of g) { v.gain.cancelScheduledValues(K.currentTime); v.gain.setTargetAtTime(0, K.currentTime, .15); } };
  laufend.add(stopp); lauf(); return stopp;
}
const worte = new Map(), gesagt = new Map(); let spricht = null;
 let ohr = null; let welle = new Float32Array(256);
export function stimmPegel() { if (!ohr || !spricht) return 0; ohr.getFloatTimeDomainData(welle); let q = 0; for (const v of welle) q += v * v; return Math.min(1, Math.sqrt(q / welle.length) * 4); }
export function worteLaden(ort) {
  if (!worte.has(ort)) worte.set(ort, import(`./lb_ton_wort_${ort}.mjs`).then((m) => m.default).catch(() => { worte.delete(ort); return null; }));
  return worte.get(ort);
}
export async function sprich(ort, schluessel, stimme = 'leo') {
  const l = await worteLaden(ort), roh = l && l[stimme] && l[stimme][schluessel]; if (!K || !roh) return 0; const id = [ort, stimme, schluessel].join('|');
  if (!gesagt.has(id)) gesagt.set(id, K.decodeAudioData(ausText(roh)).catch(() => null)); const b = await gesagt.get(id); if (!b || !K) return 0;
  schweig(); const q = K.createBufferSource(); q.buffer = b; if (!ohr) { ohr = K.createAnalyser(); ohr.fftSize = 256; ohr.connect(K.destination); } q.connect(ohr); q.start(); spricht = q; q.onended = () => { if (spricht === q) spricht = null; }; return b.duration * 1000;
}
export function schweig() { if (spricht) try { spricht.stop(); } catch {} spricht = null; }
export function hoerModus(an) { const s =  (navigator).audioSession; if (s) try { s.type = an ? 'playback' : 'ambient'; } catch {} if (!an) schweig(); }
export const tonInnen = () => ({ K, aus, geladen: !!daten, schleifen: laufend.size });
