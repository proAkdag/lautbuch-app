import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import folge from './lb_folge.mjs';
import welt from './lb_welt.mjs';
import { lies, schreib, licht } from './lb_speicher.mjs';
import { ruhig, kommt, geht, anim, fertigVon } from './lb_bewegung.mjs';
import { knopf } from './lb_knopf.mjs';
import { ton } from './lb_ton.mjs';
const { el, sym } = LB;

export const POST_KEY = 'lautbuch.post.v1';
export const MAX_BRIEFE = 6, ZEILEN = 3, LAENGE = 32;

const zeichen = (t) => 'Segmenter' in Intl ? Array.from(new Intl.Segmenter('de').segment(t), (s) => s.segment) : Array.from(t);
export function zeileSauber(roh) {
  if (typeof roh !== 'string') return '';
  const t = roh.slice(0, 2000).normalize('NFC').replace(/[\p{Cc}\p{Zl}\p{Zp}\u00ad\u200b\u2028\u2029]/gu, ' ').replace(/\s+/g, ' ').trim();
  let n = 0; const aus = [];
  for (const z of zeichen(t)) { if (z !== '-' && ++n > LAENGE) break; aus.push(z); }
  return aus.join('').trim();
}
const teile = (w) => { const m =  (w.match(/^([^\p{L}]*)(.*?)([^\p{L}]*)$/su)); return { vor: m[1], kern: m[2], nach: m[3] }; };

 let schatz = null;
const schnitte = (mit) => { const aus = []; let n = 0; for (const c of mit) { if (c === '-') { if (n) aus.push(n); } else n += c.length; } return aus.filter((x) => x < n); };
const wortschatz = () => {
  if (schatz) return schatz;
  schatz = new Map();
  for (const t of Object.values( (window).LAUTBUCH_TEILE || {})) for (const lv of t.level || []) for (const w of (lv.woerter || []).flat())
    if (typeof w === 'string' && !w.includes(' ')) { const k = teile(w).kern; schatz.set(k.replace(/-/g, '').toLowerCase(), schnitte(k)); }
  return schatz;
};
const setze = (ohne, stellen) => Array.from({ length: stellen.length + 1 }, (_, i) => ohne.slice(i ? stellen[i - 1] : 0, stellen[i])).join('-');
export function trenne(kern, eigene) {
  const ohne = kern.replace(/-/g, ''), k = ohne.toLowerCase();
  const s = eigene && eigene.get(k) || (kern.includes('-') ? schnitte(kern) : wortschatz().get(k)) || schnitte(LB.silbiere(ohne));
  return setze(ohne, s);
}
function wortBild(w) {
  const { vor, kern, nach } = teile(w), box = el('span', 'wort');
  if (vor) box.append(el('span', 'zei', vor));
  if (kern) { if (/[\u{10000}-\u{10ffff}]/u.test(kern)) box.append(el('span', 'zei', kern)); else box.append(...LB.wort(kern).childNodes); }
  if (nach) box.append(el('span', 'zei', nach));
  return box;
}

const LAUTE = new Map(welt.zonen.flatMap((z) => z.laute).map((l) => [l.k, l])), GLEICH = { ai: 'ei' };
const hatLicht = (teil) => Object.entries(licht[teil] || {}).some(([k, v]) => v === true && /^(l\d+|p\d+|boss)$/.test(k));
export function lautBekannt(z) { const l = LAUTE.get(GLEICH[z] || z); return !!l && bekannt(l); }
function bekannt(l) {
  return welt.stand(l, licht) !== 'nebel' || folge.FOLGE.slice(folge.stelle(l.teil) + 1).some((f) => hatLicht(f.teil));
}
const REGELN =  ([['r1', 'l4', /([b-df-hj-np-tv-z])-?\1/g], ['r3', 'l2', /n-?k/g], ['r4', 'l1', /c-?k|t-?z/g], ['r4', 'l2', /aa|ee|oo|[aeiouäöü]h/g]])
  .map(([teil, frei, muster]) => ({ teil, frei, meister: 'boss', muster }));
