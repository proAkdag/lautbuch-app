import FOLGE from './lb_folge.mjs';
import { licht, lies, schreib } from './lb_speicher.mjs';

export const GAST_KEY = 'lautbuch.gast.v1';
export const GAST_FRUEH = 4;
const GAST_CHANCE = 1 / 2, MERKEN = 60;

export const gastDran = (seitGast, zufall = Math.random) => seitGast >= GAST_FRUEH && zufall() < GAST_CHANCE;

export function zieheGast(fach, reihe, zufall = Math.random) {
  const orte = [...fach.keys()].filter(k => fach.get(k).length); if (!orte.length) return null;
  const wo = orte.reduce((a, b) => reihe.lastIndexOf(b) < reihe.lastIndexOf(a) ? b : a), k = fach.get(wo);
  return { wo, s: k[Math.floor(zufall() * k.length)] };
}

export function gastFach(TEILE, teil, lv, art, pool) {
  const F = FOLGE.FOLGE.map(f => f.teil), ab = F.indexOf('r1'), bis = F.indexOf(teil.id), fach = new Map(), eigen = new Set(pool.map(s => s.toLowerCase()));
  const name = (t, l) => ((l.blaetter || t.blaetter || []).find(b => b[0] === art) || [])[1];
  if (ab < 0) return fach;
  for (const id of F.slice(ab, Math.max(ab, bis))) for (const l of TEILE[id].level || [])
    if ((licht[id] || {})[l.id] === true && l[art] && name(TEILE[id], l) === name(teil, lv)) fach.set(id + '|' + l.id, [...new Set(l[art].flat())].filter(s => !eigen.has(s.toLowerCase())));
  return fach;
}
export const gastReihe = (art) => { const a = lies(GAST_KEY, {}) || {}; return Array.isArray(a[art]) ? a[art] : []; };
export const gastMerken = (art, reihe) => schreib(GAST_KEY, { ...(lies(GAST_KEY, {}) || {}), [art]: reihe.slice(-MERKEN) });
