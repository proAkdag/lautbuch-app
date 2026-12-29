import { lies, schreib } from './lb_speicher.mjs';
const KEY = 'lautbuch.regal.v1';
export const heute = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
export const gemerkt = (name) => { const w = (lies(KEY, {}) || {})[name]; return Number.isFinite(w) ? w : null; };
export const wert = (name, ersatz) => (lies(KEY, {}) || {})[name] ?? ersatz;
export const merke = (name, wert = heute()) => { const s = lies(KEY, {}) || {}; if (s[name] !== wert) schreib(KEY, { ...s, [name]: wert }); };
