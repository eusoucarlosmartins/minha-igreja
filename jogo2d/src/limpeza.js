// Limpeza da igreja: cada culto deixa um pouco de sujeira no chão. Suja, a igreja perde confiança e menos gente decide ficar. Sem tela, testado em Node.
import * as P from './mapa.js';
export const SUJO = { desde: 3, maximo: 14, incomoda: 3, tipos: 4 }; // a partir do terceiro culto; menos de três marcas ninguém nota
export const perde = n => (n >= 9 ? 8 : n >= 5 ? 5 : n >= SUJO.incomoda ? 2 : 0);
export const afasta = n => 1 - Math.max(0, n - SUJO.incomoda + 1) * .05; // quanto sobra da chance de o visitante ficar
const livre = (M, x, y) => !P.bate(M.solidos, x, y, 17) && P.caminho(M.grade, 0, 200, x, y);
export function sujar(M, pessoas) {
  const s = M.s; if (s.cultos < SUJO.desde) return; const n = Math.min(SUJO.maximo - s.sujo.length, Math.max(1, Math.round(pessoas * .14)));
  for (let i = 0, k = 0; i < n && k < 200; k++) {
    const sala = M.tem.has('cantina') && M.r() < .25 ? P.SALAS.cantina : null, x = Math.round(sala ? sala.x0 + 30 + M.r() * (sala.x1 - sala.x0 - 60) : -200 + M.r() * 400), y = Math.round(sala ? 110 + M.r() * 120 : P.PALCO.y1 + 50 + M.r() * (230 - P.PALCO.y1 - 50));
    if (s.sujo.some(q => Math.hypot(q[0] - x, q[1] - y) < 34) || !livre(M, x, y)) continue; s.sujo.push([x, y, Math.floor(M.r() * SUJO.tipos)]); i++;
  }
}
// uma obra ou um móvel novo cobre o que estava no chão
export const arrumarPiso = M => { M.s.sujo = M.s.sujo.filter(q => livre(M, q[0], q[1])); };
export const maisPerto = (M, e) => { let b = null, d = 1e9; for (const q of M.s.sujo) { const k = Math.hypot(q[0] - e.x, q[1] - e.y); if (k < d) { d = k; b = q; } } return b; };
export const limpar = (M, q) => { const i = M.s.sujo.indexOf(q); if (i < 0) return false; M.s.sujo.splice(i, 1); M.s.hoje.limpou++; return true; };
export const confere = s => { s.sujo = (Array.isArray(s.sujo) ? s.sujo : []).filter(q => Array.isArray(q) && q.length === 3 && q.every(Number.isFinite)).slice(0, SUJO.maximo); };
