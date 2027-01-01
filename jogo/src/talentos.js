// Talentos: a moeda especial. Ganha servindo e aprendendo a Palavra; compra só roupa e enfeite, nunca resultado de culto.
import { PALAVRA } from './palavra.js';
import { ROUPAS } from './dados.js';
export const NOVA = 2, CERTA = 3, CULTO = 2, AJUDA = 1, TOTAL = new Set(Object.values(PALAVRA).map(p => p[0])).size;
export const dar = (s, n) => { s.talentos = (s.talentos || 0) + n; return n; };
export const refs = s => s.aprendidas || [];
// palavras = títulos lidos no culto; certas = quantas combinaram com o momento (valem mais que as duas passagens lidas em um erro). A mesma passagem só conta como nova uma vez
export function doCulto(s, { palavras = [], certas = 0 }, qualidade, dirigiu) {
  const novas = [...new Set(palavras.map(t => PALAVRA[t][0]))].filter(r => !refs(s).includes(r)); s.aprendidas = [...refs(s), ...novas];
  return dar(s, novas.length * NOVA + certas * CERTA + (qualidade >= .75 && !dirigiu ? CULTO : 0));
}
export function comprar(s, id) { const r = ROUPAS[id]; if (!r?.talentos || s.roupas.includes(id)) return 'Já está no armário.'; if ((s.talentos || 0) < r.talentos) return `Faltam ${r.talentos - (s.talentos || 0)} talentos.`; s.talentos -= r.talentos; s.roupas.push(id); return ''; }
export const aprendidas = s => Object.values(PALAVRA).filter((p, i, l) => refs(s).includes(p[0]) && l.findIndex(q => q[0] === p[0]) === i);