export function neueLaute(box, markiere) {
  const aus = new Set();
  const regeln = REGELN.filter((r) => !bekannt(r));
  for (const w of box.querySelectorAll('.wort')) {
    let t = ''; const von =  ([]), regel = new Map();
    w.querySelectorAll('.silbe').forEach((s, i) => { if (i) { t += '-'; von.push(null); } for (const e of s.children) { const x = (e.textContent || '').toLowerCase(); t += x; for (let n = 0; n < x.length; n++) von.push(e); } });
    for (const r of regeln) for (const m of t.matchAll(r.muster)) {
      const h = m[0].endsWith('h') && !m[0].startsWith('h');
      for (let i = m.index + (h ? 1 : 0); i < m.index + m[0].length; i++) if (von[i]) regel.set(von[i], h ? 'stummes H' : m[0].replace('-', '').toUpperCase());
    }
    for (const s of w.querySelectorAll('.vok, .kon, .klang, .verb, .ch-ach, .ch-ich')) {
      const z = (s.textContent || '').toLowerCase(), k = regel.get(s), neu = !lautBekannt(z) && !(z === 'c' && k === 'CK');
      if (neu) aus.add(z === 'ß' ? 'ß' : z.toUpperCase());
      if (k) aus.add(k);
      if (markiere && (neu || k)) s.classList.add('po-neu');
    }
  }
  return [...aus];
}

export function briefe() {
  const roh = lies(POST_KEY, null), liste = roh && Array.isArray(roh.briefe) ? roh.briefe : [];
  return liste.filter((b) => b && typeof b === 'object' && Array.isArray(b.zeilen))
    .map((b, i) => ({ id: String(b.id || 'b' + i), am: String(b.am || ''), zeilen: b.zeilen.map(zeileSauber).filter(Boolean).slice(0, ZEILEN), gelesen: b.gelesen === true, siegel: Object.hasOwn(SIEGEL, b.siegel) ? b.siegel : 'herz' }))
    .filter((b) => b.zeilen.length).slice(0, MAX_BRIEFE);
}
const sichere = (liste) => { schreib(POST_KEY, { v: 1, briefe: liste }); const da = briefe(); window.dispatchEvent(new Event('lautbuch:post')); return da.length === liste.length && da.every((b, i) => b.id === liste[i].id && b.gelesen === liste[i].gelesen); };
export const wartet = () => briefe().filter((b) => !b.gelesen).pop() || null;
export function schicke(zeilen, siegel = 'herz') {
  const z = zeilen.map(zeileSauber).filter(Boolean).slice(0, ZEILEN); if (!z.length) return 'leer';
  const vorher = briefe(), liste = vorher.slice();
  if (liste.length >= MAX_BRIEFE) { const alt = liste.map((b) => b.gelesen).lastIndexOf(true); if (alt < 0) return 'voll'; liste.splice(alt, 1); }
  liste.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), am: new Date().toISOString().slice(0, 10), zeilen: z, gelesen: false, siegel });
  if (sichere(liste)) return 'ok';
  sichere(vorher); return 'speicher';
}
export const gelesen = (id) => sichere(briefe().map((b) => b.id === id ? { ...b, gelesen: true } : b));
export const nimmAb = (id) => sichere(briefe().filter((b) => b.id !== id));

