// Quem divide o trabalho com o pastor: o gerente administrativo e o pastor auxiliar. Abrem conforme a igreja avança na jornada. Sem tela, testado em Node.
import { FIM_DO_SALAO } from './dados.js';
import { pessoaLocal } from './nomes.js';
export const ABRE = { faxina: 25, gerente: 50, auxiliar: 70 }; // % das missões da primeira igreja, antes das ampliações
export const avanco = s => Math.min(100, Math.floor(100 * s.missao / FIM_DO_SALAO));
export const abriu = (s, q) => avanco(s) >= ABRE[q];
export const GERENTE = { nome: 'Helena', semente: 121, mulher: true, cor: '#3b6f8c', preparo: 1500 };
export const FAXINA = { nome: 'Nair', semente: 122, mulher: true, cor: '#4f9a8b', preparo: 500 };
export const SUSTENTO = { gerente: 60, auxiliar: 80 }; // por dia, junto das contas
export const ENCONTROS = 3;
// três pessoas da igreja com chamado para pastorear; notas de 1 a 10. Só uma é escolhida
export const CHAMADOS = [
  { id: 'andre', nome: 'André', semente: 118, ensino: 8, carisma: 5, cuidado: 6, sobre: 'Estuda muito e explica com calma.' },
  { id: 'ester', nome: 'Ester', semente: 119, mulher: true, ensino: 6, carisma: 8, cuidado: 5, sobre: 'Anima a igreja e louva com alegria.' },
  { id: 'marcos', nome: 'Marcos', semente: 120, ensino: 5, carisma: 6, cuidado: 8, sobre: 'Visita as famílias e ouve com paciência.' },
];
export const DIVIDIR = { ref: 'Êxodo 18:18', texto: 'Certamente você se desgastará, tanto você quanto este povo que está com você; pois isso é pesado demais para você. Você não é capaz de realizá-lo sozinho.' };
export const ENSINAR = { ref: '2 Timóteo 2:2', texto: 'As coisas que você ouviu de mim na presença de muitas testemunhas, confie-as a homens fiéis que sejam capazes de ensinar também a outros.' };
export const chamados = s => CHAMADOS.map(c => pessoaLocal(s, c)), gerente = s => pessoaLocal(s, GERENTE), faxina = s => pessoaLocal(s, FAXINA);
export const quem = s => (s.auxiliar ? chamados(s).find(c => c.id === s.auxiliar.id) : null);
export const pronto = s => !!s.auxiliar && s.auxiliar.preparo >= ENCONTROS;
export const titulo = s => { const q = quem(s); return q ? `${q.mulher ? 'Pastora' : 'Pastor'} ${q.nome}` : ''; };
// a cada quatro cultos dirigidos, um ponto a mais em tudo
export const nota = (s, k) => Math.min(10, quem(s)[k] + Math.floor(s.auxiliar.cultos / 4));
export const sustento = s => (s.gerente ? SUSTENTO.gerente : 0) + (pronto(s) ? SUSTENTO.auxiliar : 0);
// dirige um dia e descansa no outro
export const descansa = (s, dia) => pronto(s) && s.auxiliar.dirigiu === dia - 1;
export const podeDirigir = (s, dia) => pronto(s) && !descansa(s, dia);
// quem cuida bem das famílias faz o bairro esperar mais dias pela próxima ajuda
export const folgaDoBairro = s => (pronto(s) ? Math.floor(nota(s, 'cuidado') / 3) : 0);
// jogo salvo: o que vier estragado é ignorado
export function confere(s) {
  if (!s.novas || typeof s.novas !== 'object') s.novas = {};
  s.faxina = !!s.faxina;
  if (s.gerente) s.gerente = { contas: s.gerente.contas !== false, compras: s.gerente.compras !== false }; else s.gerente = null;
  const a = s.auxiliar; s.auxiliar = a && CHAMADOS.some(c => c.id === a.id) ? { id: a.id, preparo: Math.max(0, Math.min(ENCONTROS, a.preparo | 0)), dia: a.dia ?? -9, cultos: Math.max(0, a.cultos | 0), dirigiu: a.dirigiu ?? -9 } : null;
}
