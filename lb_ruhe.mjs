const imFeld = (e) => !!(e.target && e.target.closest && e.target.closest('input, textarea'));
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
for (const ev of ['contextmenu', 'selectstart']) document.addEventListener(ev, (e) => { if (!imFeld(e)) e.preventDefault(); });
document.addEventListener('dragstart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => { if (!imFeld(e)) e.preventDefault(); });