const svg = (cls, inhalt) =>  (document.importNode(new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 284 200" class="${cls}" aria-hidden="true" fill="none" stroke="#2c1810" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${inhalt}</svg>`, 'image/svg+xml').documentElement, true));
const RUECKEN = '<rect x="6" y="6" width="272" height="188" rx="13" fill="#e9c98c"/>';
const TASCHE = '<path d="M6 24 142 118 278 24V181a13 13 0 0 1-13 13H19a13 13 0 0 1-13-13z" fill="#fff3d6"/><path d="M12 188 108 95M272 188 176 95" stroke-width="4"/>';
const KLAPPE = '<path d="M17 6H267a11 11 0 0 1 6 20L150 122a13 13 0 0 1-16 0L11 26A11 11 0 0 1 17 6z" fill="#ffe3a3"/>';
const HERZ = 'M142 133c-11-8-17-14-17-21 0-10 13-13 17-4 4-9 17-6 17 4 0 7-6 13-17 21z';
const rund = (n, r, fn) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return fn(+(Math.cos(a) * r).toFixed(1), +(Math.sin(a) * r).toFixed(1), i); }).join('');
const zacken = (n, R, r) => rund(2 * n, 1, (_x, _y, i) => { const a = (i / (2 * n)) * 2 * Math.PI - Math.PI / 2, q = i % 2 ? r : R; return (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); }) + 'z';
const punkt = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const SIEGEL = {
  herz: { name: 'Herz', wachs: '#c0563f', m: (f) => `<path transform="translate(-142 -118)" d="${HERZ}" fill="${f}"/>` },
  stern: { name: 'Stern', wachs: '#4d7ba1', m: (f) => `<path d="${zacken(5, 20, 9)}" fill="${f}"/>` },
  mond: { name: 'Mond', wachs: '#6d5a94', m: (f) => `<path d="M6-17A18 18 0 1 0 17 8 15 15 0 0 1 6-17z" fill="${f}"/>` },
  blume: { name: 'Blume', wachs: '#b5628a', m: (f, l) => rund(6, 10.5, (x, y) => punkt(x, y, 6.6, f)) + punkt(0, 0, 5, l) },
  klee: { name: 'Kleeblatt', wachs: '#5c8649', m: (f) => `<path d="M0 4q3 9 9 14" fill="none" stroke="${f}" stroke-width="3.6"/>` + [0, 90, 180, 270].map((g) => `<path transform="rotate(${g}) translate(-142 -128) translate(0 -4) scale(1)" d="M142 129c-8-6-11-9-11-14 0-7 8-9 11-3 3-6 11-4 11 3 0 5-3 8-11 14z" fill="${f}"/>`).join('') },
  pfote: { name: 'Pfote', wachs: '#8b5c3b', m: (f) => `<path d="M0 0c7 0 13 7 13 12 0 6-7 5-13 5s-13 1-13-5C-13 7-7 0 0 0z" fill="${f}"/>` + [[-13, -3, 4], [-5.5, -11, 4.6], [5.5, -11, 4.6], [13, -3, 4]].map(([x, y, r]) => punkt(x, y, r, f)).join('') },
  fisch: { name: 'Fisch', wachs: '#3a8583', m: (f, l) => `<path d="M-18 0C-12-12 4-13 10-2l9-8v20l-9-8C4 13-12 12-18 0z" fill="${f}"/>` + punkt(-9, -2.5, 2.3, l) },
  pilz: { name: 'Pilz', wachs: '#a8483c', m: (f, l) => `<path d="M-19 2C-18-12-8-18 0-18S18-12 19 2z" fill="${f}"/><path d="M-6 5H6l2 13H-8z" fill="${f}"/>` + punkt(-8, -6, 3, l) + punkt(3, -11, 3, l) + punkt(9, -3, 2.6, l) },
  sonne: { name: 'Sonne', wachs: '#c06f2f', m: (f, l) => `<path d="${zacken(10, 20, 12.5)}" fill="${f}"/>` + punkt(0, 0, 9.5, l) + punkt(0, 0, 7, f) },
  katze: { name: 'Katze', wachs: '#6a6058', m: (f, l) => `<path d="M-14-17-5-11Q0-12.5 5-11L14-17Q17-6 16 2 14 16 0 16T-16 2Q-17-6-14-17z" fill="${f}"/>` + punkt(-6, 0, 2.4, l) + punkt(6, 0, 2.4, l) + `<path d="M-3 6H3L0 9.5z" fill="${l}"/>` },
  falter: { name: 'Schmetterling', wachs: '#7b5fa8', m: (f, l) => [-1, 1].map((s) => `<path transform="scale(${s} 1)" d="M2-2C5-16 19-19 19-9 19-2 12 1 6 1 14 2 16 7 13 12 9 18 3 12 2 5z" fill="${f}"/>` + punkt(s * 12.5, -8.5, 2.6, l)).join('') + `<path d="M0-9V12" stroke="${f}" stroke-width="3.4" fill="none"/>` },
  anker: { name: 'Anker', wachs: '#365a78', m: (f, l) => punkt(0, -13, 5.2, f) + punkt(0, -13, 2, l) + `<path d="M0-8V16M-8-3H8M-16 5Q-13 16 0 16T16 5" fill="none" stroke="${f}" stroke-width="4.4"/>` }
};
const motiv = (id, f, l) => `<g stroke="none">${SIEGEL[id].m(f, l)}</g>`;
const siegelBild = (id) => `<circle cx="142" cy="118" r="29" fill="${SIEGEL[id].wachs}"/><g transform="translate(142 118)">${motiv(id, '#ffe9d2', SIEGEL[id].wachs)}</g>`;
const marke = (cls, id, deckung) => svg(cls, `<g transform="translate(142 118) scale(2)" opacity="${deckung}">${motiv(id, SIEGEL[id].wachs, '#fffaf0')}</g>`);
export const umschlag = (cls, siegel = 'herz') => svg(cls, RUECKEN + TASCHE + KLAPPE + siegelBild(siegel));
function bogen(zeilen, siegel, baue = wortBild) {
  const k = el('div', 'po-bogen'), z = el('div', 'po-zeilen');
  for (const t of zeilen) { const r = el('div', 'po-zeile'); r.append(...t.split(' ').map(baue)); z.append(r); }
  k.append(marke('po-marke', siegel, .5), z);
  return k;
}
export function passe(k) {
  const z =  (k.querySelector('.po-zeilen')); if (!z || !k.clientWidth) return;
  const b = k.clientWidth, passt = (px) => { z.style.fontSize = px.toFixed(1) + 'px'; return z.scrollWidth <= z.clientWidth + 1 && z.scrollHeight <= z.clientHeight + 1; };
  for (const [von, bis, um] of  ([[.12, .052, false], [.075, .02, true]])) {
    k.classList.toggle('po-umbruch', um);
    for (let s = von; s >= bis; s -= .004) if (passt(b * s)) return;
  }
}

