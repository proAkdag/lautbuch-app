export const vergroessert = () => ((window.visualViewport && visualViewport.scale) || 1) > 1.02;
const imFeld = (e) => !!(e.target && e.target.closest && e.target.closest('input, textarea'));
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => { if (!vergroessert()) e.preventDefault(); }, { passive: false });
for (const ev of ['contextmenu', 'selectstart']) document.addEventListener(ev, (e) => { if (!imFeld(e)) e.preventDefault(); });
document.addEventListener('dragstart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => { if (!imFeld(e)) e.preventDefault(); });
let uhr = 0, war = false;
const zurueck = () => {
  const m =  (document.querySelector('meta[name="viewport"]')); if (!m || !vergroessert() || imFeld({ target: document.activeElement })) return;
  const alt = m.content; m.content = alt + ', maximum-scale=1'; setTimeout(() => { m.content = alt; }, 350);
};
if (window.visualViewport) visualViewport.addEventListener('resize', () => {
  clearTimeout(uhr); if (vergroessert()) { war = true; uhr = setTimeout(zurueck, 400); return; }
  if (war) { war = false; window.dispatchEvent(new Event('resize')); }
});
