import LB from './lb_schrift.mjs';
import WEG from './lb_weg.mjs';
import { knopf } from './lb_knopf.mjs';
import { kommt, geht } from './lb_bewegung.mjs';
import { lies, schreib, licht, speichern } from './lb_speicher.mjs';
const { el } = LB;

export const FREI_KEY = 'lautbuch.offen.v1', GESEHEN_KEY = 'lautbuch.weg.gesehen.v1';
export const freieOrte = () => { const l = lies(FREI_KEY, []); return Array.isArray(l) ? l.filter((id) => WEG.teile.some((w) => w.id === id)) : []; };
export const freieOrteOhne = (weg) => { const l = freieOrte(), b = l.filter((id) => !weg(id)); if (b.length !== l.length) schreib(FREI_KEY, b); };

export function freischaltenDialog(A) {
  const d =  (el('dialog', 'schublade loeschen freischalten')); d.setAttribute('aria-label', 'Lektionen freischalten');
  const zu = () => geht(d, 12).then(() => d.close()), kopf = el('div', 'schublade-kopf'); kopf.append(el('h2', null, 'Lektionen freischalten'), knopf('ikon schliessen', '×', zu, 'schließen'));
  const alle = WEG.teile.map((w) => ({ w, o: A.ortVon(w) })).filter((x) => x.o), stand = A.wegStand(), vorher = freieOrte();
  const name = ({ w }) => w.ziel ? 'Leuchtturm' : w.zeichen.join(' ').trim(), hat = (o, id) => !!(licht[o.t.id] || {})[id], fehlt = (o) => o.ids.filter((id) => !hat(o, id));
  const vonSelbst = (id) => !['rand', 'nebel'].includes(stand[id]) && !vorher.includes(id);
  let art = 'offen', blick =  (null); const auf = new Set(vorher), gold =  (new Map());
  const artWahl = A.gruppe('Art', [['offen', 'Nur öffnen'], ['gold', 'Als geschafft eintragen']], art, (w) => { art = w; blick = null; neu(); });
  const erklaert = el('p', 'meldung'), orte = el('div', 'loesch-chips'), lektionen = el('div', 'loesch-chips'), lBlock = el('div', 'loesch-block'), lTitel = el('h3'); lBlock.append(lTitel, lektionen);
  const oBlock = el('div', 'loesch-block'); oBlock.append(el('h3', null, 'Welche Orte?'), orte);
  const zusammen = el('p', 'meldung loesch-zusammen'); zusammen.setAttribute('aria-live', 'polite');
  const los = knopf('leise loesch-los', '', () => {
    if (los.getAttribute('aria-disabled') === 'true' || (art === 'gold' && !A.bestaetigt(los, 'Wirklich eintragen?'))) return;
    if (art === 'offen') schreib(FREI_KEY, alle.map((x) => x.w.id).filter((id) => auf.has(id)));
    else {
      for (const [id, l] of gold) { const { o } =  (alle.find((x) => x.w.id === id)); for (const k of l) (licht[o.t.id] ||= {})[k] = true; speichern(o.t.id); }
      const jetzt = A.wegStand(); schreib(GESEHEN_KEY, WEG.teile.filter((w) => jetzt[w.id] === 'meister').map((w) => w.id));
    }
    d.close(); A.fertig();
  });
  const chip = (text, an, ruht, tu, mehr = '') => { const b =  (el('button', 'knopf loesch-chip' + mehr, text)); b.type = 'button'; b.addEventListener('click', () => { if (!ruht) tu(); }); b.setAttribute('aria-pressed', String(an)); if (ruht) { b.setAttribute('aria-disabled', 'true'); b.classList.add('licht-ruht'); } return b; };
  const ganz = (x) => { gold.set(x.w.id, new Set(fehlt(x.o))); };
  function neu() {
    const offen = art === 'offen'; artWahl.querySelectorAll('.schreib-wahl').forEach((b, i) => b.setAttribute('aria-pressed', String((i === 0) === offen)));
    erklaert.textContent = offen ? 'Der Ort steht offen, und alle seine Lektionen lassen sich lesen. Gold gibt es dafür nicht. Ein zweiter Tipp schließt ihn wieder.' : 'Die Lektionen werden golden, als hätte Ihr Kind sie gelesen. Nach der Station öffnen sich Truhe, Bilder und der nächste Ort. Zurück geht es nur mit „Lichter löschen“.';
    const moeglich = alle.filter((x) => offen ? !vonSelbst(x.w.id) : fehlt(x.o).length), an = (x) => offen ? auf.has(x.w.id) : gold.has(x.w.id), alleAn = moeglich.length > 0 && moeglich.every(an);
    orte.replaceChildren(...alle.map((x) => { const id = x.w.id, ruht = !moeglich.includes(x), b = chip(name(x), !ruht && an(x), ruht, () => {
      if (offen) { if (auf.has(id)) auf.delete(id); else auf.add(id); } else if (gold.has(id) && blick === x) { gold.delete(id); blick = null; } else { if (!gold.has(id)) ganz(x); blick = x; } neu(); }, ruht ? (offen ? '' : ' frei-gold') : '');
      b.dataset.ort = id; if (ruht) b.title = offen ? 'schon offen' : 'schon golden'; return b; }),
      ...(moeglich.length > 1 ? [(() => { const b = chip(alleAn ? 'Keine' : 'Alle', false, false, () => { for (const x of moeglich) if (alleAn) { auf.delete(x.w.id); gold.delete(x.w.id); } else if (offen) auf.add(x.w.id); else if (!gold.has(x.w.id)) ganz(x); blick = null; neu(); }, ' frei-alle'); b.dataset.ort = 'alle'; return b; })()] : []));
    lBlock.hidden = offen || !blick;
    if (!offen && blick) {
      const x = blick, l = gold.get(x.w.id) || new Set(); lTitel.textContent = 'Was in ' + name(x) + '?';
      lektionen.replaceChildren(...x.o.ids.map((id, i) => { const da = hat(x.o, id), b = chip(id === 'boss' ? 'Station' : 'Lektion ' + (i + 1), !da && l.has(id), da, () => { if (l.has(id)) l.delete(id); else l.add(id); if (l.size) gold.set(x.w.id, l); else gold.delete(x.w.id); neu(); }, da ? ' frei-gold' : ''); b.dataset.lektion = id; return b; }));
    }
    let text = '', bereit = true;
    if (offen) {
      const dazu = alle.filter((x) => auf.has(x.w.id) && !vorher.includes(x.w.id)), fort = alle.filter((x) => !auf.has(x.w.id) && vorher.includes(x.w.id)); bereit = !!(dazu.length || fort.length);
      text = [dazu.length ? 'Geöffnet wird: ' + dazu.map(name).join(', ') + '.' : '', fort.length ? 'Wieder geschlossen wird: ' + fort.map(name).join(', ') + '. Begonnene Orte bleiben offen.' : ''].filter(Boolean).join(' ') || 'Noch nichts gewählt.';
    } else {
      const l = alle.filter((x) => gold.has(x.w.id)); bereit = l.length > 0;
      text = l.length ? 'Golden wird: ' + l.map((x) => name(x) + ((gold.get(x.w.id) || new Set()).size === fehlt(x.o).length ? '' : ' (' + x.o.ids.map((id, i) => (gold.get(x.w.id) || new Set()).has(id) ? id === 'boss' ? 'Station' : 'Lektion ' + (i + 1) : '').filter(Boolean).join(', ') + ')')).join(', ') + '.' : 'Noch nichts gewählt.';
    }
    zusammen.textContent = text; los.setAttribute('aria-disabled', String(!bereit)); los.classList.toggle('licht-ruht', !bereit); delete los.dataset.frage; los.textContent = offen ? 'Übernehmen' : 'Eintragen';
  }
  const inhalt = el('div', 'loesch-inhalt'), fuss = el('div', 'loesch-fuss'), aktionen = el('div', 'schublade-knoepfe'); aktionen.append(los, knopf('leise', 'Abbrechen', zu));
  inhalt.append(el('div', 'loesch-block'), oBlock, lBlock);  (inhalt.firstChild).append(artWahl, erklaert); fuss.append(zusammen, aktionen); d.append(kopf, inhalt, fuss);
  d.addEventListener('close', () => d.remove()); neu(); document.body.append(d); d.showModal(); kommt(d, 0, 16, 360);
}
