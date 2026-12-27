import LB from './lb_schrift.mjs';
import './lb_symbole.mjs';
import './lb_bilder.mjs';
const { sym } = LB;

export function raumModul(_A) {
  const { leer, stolper, kopfLeiste, sinnVorladen, sanft } = _A;
  const ueben = (...x) => _A.ueben(...x);
  const lauf = (...x) => _A.lauf(...x);
  function level(teil, lv, modus, blatt) {
    leer();
    kopfLeiste(teil, lv.id, lv);
    document.body.classList.add(modus === 'ueben' ? 'im-ueben' : 'im-zeigen');
     sinnVorladen(teil, lv);
    const schalter = { name: 'Üben oder Zeigen', an: modus, tu: (m) => level(teil, lv, m), wahl: [{ id: 'ueben', wort: 'Üben', klasse: 'ueben-tuer' }, { id: 'zeigen', wort: 'Zeigen', klasse: 'zeigen-tuer' }] };
    if (modus === 'ueben') ueben(teil, lv, schalter, blatt); else lauf(teil, lv, schalter, false);
    const tuer = document.querySelector('.leiste .ueben-tuer'); if (tuer) tuer.append(sym('stein', 'tuer-stein' + (stolper(teil, lv).length ? '' : ' aus')));
  }

  level = sanft(level, 'beiTipp');
  return { level };
}
