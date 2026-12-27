import LB from './lb_schrift.mjs';
import { kommt, geht } from './lb_bewegung.mjs';
import { rundKnopf } from './lb_platte.mjs';
const { el } = LB;

export function hinweisModul(_A) {
  const { main } = _A;
  const offen = () =>  (main.querySelector('.hinweis-karte'));
  const hinweisZu = () => { const k = offen(); if (k) geht(k, 10).then(() => k.remove()); };
  function hinweisKarte(lv) {
    if (offen()) { hinweisZu(); return; }
    const tuch = main.querySelector('.pl-tuch'); if (!tuch) return;
    const k = el('div', 'pl-karte hinweis-karte'), kopf = el('div', 'hinweis-kopf'); k.setAttribute('role', 'note');
    kopf.append(el('span', 'hinweis-i', 'i'), el('span', null, 'Für die Begleitung')); k.append(kopf, el('p', 'hinweis-text', lv.hinweis), rundKnopf('×', hinweisZu, 'Hinweis schließen')); tuch.append(k); passe(k); kommt(k, 0, 10, 260);
  }
  function passe(k) { const t =  (k.querySelector('.hinweis-text')); for (let s = 23; s >= 13; s -= .5) { t.style.fontSize = s + 'px'; if (k.scrollHeight <= k.clientHeight + 1 && k.firstElementChild.getBoundingClientRect().top >= k.getBoundingClientRect().top + 14) break; } }
  addEventListener('resize', () => { const k = offen(); if (k) passe(k); });
  main.addEventListener('click', (e) => { const k = offen(); if (k && !k.contains( (e.target))) { e.stopImmediatePropagation(); e.preventDefault(); hinweisZu(); } }, true);

  return { hinweisKarte, hinweisZu };
}
