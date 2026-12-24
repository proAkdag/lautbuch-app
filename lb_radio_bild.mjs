const NS = 'http://www.w3.org/2000/svg';
const L = '#2c1810';
const KOERPER = 'M40 205V95C40 45 78 14 120 14S200 45 200 95V205Z';
export const SKALA = { von: 76, bis: 164 };
const rumpf = (fein) => `
 <path transform="translate(5 7)" fill="#2a2520" fill-opacity=".24" d="${KOERPER}"/>
 <path fill="#a8683a" stroke="${L}" stroke-width="5" d="${KOERPER}"/>
 <path fill="none" stroke="#7d4a26" stroke-width="2.2" opacity=".7" d="M56 196V98C56 58 86 30 120 30M184 196V98C184 58 154 30 120 30"/>
 ${fein ? '<path fill="none" stroke="#c48a52" stroke-width="1.4" opacity=".55" d="M48 150c4 14 2 30 6 46M192 140c-4 16-2 34-6 52M64 60c10-12 22-20 34-24"/>' : ''}
 <path class="r-stoff" fill="#ecdcb4" stroke="${L}" stroke-width="4" d="M70 118V98C70 66 93 46 120 46S170 66 170 98V118Z"/>
 <path fill="none" stroke="#7d4a26" stroke-width="5" d="M95 118V84C95 70 106 60 120 60S145 70 145 84V118M120 60V118M80 118V100M160 118V100"/>
 <rect class="r-skala" x="66" y="128" width="108" height="30" rx="15" fill="#f8eccc" stroke="${L}" stroke-width="4"/>
 <path stroke="${L}" stroke-width="2" d="M80 136v6M92 136v4M104 136v6M116 136v4M128 136v6M140 136v4M152 136v6M162 136v4"/>`;
const knopfBild = (x, cls, strich) => `<g class="${cls}"><circle cx="${x}" cy="182" r="13" fill="#6b3f1f" stroke="${L}" stroke-width="4"/><path class="r-zeiger" stroke="#f0d9a8" stroke-width="3" d="${strich}"/></g>`;
const nadel = (x) => `<g class="r-nadel" transform="translate(${x} 0)"><path stroke="${L}" stroke-width="3" d="M0 132v22"/><circle cx="0" cy="132" r="2.6" fill="#c8860a"/></g>`;

export function radioDing(groesse = 64) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('width', String(groesse)); s.setAttribute('height', String(groesse));
  s.setAttribute('class', 'ding-bild radio-ding'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg x="2" y="2" width="60" height="60" viewBox="20 6 200 210" stroke-linecap="round" stroke-linejoin="round">${rumpf(false)}${nadel(112)}
   ${knopfBild(84, 'r-k', 'M84 182v-9')}${knopfBild(156, 'r-k', 'M156 182l6-6')}<circle cx="120" cy="184" r="5" fill="#f6d36b" stroke="${L}" stroke-width="2.5"/></svg>`;
  return s;
}

export function radioGross() {
  const s =  (document.createElementNS(NS, 'svg'));
  s.setAttribute('viewBox', '30 6 180 210'); s.setAttribute('class', 'radio-bild'); s.setAttribute('aria-hidden', 'true');
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  s.innerHTML = `${rumpf(true)}<path class="r-glut" fill="#f6d36b" opacity="0" d="M74 118V98C74 69 95 50 120 50S166 69 166 98V118Z"/>
   <path fill="none" stroke="#7d4a26" stroke-width="5" class="r-gitter" d="M95 118V84C95 70 106 60 120 60S145 70 145 84V118M120 60V118M80 118V100M160 118V100"/>
   ${nadel(SKALA.von)}${knopfBild(84, 'r-an', 'M84 182v-9')}${knopfBild(156, 'r-sender', 'M156 182l6-6')}
   <circle class="r-lampe" cx="120" cy="184" r="5" fill="#8a7b62" stroke="${L}" stroke-width="2.5"/>`;
  const n = s.querySelector('.r-nadel'), z = s.querySelector('.r-sender .r-zeiger');
  s.setzeNadel = (u) => {
    const x = SKALA.von + (SKALA.bis - SKALA.von) * Math.max(0, Math.min(1, u));
    n.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
    z.setAttribute('transform', `rotate(${(u * 300).toFixed(0)} 156 182)`);
  };
  s.nadel = () => { const m = /translate\(([\d.]+)/.exec(n.getAttribute('transform') || ''); return m ? (+m[1] - SKALA.von) / (SKALA.bis - SKALA.von) : 0; };
  return s;
}
export const STELLEN = { an: [84, 182], sender: [156, 182], stoff: [120, 84] };
export const BILD = { x: 30, y: 6, w: 180, h: 210 };
