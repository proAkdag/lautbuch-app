 let reihe = []; let gestellt = false;
export const imTakt = (fn) => {
  reihe.push(fn); if (gestellt) return; gestellt = true;
  setTimeout(() => requestAnimationFrame((t) => { gestellt = false; const L = reihe; reihe = []; for (const f of L) f(t); }), 17);
};
