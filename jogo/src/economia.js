// O dinheiro da igreja, sem tela: dízimos, ofertas, contas do mês e a conversão dos jogos salvos antigos.
// Cada rodada é um mês e mostra um dos cultos dele. No jogo salvo, a rodada continua no campo "semana".
// Pesquisa de preços de Florianópolis, janeiro de 2027. [E] = estimativa.
import { ESPACOS, LUZ } from './dados.js';
import * as C from './cantina.js';
import * as L from './lojinha.js';

export const ECONOMIA = 2; // versão da economia no jogo salvo
export const DIZIMO = 220; // por mês, de quem entrega. Entre a contribuição média pesquisada (R$ 140) e 10% do rendimento da região (R$ 350) [E]
// Datafolha: 52% entregam todo mês e 83% em alguma frequência. A confiança leva de uma ponta à outra [E]
export const dizimistas = (s, regulares) => Math.round(regulares * (.5 + s.confianca * .003));
export const OBRA = 120; // oferta voluntária de quem participa da campanha [E]
// ofertas: cerca de R$ 5 a R$ 10 por pessoa em cada um dos 4 cultos do mês [E]
export function entradas(s, { regulares, visitantes }, fator = 1) {
  const n = dizimistas(s, regulares);
  return { dizimistas: n, dizimos: n * DIZIMO, ofertas: Math.round((regulares + visitantes) * (20 + s.confianca * .2) * fator), obra: s.campanha === s.semana ? n * OBRA : 0 };
}
// som e luz do culto gastam energia; quem serve na Administração economiza
export function contasDoMes(s, louvor, gestao) {
  const aluguel = s.proprio ? 0 : ESPACOS[s.espaco].aluguel, luz = LUZ[s.espaco] + Math.round(louvor * 3), total = Math.round((aluguel + luz) * (1 - Math.min(.35, gestao * .045)));
  return { aluguel, luz, economia: aluguel + luz - total, total };
}
export const bazar = s => Math.min(1500, 300 + s.membros * 60); // bazar de bairro: R$ 1.500; menor quando há pouca gente [E]

// jogos salvos antes dos preços reais: nenhuma obra ou móvel fica mais longe do que estava. Roda uma vez só
const ANTES = { missao: 1750, camiseta: 45, bone: 30, livro: 25, biblia: 32, caneca: 18, cafe: 7, salgado: 10, suco: 9, coado: 3, forno: 4 }, VEZES = 10;
export function converter(s) {
  if (s.economia >= ECONOMIA) return s; s.economia = ECONOMIA; s.avisoEconomia = true; const c = s.cantina;
  if (c) { // o dinheiro que estava no bolso e nas mesas vai para o cofre
    const solto = (c.bolso || 0) + (c.pend || 0) + (c.lugares || []).reduce((n, l) => n + l.v, 0); s.caixa += solto; c.bolso = c.pend = 0; c.lugares?.forEach(l => { l.v = 0; });
    c.total = Math.round((c.total + solto) / ANTES.missao * C.MISSAO); if (!c.chave) c.total = Math.min(c.total, C.MISSAO - 1); // a chave sai no próximo depósito, com a festa
    for (const [t, d] of Object.entries(c.precos || {})) { const m = (t === 'cafe' && c.melhorias.coado && ANTES.coado) || (t === 'salgado' && c.melhorias.forno && ANTES.forno) || 0, v = ANTES[t] + m, base = C.precoBase(c, t), [a, b] = L.faixa(base); c.precos[t] = Math.max(a, Math.min(b, Math.round((v + d) / v * base))) - base; }
    if (c.aberto) c.aberto.rendeu = Math.round(c.aberto.rendeu * .8);
  }
  if (s.lojinha) { s.lojinha.total = Math.round(s.lojinha.total * 1.4);
    for (const [id, v] of Object.entries(s.lojinha.precos || {})) { const p = L.PRODUTOS[id]; if (!p) { delete s.lojinha.precos[id]; continue; } const [a, b] = L.faixa(p.venda); s.lojinha.precos[id] = Math.max(a, Math.min(b, Math.round(v / (ANTES[id] || ANTES.camiseta) * p.venda))); } }
  s.caixa = Math.max(s.caixa * VEZES, !c && s.caixa >= 150 ? C.ABRIR : 0, contasDoMes(s, 100, 0).total); // ninguém começa a nova fase devendo
  s.historico = (s.historico || []).map(h => ({ ...h, caixa: h.caixa * VEZES })); return s;
}
