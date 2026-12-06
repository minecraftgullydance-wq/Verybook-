// Illustrazioni SVG originali segnaposto (nessun asset di terzi). Verranno sostituite dalle foto reali.
const G = {
  candela:'<rect x="38" y="38" width="44" height="58" rx="5" fill="#F7E7B0" stroke="#1E1416" stroke-width="3"/><path d="M60 14c8 10 8 16 0 22-8-6-8-12 0-22z" fill="#D9A62E" stroke="#1E1416" stroke-width="3"/><path d="M60 36v6" stroke="#1E1416" stroke-width="3"/>',
  tazza:'<path d="M30 44h52v28a20 20 0 0 1-20 20H50a20 20 0 0 1-20-20z" fill="#F3EAD7" stroke="#1E1416" stroke-width="3"/><path d="M82 52h8a10 10 0 0 1 0 22h-9" fill="none" stroke="#1E1416" stroke-width="3"/><path d="M46 36c-6-8 6-10 0-18M62 36c-6-8 6-10 0-18" fill="none" stroke="#1E1416" stroke-width="3"/>',
  vaso:'<path d="M42 30h36l8 22-6 40H40l-6-40z" fill="#F3EAD7" stroke="#1E1416" stroke-width="3"/><circle cx="52" cy="58" r="3" fill="#1E1416"/><circle cx="68" cy="58" r="3" fill="#1E1416"/><path d="M52 74q8 6 16 0" fill="none" stroke="#1E1416" stroke-width="3"/>',
  carta:'<rect x="24" y="30" width="72" height="52" rx="3" fill="#F3EAD7" stroke="#1E1416" stroke-width="3" transform="rotate(-6 60 56)"/><path d="M36 50h40M36 62h28" stroke="#1E1416" stroke-width="3" transform="rotate(-6 60 56)"/>',
  barattolo:'<rect x="36" y="30" width="48" height="12" rx="3" fill="#D9A62E" stroke="#1E1416" stroke-width="3"/><rect x="32" y="42" width="56" height="48" rx="8" fill="#F3EAD7" stroke="#1E1416" stroke-width="3"/><circle cx="60" cy="66" r="10" fill="none" stroke="#1E1416" stroke-width="3"/>',
  anello:'<circle cx="60" cy="68" r="26" fill="none" stroke="#1E1416" stroke-width="9"/><circle cx="60" cy="68" r="26" fill="none" stroke="#D9A62E" stroke-width="4"/><path d="M60 24l9 12H51z" fill="#D4A3A0" stroke="#1E1416" stroke-width="3"/>',
};
export function art(glifo, bg){
  return `<svg viewBox="0 0 120 110" role="img" aria-hidden="true" style="background:${bg}">${G[glifo]||G.carta}</svg>`;
}