export function schreibSeite({ bestaetigt }) {
  const seite = el('div', 'po-schreiben'), eigene =  (new Map());
  const links = el('section', 'mn-blatt'), titel = el('h3'), rechts = el('section', 'mn-blatt'), karte = el('div', 'po-vorschau'), richten = el('div', 'po-richten'), hinweis = el('p', 'meldung po-hinweis'), antwort = el('p', 'meldung po-antwort');
  hinweis.setAttribute('aria-live', 'polite'); antwort.setAttribute('role', 'status'); richten.hidden = true;
  const BEISPIEL = ['Schau unter dein Kissen.', 'Da liegt etwas.', 'Kuss von Mama'];
  const felder = Array.from({ length: ZEILEN }, (_, i) => {
    const f =  (el('input', 'po-feld')); f.type = 'text'; f.maxLength = LAENGE + 12; f.autocomplete = 'off'; f.placeholder = BEISPIEL[i]; f.setAttribute('aria-label', 'Zeile ' + (i + 1)); f.enterKeyHint = i < ZEILEN - 1 ? 'next' : 'done';
    f.addEventListener('input', () => { antwort.textContent = ''; male(); });
    f.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); if (i < ZEILEN - 1) felder[i + 1].focus(); else f.blur(); });
    return f;
  });
  const wortTeile = (w) => { const t = teile(w); return t.vor + (t.kern ? trenne(t.kern, eigene) : '') + t.nach; };
  const text = () => felder.map((f) => zeileSauber(f.value)).filter(Boolean).map((z) => z.split(' ').map(wortTeile).join(' '));
  let siegel = 'herz';
  let offen = '';
  const male = () => {
    const t = text(), leer = !t.length;
    const k = bogen(leer ? BEISPIEL.slice(0, 2).map((z) => z.split(' ').map(wortTeile).join(' ')) : t, siegel, (w) => {
      const b = wortBild(w), kern = teile(w).kern.replace(/-/g, ''); if (leer || kern.length < 2) return b;
      const n = knopf('po-wort', b, () => { offen = offen === kern ? '' : kern; male(); }, 'Silben von „' + kern + '“ richten'); n.setAttribute('aria-expanded', String(offen === kern)); return n;
    });
    k.classList.toggle('po-beispiel', leer);
    const neu = leer ? [] : neueLaute(k, true);
    karte.replaceChildren(k); passe(k);
    hinweis.textContent = leer ? 'So sieht Ihr Kind den Brief.' : neu.length ? 'Noch neu für Ihr Kind: ' + neu.join(', ') + ' (gepunktet, nur hier zu sehen). Abschicken geht trotzdem, lesen Sie diese Stellen gemeinsam.' : 'Ihr Kind kennt alle Laute in diesem Brief.';
    if (offen && !t.some((z) => z.split(' ').some((w) => teile(w).kern.replace(/-/g, '') === offen))) offen = '';
    richten.hidden = !offen; if (offen) richte();
    ab.setAttribute('aria-disabled', String(leer)); ab.classList.toggle('licht-ruht', leer);
  };
  const richte = () => {
    const mit = trenne(offen, eigene), st = new Set(schnitte(mit)), reihe = el('div', 'po-buchstaben'); let n = 0;
    for (const c of offen) {
      const i = n; n += c.length;
      const b = knopf('po-buchstabe' + (i && st.has(i) ? ' po-anfang' : ''), c, () => {
        if (!i) return; if (st.has(i)) st.delete(i); else st.add(i);
        eigene.set(offen.toLowerCase(), [...st].sort((x, y) => x - y)); male(); const neu =  (richten.querySelectorAll('.po-buchstabe')[[...offen.slice(0, i)].length]); if (neu) neu.focus({ preventScroll: true });
      }, c + (i ? st.has(i) ? ', beginnt eine Silbe' : ', gehört zur Silbe davor' : ', Wortanfang'));
      if (!i) b.setAttribute('aria-disabled', 'true'); else b.setAttribute('aria-pressed', String(st.has(i)));
      reihe.append(b);
    }
    richten.replaceChildren(el('p', 'meldung', 'Tippen Sie auf den Buchstaben, mit dem eine neue Silbe beginnt.'), reihe, knopf('klein po-fertig', 'fertig', () => { offen = ''; male(); }));
  };
  const abBild = el('span', 'po-ab-platz', umschlag('po-ab-bild')), ab = knopf('po-ab', [abBild, el('span', null, 'Abschicken')], async () => {
    if (ab.getAttribute('aria-disabled') === 'true') return;
    const r = schicke(text(), siegel);
    if (r !== 'ok') { antwort.textContent = r === 'voll' ? 'An der Pinnwand hängen schon ' + MAX_BRIEFE + ' ungelesene Briefe. Lassen Sie Ihr Kind erst einen lesen oder nehmen Sie einen ab.' : 'Nicht abgeschickt: Der Speicher ist voll.'; return; }
    const k =  (karte.firstElementChild); offen = ''; richten.hidden = true;
    ab.setAttribute('aria-disabled', 'true'); ton('falz', { laut: .6 });
    if (!ruhig()) await fertigVon(anim(k, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.7, .12)', opacity: 1, offset: .55 }, { transform: 'translateY(40px) scale(.2, .1)', opacity: 0 }], { duration: 620, fill: 'forwards' }), 620);
    felder.forEach((f) => { f.value = ''; }); eigene.clear(); male(); kommt(karte, 0, 0, 300);
    antwort.textContent = 'Abgeschickt. Der Umschlag hängt im Zimmer an der Pinnwand. Am Knopf „Zimmer“ sitzt ein kleiner Umschlag, bis der Brief gelesen ist.';
  });
  const auswahl = el('div', 'po-siegelwahl'); auswahl.setAttribute('role', 'group'); auswahl.setAttribute('aria-label', 'Siegel');
  const waehle = (id) => { siegel = id; for (const b of auswahl.children) b.setAttribute('aria-pressed', String( (b).dataset.siegel === id)); abBild.replaceChildren(umschlag('po-ab-bild', id)); const m = karte.querySelector('.po-marke'); if (m) m.replaceWith(marke('po-marke', id, .5)); };
  for (const [id, s] of Object.entries(SIEGEL)) {
    const bild = svg('po-siegelbild', siegelBild(id)); bild.setAttribute('viewBox', '109 85 66 66');
    const b = knopf('po-siegelknopf', bild, () => waehle(id), s.name); b.dataset.siegel = id; b.setAttribute('aria-pressed', String(id === siegel)); auswahl.append(b);
  }
  const wand = el('section', 'mn-blatt po-wand'), reihen = el('div', 'po-reihen');
  wand.append(el('h3', null, 'An der Pinnwand'), reihen);
  const maleWand = () => {
    const L = briefe(); wand.hidden = !L.length;
    reihen.replaceChildren(...L.map((b) => {
      const z = el('div', 'po-reihe'), t = el('div', 'po-reihe-text'), a = knopf('leise po-abnehmen', 'Abnehmen', () => { if (bestaetigt(a, 'Wirklich abnehmen?')) nimmAb(b.id); }, null);
      t.append(el('span', null, b.zeilen.join(' / ').replace(/-/g, '')), el('span', 'meldung', b.gelesen ? 'gelesen' : 'wartet im Umschlag')); z.append(t, a); return z;
    }));
  };
  links.append(titel, el('p', 'meldung', 'Ein bis drei kurze Zeilen. Der Umschlag wartet im Zimmer, und Ihr Kind liest ihn selbst.'), ...felder, el('h3', null, 'Siegel'), auswahl);
  rechts.append(karte, hinweis, richten, ab, antwort);
  seite.append(links, rechts, wand);
  const neuMessen = () => { const k =  (karte.querySelector('.po-bogen')); if (k) passe(k); };
  addEventListener('lautbuch:post', maleWand); addEventListener('resize', neuMessen);
  return { el: seite, zeigen: () => { const n = String(lies('lautbuch.name.v1', '') || '').trim(); titel.textContent = n ? 'Ihr Brief an ' + n : 'Ihr Brief'; male(); maleWand(); if (document.fonts) document.fonts.ready.then(neuMessen); },
    ende: () => { removeEventListener('lautbuch:post', maleWand); removeEventListener('resize', neuMessen); } };
}

