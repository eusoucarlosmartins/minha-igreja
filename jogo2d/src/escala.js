// Escala de quem serve: cada função tem mais de uma pessoa, que se reveza a cada dia. Quem está de folga vai ao culto como todo mundo. Sem tela, testado em Node.
import { pessoaLocal, bairrosComNomes } from './nomes.js';
import { AJUDANTES, BANDA, CORES_ROUPA, pessoaDe } from './dados.js';
const e = (nome, semente, mulher) => ({ nome, semente, mulher: !!mulher });
// a primeira pessoa de cada lista é quem começa a servir; as outras chegam conforme a igreja cresce
export const EQUIPE = {
  recepcao: [e('Cida', 11, 1), e('Jonas', 101), e('Marta', 102, 1)], aCantina: [e('Tião', 29), e('Rute', 103, 1), e('Beto', 104)], louvor: [e('Keila', 35, 1), e('Mateus', 105), e('Sara', 106, 1)],
  aLoja: [e('Samuel', 53), e('Débora', 107, 1), e('Nando', 108)], aMidia: [e('Renan', 77), e('Priscila', 109, 1), e('Igor', 110)],
  teclado: [e('Davi', 61), e('Elisa', 111, 1)], violao: [e('Lia', 44, 1), e('Hugo', 112)], bateria: [e('Caio', 83), e('Noemi', 113, 1)],
  coral1: [e('Alice', 21, 1), e('Vera', 114, 1)], coral2: [e('Otávio', 32), e('Simão', 115)], coral3: [e('Míriam', 47, 1), e('Raquel', 116, 1)], coral4: [e('Edson', 58), e('Tales', 117)],
};
export const FUNCAO = { recepcao: 'a recepção', aCantina: 'a cantina', louvor: 'o louvor', aLoja: 'a lojinha', aMidia: 'a mídia' };
export const NA = { recepcao: 'na recepção', aCantina: 'na cantina', louvor: 'no louvor', aLoja: 'na lojinha', aMidia: 'na mídia', teclado: 'no teclado', violao: 'no violão', bateria: 'na bateria', coral1: 'no coral', coral2: 'no coral', coral3: 'no coral', coral4: 'no coral' };
export const FALTA = { desde: 5, chance: .2 };
const GENTE = new Map(['inicio', ...bairrosComNomes].flatMap(b => Object.values(EQUIPE).flat().map(p => pessoaLocal({ rede: { atual: b } }, p))).map(p => [p.semente, p])), LONGOS = ['longo', 'coque', 'rabo', 'trancas', 'chanel'];
export const daEquipe = semente => GENTE.get(semente);
// o rosto é sempre o mesmo; servindo, a pessoa veste a cor da função, e de folga vai com a roupa dela
export function rosto(p, cor = CORES_ROUPA[p.semente % CORES_ROUPA.length]) { const ap = { ...pessoaDe(p.semente, { cor }), mulher: p.mulher, barba: false }; if (p.nome === 'Keila') ap.cabelo = 'black'; else if (p.nome === 'Cida') ap.cabelo = 'chanel'; else if (p.mulher ? !LONGOS.includes(ap.cabelo) : LONGOS.includes(ap.cabelo)) ap.cabelo = p.mulher ? LONGOS[p.semente % 5] : 'curto'; return ap; }
const tem = (s, k) => s.compras.includes(BANDA.find(b => b.posto === k)?.de || k);
export const turma = (s, k) => EQUIPE[k].slice(0, s.membros >= 20 ? 3 : s.membros >= 8 ? 2 : 1).map(p => GENTE.get(pessoaLocal(s, p).semente));
export const deHoje = (s, k) => { const t = turma(s, k); return t[(s.vez[k] || 0) % t.length]; };
// um novo dia: passa a vez e, às vezes, alguém não pode vir. Nunca falta mais de uma pessoa, e só onde há quem cubra
export function virar(s, dia, r) {
  for (const k of Object.keys(EQUIPE)) if (tem(s, k)) s.vez[k] = ((s.vez[k] || 0) + 1) % turma(s, k).length;
  const l = Object.keys(AJUDANTES).filter(k => tem(s, k) && turma(s, k).length > 1); return dia >= FALTA.desde && l.length && r() < FALTA.chance ? l[Math.floor(r() * l.length)] : '';
}
export const cobrir = (s, k) => { s.vez[k] = ((s.vez[k] || 0) + 1) % turma(s, k).length; return deHoje(s, k); };
// quem está de folga e vem ao culto. Quem faltou não vem
export const deFolga = (s, falta, r) => Object.keys(EQUIPE).filter(k => tem(s, k)).flatMap(k => turma(s, k).filter(p => p !== deHoje(s, k) && !(k === falta && p === deHoje(s, k)))).filter(() => r() < .85);
