const hoerer = new Set(); let an = false;
export const verdeckt = () => an;
export const leisteVerdeckt = () => an && !!document.querySelector('body > .lb-buch');
export const beiVerdeckt = (fn) => { hoerer.add(fn); return () => { hoerer.delete(fn); }; };
new MutationObserver(() => { const jetzt = !!document.querySelector('body > .lb-buch, body > .lb-regal'); if (jetzt === an) return; an = jetzt; for (const fn of [...hoerer]) fn(an); }).observe(document.body, { childList: true });
