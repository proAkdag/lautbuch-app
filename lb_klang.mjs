import { ton, schleife } from './lb_ton.mjs';
import { ruhig } from './lb_bewegung.mjs';

const K = {
  karte_zieht: [['karte_zieht_2', 340, 475], ['karte_zieht_3', 60, 295], ['karte_zieht_4', 115, 277]],
  karte_weg: [['karte_weg_2', 230, 400], ['karte_weg_3', 160, 400], ['karte_weg_4', 25, 400]],
  karte_gold: [['karte_gold', 40, 942]], stein_faellt: [['stein_faellt', 715, 1120]], silbe_leuchtet: [['silbe_leuchtet', 25, 300]],
  buch_auf: [['buch_auf', 690, 980]], buch_zu: [['buch_zu', 25, 800]], falz: [['falz', 95, 1264]], land_klappt: [['land_klappt', 105, 515]],
  stern: [['stern', 195, 1422]], boss_wolken: [['boss_wolken', 700, 2635]], truhe_auf: [['truhe_auf', 55, 416]],
};
const ORT = { zelt: [1020, 1065], hafen: [1678, 970], brunnen: [1650, 745], berg: [2200, 1680], turm: [783, 465], teich: [640, 140], zaun: [1200, 1245],
  voegel: [618, 470], bruecke: [360, 245], tor: [1230, 1090], leuchtturm: [0, 75], fahne: [633, 150], wellen: [600, 595], zirkus: [1420, 30],
  haengematte: [416, 280], huehnerhof: [1760, 1545], baumhaus: [917, 300], scheune: [920, 735], burgtor: [800, 645], rankentor: [1880, 1940],
  treppentor: [1150, 615], uhrtor: [2850, 1145] };
const ORT_DAUER = { zelt: 1975, hafen: 2050, brunnen: 2050, berg: 2050, turm: 1905, teich: 1825, zaun: 1975, voegel: 2050, bruecke: 1635, tor: 1910,
  leuchtturm: 1980, fahne: 1370, wellen: 1890, zirkus: 2050, haengematte: 1730, huehnerhof: 2030, baumhaus: 1840, scheune: 1800, burgtor: 1955,
  rankentor: 2050, treppentor: 1850, uhrtor: 2050 };

const ZUGLEICH = 2;
const reihum = new Map(), laeuft = new Map();
const platz = (art, bis) => { const jetzt = performance.now(), l = (laeuft.get(art) || []).filter((e) => e > jetzt); laeuft.set(art, l); if (l.length >= ZUGLEICH) return false; l.push(bis); return true; };

export function klang(name, hoehepunkt = 0, { laut = 1 } = {}) {
  const f = K[name]; if (!f || ruhig()) return -1;
  const i = reihum.get(name) || 0, [datei, spitze, dauer] = f[i % f.length], nach = Math.max(0, hoehepunkt - spitze);
  if (!platz(name, performance.now() + nach + dauer)) return -1;
  reihum.set(name, i + 1); ton(datei, { nach, laut }); return nach;
}
export function ortKlang(wurzel, art) {
  const o = ORT[art]; if (!o || ruhig() || document.hidden || !wurzel.querySelector('image.ort-farbe')) return -1; const nach = Math.max(0, o[0] - o[1]);
  if (!platz('ort', performance.now() + nach + ORT_DAUER[art])) return -1;
  ton('o_' + art, { nach }); return nach;
}
export const leise = (name, laut = .6) => ruhig() ? () => {} : schleife(name, { laut });
export const klangTafel = () => ({ K, ORT });
