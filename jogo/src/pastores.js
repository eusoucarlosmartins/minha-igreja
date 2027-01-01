// Pastores auxiliares: regras sem tela. Alguém da equipe se prepara, é consagrado e pode dirigir cultos.
import { primeiroDo } from './calendario.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const ETAPAS = 3, PEDE = { ensino: 6, carisma: 5 }, CANSA = 30, GASTA = 20, DESCANSO = 35, MES = 3; // dirige um mês inteiro de domingos antes de precisar de folga
export const titulo = p => (p.mulher ? 'Pastora' : 'Pastor');
export const auxiliares = s => s.pessoas.filter(p => p.pastor);
export const vagas = s => (s.espaco === 'sala' ? 1 : 3);
export const CHEIO = 85; // com cansaço daqui para cima, primeiro descansar
export const pronto = s => s.pessoas.find(p => !p.pastor && p.batizado !== false && (p.preparo || 0) >= ETAPAS) || null;
export const cedo = s => s.semana < primeiroDo(MES);
// devolve o motivo quando a pessoa ainda não pode se preparar
export function podePreparar(s, p) {
  if (!p?.serve) return 'Convide a pessoa para servir primeiro.';
  if (p.pastor) return 'Já foi consagrada.';
  if (p.batizado === false) return `Antes, ${p.nome} precisa ser ${p.mulher ? 'batizada' : 'batizado'}.`;
  if (p.q.ensino < PEDE.ensino || p.q.carisma < PEDE.carisma) return `Pede Ensino ${PEDE.ensino} e Carisma ${PEDE.carisma}.`;
  if ((p.preparo || 0) >= ETAPAS) return 'Tudo pronto. Faça o culto de consagração.';
  if (auxiliares(s).length + s.pessoas.filter(q => q !== p && !q.pastor && q.preparo).length >= vagas(s)) return s.espaco === 'sala' ? 'A salinha comporta um pastor auxiliar.' : 'O salão comporta três pastores auxiliares.';
  if (cedo(s)) return `Disponível a partir do mês ${MES}.`;
  if (p.encontro === s.semana) return 'Um encontro por semana. Continue na próxima.';
  return s.acoes < 1 ? 'Sem tempo nesta semana. Faça o culto.' : s.cansaco >= CHEIO ? 'Cansaço alto demais. Descanse primeiro.' : '';
}
// cada encontro usa uma tarefa da semana e ensina um pouco
export function preparar(s, id) { const p = s.pessoas.find(x => x.id === id), e = podePreparar(s, p); if (e) return e; s.acoes--; p.encontro = s.semana; p.preparo = (p.preparo || 0) + 1; p.q.ensino = Math.min(10, p.q.ensino + (p.preparo === ETAPAS ? 1 : 0)); return ''; }
// desistir do preparo libera a vaga
export function parar(s, id) { const p = s.pessoas.find(x => x.id === id); if (p && !p.pastor) p.preparo = 0; }
// exausto só não dirige enquanto ainda há tarefa para descansar: a semana nunca fica sem saída
export const semForcas = s => s.cansaco >= 95 && s.acoes > 0;
export function consagrar(s, id) { const p = s.pessoas.find(x => x.id === id); if (!p || (p.preparo || 0) < ETAPAS) return 'Ainda não está na hora.'; p.pastor = true; p.area = null; p.xp = 0; p.energia = Math.max(60, p.energia); return ''; }
// casamento e consagração continuam com você
export function podeDirigir(s, p, tipo) { return tipo === 'casamento' || tipo === 'consagracao' ? 'Este culto é com você.' : p.energia < CANSA ? `${p.nome} precisa descansar.` : ''; }
// notas de 0 a 1, com um pouco de sorte; cada culto dirigido ensina
export function notas(s, p, pesos, r = Math.random) {
  const x = Math.min(.18, (p.xp || 0) * .015), v = (a, b) => lim(.22 + p.q[a] * .035 + p.q[b] * .025 + x + (r() - .5) * .16, .1, .95);
  const n = { acolhida: v('carisma', 'cuidado'), louvor: v('carisma', 'canto'), mensagem: v('ensino', 'carisma'), especial: v('cuidado', 'ensino') }; return { acolhida: n.acolhida, louvor: n.louvor, ...(pesos.mensagem ? { mensagem: n.mensagem } : {}), ...(pesos.especial ? { especial: n.especial } : {}) };
}
export function depois(p) { p.xp = (p.xp || 0) + 1; p.energia = Math.max(0, p.energia - GASTA); }
export const CONSELHOS = [
  { t: 'Sirva antes de ser servido. Cuide de cada pessoa pelo nome.', v: 1, r: 'A igreja inteira se emocionou.' },
  { t: 'Não tenha medo de pedir ajuda. Ninguém pastoreia sozinho.', v: .9, r: 'Um conselho para a vida toda.' },
  { t: 'Agora é com você. Não me decepcione.', v: .35, r: 'O clima ficou um pouco pesado.' },
];
