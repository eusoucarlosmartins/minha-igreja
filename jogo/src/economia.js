// O dinheiro da igreja, sem tela: dízimos, ofertas, contas do mês e a conversão dos jogos salvos antigos.
// Cada rodada é um domingo (calendario.js). Dízimos e ofertas entram em todo domingo; as contas vencem uma vez por mês, no quarto.
// Pesquisa de preços de Florianópolis, janeiro de 2027. [E] = estimativa.
import { ESPACOS, LUZ } from './dados.js';
import * as C from './cantina.js';
import * as L from './lojinha.js';
import { DOMINGOS, primeiroDo } from './calendario.js';

export const ECONOMIA = 3; // versão da economia no jogo salvo: 2 trouxe os preços reais, 3 trouxe os domingos
export const DIZIMO = 220; // por mês, de quem entrega. Entre a contribuição média pesquisada (R$ 140) e 10% do rendimento da região (R$ 350) [E]
// Datafolha: 52% entregam todo mês e 83% em alguma frequência. A confiança leva de uma ponta à outra [E]
export const dizimistas = (s, regulares) => Math.round(regulares * (.5 + s.confianca * .003));
export const OBRA = 120; // oferta voluntária de quem participa da campanha [E]
// o que entra em um culto. Ofertas: cerca de R$ 5 a R$ 10 por pessoa [E]. Cada domingo recebe a sua parte dos dízimos do mês
// extra = culto no meio da semana: só oferta
export function entradas(s, { regulares, visitantes }, fator = 1, extra = false) {
  const n = extra ? 0 : dizimistas(s, regulares);
  return { dizimistas: n, dizimos: Math.round(n * DIZIMO / DOMINGOS), ofertas: Math.round((regulares + visitantes) * (5 + s.confianca * .05) * fator), obra: s.campanha === s.semana ? n * OBRA : 0 };
}
// som e luz do culto gastam energia; quem serve na Administração economiza
export function contasDoMes(s, louvor, gestao) {
  const aluguel = s.proprio ? 0 : ESPACOS[s.espaco].aluguel, luz = LUZ[s.espaco] + Math.round(louvor * 3), total = Math.round((aluguel + luz) * (1 - Math.min(.35, gestao * .045)));
  return { aluguel, luz, economia: aluguel + luz - total, total };
}
export const bazar = s => Math.min(1500, 300 + s.membros * 60); // bazar de bairro: R$ 1.500; menor quando há pouca gente [E]

// jogos salvos antes dos preços reais: nenhuma obra ou móvel fica mais longe do que estava. Roda uma vez só
const ANTES = { missao: 1750, camiseta: 45, bone: 30, livro: 25, biblia: 32, caneca: 18, cafe: 7, salgado: 10, suco: 9, coado: 3, forno: 4 }, VEZES = 10;
export function converter(s) { if (!(s.economia >= 2)) precosReais(s); if (s.economia < 3) domingos(s); return s; }
// até a 0.7.0 cada rodada era um mês. Quem está no mês M vai para o 1º domingo do mês M. Roda uma vez só
function domingos(s) {
  s.economia = 3; s.avisoDomingo = true; const dia = m => (m ? primeiroDo(m) : m), b = s.bairro, a = s.cantina?.aberto;
  s.semana = dia(s.semana); s.campanha = dia(s.campanha); for (const t in s.ultimaVez) s.ultimaVez[t] = dia(s.ultimaVez[t]);
  if (b) { b.semana = dia(b.semana); b.ajuda = PRACA_ANTES.reduce((v, [de, para], i, l) => { const [x, y] = l[i - 1] || [0, 0]; return b.ajuda >= x ? y + Math.floor((Math.min(b.ajuda, de) - x) / (de - x) * (para - y)) : v; }, 0) + Math.max(0, b.ajuda - 24); } // mesma melhoria e mesma distância da próxima
  if (a) a.semana = dia(a.semana);
  s.historico = (s.historico || []).map(h => ({ ...h, semana: h.semana * DOMINGOS })); // cada registro valia o mês inteiro: fica no último domingo dele
  s.seguidos = { tipo: '', n: 0 }; s.caixa = Math.max(0, s.caixa); // ninguém começa o calendário novo devendo
}
const PRACA_ANTES = [[6, 8], [14, 22], [24, 40]];
function precosReais(s) {
  s.economia = 2; s.avisoEconomia = true; const c = s.cantina;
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