export function fuerPinnwand() {
  const w = wartet(), alt = briefe().filter((b) => b.gelesen);
  const taste = (cls, name, fn) => { const e = el('div', cls); e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', name); let zu = 0; const los = () => { const t = performance.now(); if (t < zu) return; zu = t + 500; fn(e); }; e.addEventListener('click', los); e.addEventListener('keydown', (x) => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); los(); } }); return e; };
  let u = null, s = null;
  if (w) { u = taste('po-haengt', 'ein Brief für dich', (e) => oeffne(e, [w], 0)); u.append(umschlag('po-haengt-bild', w.siegel)); }
  if (alt.length) { s = taste('z-leerplatz po-erste', alt.length > 1 ? 'deine Briefe' : 'dein Brief', (e) => oeffne( (e.firstElementChild), alt, 0)); const k = el('div', 'z-minikarte po-stapel' + (alt.length > 1 ? ' po-mehrere' : '')); s.append(k); k.append(marke('po-stapel-herz', alt[0].siegel, .7), el('span', 'z-mini-text', alt[0].zeilen.join(' ').replace(/-/g, ''))); }
  return { umschlag: u, stapel: s };
}

export function oeffne(von, liste, nr) {
  const d =  (el('dialog', 'po-lesen')), decke = el('div', 'po-decke'), buehne = el('div', 'po-buehne'); d.setAttribute('aria-label', 'Brief');
  d.append(decke, buehne); document.body.append(d); d.showModal();
  let zu = false, dran = false;
  const lage = (a, b) => `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${Math.max(.05, a.width / b.width)})`;
  const heim = () => { const p = von.isConnected ? von :  (document.querySelector('.po-stapel')); return p ? p.getBoundingClientRect() : null; };
  const schliesse = async () => {
    if (zu || dran) return; zu = true;
    const k =  (buehne.lastElementChild), h = heim();
    geht(decke, 0, 320);
    if (k && h && h.width && !ruhig()) await fertigVon(anim(k, [{ transform: 'none', opacity: 1 }, { transform: lage(h, k.getBoundingClientRect()), opacity: .2 }], { duration: 420, fill: 'forwards' }), 420); else if (k) await geht(k, 0, 160);
    d.close();
  };
  d.addEventListener('cancel', (e) => { e.preventDefault(); schliesse(); }); d.addEventListener('close', () => { d.remove(); if (resizer) removeEventListener('resize', resizer); });
  d.addEventListener('click', (e) => { if (!( (e.target).closest('.po-bogen, .po-gross, button'))) schliesse(); });
  let resizer =  (null);
  const blatt = (i) => {
    const h = el('div', 'po-blatt'), k = bogen(liste[i].zeilen, liste[i].siegel); h.append(k, knopf('ikon schliessen po-zu', '×', schliesse, 'Brief schließen'));
    if (liste.length > 1) for (const [r, s, n] of  ([[-1, 'zurueck', 'voriger Brief'], [1, 'vor', 'nächster Brief']])) {
      const b = knopf('ikon po-weiter po-' + s, sym(s), () => { const j = i + r; if (!liste[j]) return; const neu = blatt(j); buehne.replaceChildren(neu); passe( (neu.firstElementChild)); ton('blatt_wendet', { laut: .6 }); kommt(neu, 0, 0, 300); }, n);
      const ruht = !liste[i + r]; b.setAttribute('aria-disabled', String(ruht)); b.classList.toggle('licht-ruht', ruht); h.append(b);
    }
    return h;
  };
  resizer = () => { const k =  (buehne.querySelector('.po-bogen')); if (k) passe(k); }; addEventListener('resize', resizer);
  kommt(decke, 0, 0, 320);
  if (liste[nr].gelesen) {
    const b = blatt(nr); buehne.append(b); passe( (b.firstElementChild));
    if (!ruhig()) anim(b, [{ transform: lage(von.getBoundingClientRect(), b.getBoundingClientRect()), opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 460 });
    return;
  }
  const g = el('div', 'po-gross'), klappe = svg('po-lage po-klappe', KLAPPE), siegel = el('button', 'po-siegel', svg('po-lage', siegelBild(liste[nr].siegel))), zettel = el('div', 'po-zettel');
  siegel.type = 'button'; siegel.setAttribute('aria-label', 'Brief öffnen');
  g.append(svg('po-lage', RUECKEN), zettel, svg('po-lage po-tasche', TASCHE), klappe, siegel); buehne.append(g);
  if (!ruhig()) anim(g, [{ transform: lage(von.getBoundingClientRect(), g.getBoundingClientRect()) + ' rotate(-6deg)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 560 });
  von.style.visibility = 'hidden'; d.addEventListener('close', () => { von.style.visibility = ''; });
  const auf = async () => {
    if (dran || zu) return; dran = true;
    const id = liste[nr].id;
    if (!ruhig()) {
      ton('bogen_setzt'); await fertigVon(anim(siegel, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.18)', opacity: 1, offset: .5 }, { transform: 'scale(1.14)', opacity: 1, offset: .65 }, { transform: 'scale(.5)', opacity: 0 }], { duration: 850, fill: 'forwards' }), 850);
      ton('falz'); await fertigVon(anim(klappe, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }), 420);
      klappe.classList.add('po-hinten'); await fertigVon(anim(klappe, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(-1)' }], { duration: 480, easing: 'ease-out', fill: 'forwards' }), 480);
      ton('blatt_wendet'); await fertigVon(anim(zettel, [{ transform: 'none' }, { transform: 'translateY(-50%)' }], { duration: 1250, fill: 'forwards' }), 1250);
    }
    gelesen(id);
    const a = zettel.getBoundingClientRect(), b = blatt(nr); buehne.append(b); passe( (b.firstElementChild)); zettel.style.visibility = 'hidden';
    geht(g, 160, 600).then(() => g.remove());
    if (!ruhig()) await fertigVon(anim(b, [{ transform: lage(a, b.getBoundingClientRect()) }, { transform: 'none' }], { duration: 950 }), 950);
    dran = false; const x =  (b.querySelector('.po-zu')); if (x) x.focus({ preventScroll: true, focusVisible: false });
  };
  g.addEventListener('click', auf);
}
