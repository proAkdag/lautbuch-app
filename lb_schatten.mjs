 const fertig = new Map();

const LESEN = { willReadFrequently: true };
const lies = (f) => {
  const S = [], rest = f.replace(/drop-shadow\((rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]+) ([-\d.]+)px ([-\d.]+)px ([-\d.]+)px\)/gi, (_, farbe, x, y, s) => { S.push([farbe, +x, +y, +s]); return ''; });
  const grau = /grayscale\(1\)/.test(rest); return rest.replace('grayscale(1)', '').trim() || !S.length && !grau ? null : { S, grau };
};
async function male(im, filter, b, h) {
  const w = lies(filter); if (!w || !b || !h) return null; const d = new Image(); d.src = im.currentSrc || im.src; await d.decode();
  const k = Math.min(3, Math.max(1, devicePixelRatio || 1)) * (b < 60 ? 1.5 : 1), luft = Math.ceil(w.S.reduce((a, [, x, y, s]) => Math.max(a, Math.abs(x) + 3 * s, Math.abs(y) + 3 * s), 0)) + 1;
  let c = document.createElement('canvas'); c.width = Math.round((b + 2 * luft) * k); c.height = Math.round((h + 2 * luft) * k); let g =  (c.getContext('2d', LESEN));
  const m = getComputedStyle(im).objectFit === 'contain' || /^data:image\/svg|\.svg(\?|$)/.test(d.src) ? Math.min(b / d.naturalWidth, h / d.naturalHeight) : 0, bb = m ? d.naturalWidth * m : b, hh = m ? d.naturalHeight * m : h;
  g.imageSmoothingQuality = 'high'; g.drawImage(d, (luft + (b - bb) / 2) * k, (luft + (h - hh) / 2) * k, bb * k, hh * k);
  if (w.grau) { const p = g.getImageData(0, 0, c.width, c.height), a = p.data; for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = .2126 * a[i] + .7152 * a[i + 1] + .0722 * a[i + 2]; g.putImageData(p, 0, 0); }
  for (const [farbe, x, y, s] of w.S) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; g =  (n.getContext('2d', LESEN)); g.shadowColor = farbe; g.shadowOffsetX = x * k; g.shadowOffsetY = y * k; g.shadowBlur = 2 * s * k; g.drawImage(c, 0, 0); c.width = c.height = 0; c = n; }
  if (b * h > 12000) return { url: '', c, l: luft / b, o: luft / h };
  const url = c.toDataURL('image/png'); c.width = c.height = 0; const fern = new Image(); fern.src = url; await fern.decode(); return { url, c: null, l: luft / b, o: luft / h };
}
const STIL = ['filter', 'inset', 'left', 'top', 'width', 'height', 'maxWidth'];
async function malen(wurzel, auswahl, zurueck, eigene, gilt) {
  const G = new Map(); for (const im of  (wurzel.querySelectorAll(auswahl))) {
    if (im.tagName !== 'IMG') continue; const f = getComputedStyle(im).filter; if (!f || f === 'none') continue;
    const b = im.offsetWidth, h = im.offsetHeight, k = [im.src.length, im.src.slice(-64), f, b, h].join('|'); if (!G.has(k)) G.set(k, Object.assign([], { f, b, h })); G.get(k).push(im);
  }
  for (const L of G.values()) for (const im of L) { const src = im.src, alt = STIL.map((n) => im.style[n]); zurueck.push(() => { if (im.src !== src) im.src = src; STIL.forEach((n, i) => { im.style[n] = alt[i]; }); }); im.style.filter = 'none'; }
  for (const [k, L] of G) {
    if (!gilt()) return; if (!fertig.has(k)) { await new Promise((ok) => setTimeout(ok, 40)); if (!gilt()) return; fertig.set(k, male(L[0], L.f, L.b, L.h).catch(() => null)); }
    const q = await fertig.get(k); if (!gilt()) return; if (!q) { fertig.delete(k); for (const im of L) im.style.filter = ''; continue; }
    for (const bild of L) {
      let im =  (bild); if (!bild.isConnected) continue;
      if (q.c) { im = document.createElement('canvas'); im.width = q.c.width; im.height = q.c.height; im.getContext('2d').drawImage(q.c, 0, 0); im.className = bild.className; im.setAttribute('aria-hidden', 'true'); bild.replaceWith(im); eigene.push(im); zurueck.push(() => im.replaceWith(bild)); } else im.src = q.url;
      const s = im.style; s.filter = 'none'; s.inset = 'auto'; s.left = -q.l * 100 + '%'; s.top = -q.o * 100 + '%'; s.width = (1 + 2 * q.l) * 100 + '%'; s.height = (1 + 2 * q.o) * 100 + '%'; s.maxWidth = 'none';
    }
  }
}
export function schattenMalen(wurzel, auswahl) {
  let lauf = 0, uhr = 0, b = wurzel.offsetWidth, h = wurzel.offsetHeight;  let zurueck = [];  let eigene = [];
  const frei = () => { for (const c of eigene) c.width = c.height = 0; eigene = []; };
  const los = () => { const ich = ++lauf; for (const z of zurueck.reverse()) z(); zurueck = []; frei(); malen(wurzel, auswahl, zurueck, eigene, () => ich === lauf && wurzel.isConnected); };
  const auge = new ResizeObserver(() => { if (!wurzel.isConnected) { auge.disconnect(); lauf++; frei(); return; } if (!wurzel.offsetWidth || Math.abs(wurzel.offsetWidth - b) < 2 && Math.abs(wurzel.offsetHeight - h) < 2) return; b = wurzel.offsetWidth; h = wurzel.offsetHeight; clearTimeout(uhr); uhr = setTimeout(los, 160); });
  auge.observe(wurzel); los();
}
