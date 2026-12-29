const TEXT = { spaeter: 'Die neue Fassung lädt noch. Bitte gleich noch einmal.', fehler: 'Das hat nicht geklappt. Bitte später noch einmal.' };
export function neueFassung(raum) {
  let k = null;
  const schau = () => {
    const app =  (window).LB_APP, da = !!(app && app.updateBereit && app.updateBereit());
    if (!da) { if (k) k.remove(); k = null; return; } if (k) return;
    k = document.createElement('div'); k.className = 'sg-neu'; const s = document.createElement('span'), b = document.createElement('button'); s.setAttribute('role', 'status'); s.textContent = 'Neue Fassung bereit'; b.type = 'button'; b.textContent = 'Aktualisieren'; k.append(s, b); raum.append(k);
    b.addEventListener('click', async () => { if (b.getAttribute('aria-disabled') === 'true') return; b.setAttribute('aria-disabled', 'true'); s.textContent = 'Einen Augenblick …'; let r = 'fehler'; try { r = await app.aktualisieren(); } catch (e) { console.warn(e); } b.removeAttribute('aria-disabled'); if (r !== 'ok') s.textContent = TEXT[r] || TEXT.fehler; });
  };
  const o = new MutationObserver(schau); o.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); schau();
  return () => { o.disconnect(); if (k) k.remove(); k = null; };
}
