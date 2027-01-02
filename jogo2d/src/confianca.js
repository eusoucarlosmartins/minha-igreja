// Confiança da comunidade na igreja, de 0 a 100. Cai quando quem cuida da igreja não prepara o culto nem ajuda o bairro, e volta aos poucos com cuidado.
// Sem preparar nada, cada dia tira um quarto: a lotação vai a 75%, 50%, 25% e 0%. Sem tela, testado em Node.
import { folgaDoBairro } from './lideres.js';
export const DESCUIDO = 25, CARENCIA = 2, BAIRRO = { desde: 8, dias: 6, perde: 5 }, CESTA_VALE = 6, OUVIR_VALE = 4, ESCURO = 10;
// quanto da igreja vem por conta própria; o resto vem do preparo e dos convites
export const publico = (s, n) => Math.round(n * Math.max(0, Math.min(75, s.confianca - 25)) / 100);
export const preparo = (feitas, total) => { const f = total ? feitas / total : 1; return f >= 1 ? 12 : f >= .6 ? 8 : f >= .4 ? 0 : f > 0 ? -10 : -DESCUIDO; };
// bairro esquecido: além da perda do dia, a confiança tem um teto que desce a cada dia, mesmo com o culto bem preparado
export const teto = d => Math.max(25, 100 - BAIRRO.perde * (d - BAIRRO.dias));
// com pouca confiança, menos gente aceita o convite e menos gente decide ficar
export const recusa = s => .12 + (100 - s.confianca) * .0038, fica = s => .2 + s.confianca * .008;
import { perde } from './limpeza.js';
export const semAjuda = (s, dia) => dia - Math.max(s.social, BAIRRO.desde);
// fim do dia: muda a confiança e diz o porquê. Com menos da metade e caindo, parte dos membros se afasta
export function doDia(s, h, { dia, corte, escuro }) {
  const antes = s.confianca, por = []; const poe = (v, x) => { if (v) { const a = s.confianca; s.confianca = Math.max(0, Math.min(100, a + v)); por.push([x, s.confianca - a]); } };
  if (!escuro && dia > CARENCIA && h.tarefas) poe(preparo(h.feitas, h.tarefas), h.feitas >= h.tarefas ? 'Culto bem preparado' : h.feitas ? `Preparo: ${h.feitas} de ${h.tarefas} tarefas` : 'O culto não foi preparado');
  if (!escuro && h.feitas && perde(h.sujo)) poe(-perde(h.sujo), 'A igreja estava suja');
  if (h.cestas) poe(CESTA_VALE, 'Ajuda ao bairro'); else if (!escuro && dia >= BAIRRO.desde && semAjuda(s, dia) > BAIRRO.dias + folgaDoBairro(s)) poe(-Math.max(BAIRRO.perde, s.confianca - teto(semAjuda(s, dia) - folgaDoBairro(s))), `${semAjuda(s, dia)} dias sem ajudar o bairro`);
  if (h.ouviu) poe(OUVIR_VALE, 'Alguém foi ouvido'); if (corte) poe(-ESCURO, 'A luz foi cortada');
  let sairam = 0; if (s.confianca < antes && s.confianca < 50 && s.membros) { sairam = Math.min(s.membros, Math.ceil(s.membros * (s.confianca < 25 ? .12 : .06))); s.membros -= sairam; }
  return { confianca: s.confianca, mudou: s.confianca - antes, por, sairam };
}
