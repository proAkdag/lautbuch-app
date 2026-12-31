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
    if (modus === 'ueben') ueben(teil, lv, { wort: 'Zeigen', zeichen: 'boss', klasse: 'zeigen-tuer', tu: () => level(teil, lv, 'zeigen') }, blatt);
    else lauf(teil, lv, { wort: 'Üben', zeichen: 'silben', klasse: 'ueben-tuer', tu: () => level(teil, lv, 'ueben') }, false);
    const tuer = document.querySelector('.ueben-tuer'); if (tuer) tuer.append(sym('stein', 'tuer-stein' + (stolper(teil, lv).length ? '' : ' aus')));
  }

  level = sanft(level, 'beiTipp');
  return { level };
}
