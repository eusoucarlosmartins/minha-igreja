// Regras do bairro: convites, cestas, visitas e mutirão. Sem tela, para poder testar.
import { dar, AJUDA } from './talentos.js';
// Cada atividade gasta uma tarefa da semana quando começa; o resultado entra aos poucos, a cada pessoa ajudada.
import { normaliza } from './regras.js';
import { VISITAS } from './dados.js';

export const CASAS = ['a', 'b', 'c', 'd', 'e'], CONVERSAS = 4, LIXO = 8, CESTAS = 3, CUSTO_CESTAS = 270;
// a praça muda de verdade conforme o bairro é cuidado
export const PRACA = [{ em: 8, nome: 'Grama e canteiros de flores' }, { em: 22, nome: 'Bancos e balanço' }, { em: 40, nome: 'Luzes e mural colorido' }];
export const nivel = b => PRACA.filter(p => b.ajuda >= p.em).length;

// começa a semana: quem pede cesta, quem gostaria de uma visita, o que há para limpar
export function semanaDe(s, r = Math.random) {
  const b = s.bairro; if (b?.semana === s.semana) return b;
  const leva = b?.cestas || 0; // cesta que sobrou continua com quem ia entregar
  const m = leva ? [...b.pedem, ...CASAS.filter(c => !b.pedem.includes(c))] : CASAS.map(c => [r(), c]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  return s.bairro = { semana: s.semana, ajuda: b?.ajuda || 0, conversas: 0, cestas: leva, pegou: false, aberta: b?.aberta ?? null, pedem: m.slice(0, CESTAS), visitas: m.slice(CESTAS), lixo: Array.from({ length: LIXO }, (_, i) => i), fala: Math.floor(r() * VISITAS.length) };
}
function gastar(s, cansaco, custo = 0) {
  if (s.acoes < 1) return 'Sem tempo nesta semana. Faça o culto.';
  if (s.cansaco >= 85) return 'Cansaço alto demais. Descanse primeiro.';
  if (s.caixa < custo) return 'Falta dinheiro em caixa.';
  s.acoes--; s.caixa -= custo; s.cansaco += cansaco; normaliza(s); return '';
}
// soma a ajuda e avisa quando a praça ganha uma melhoria
function ajudou(s, n) { const b = s.bairro, antes = nivel(b); b.ajuda += n; const novo = nivel(b) > antes ? PRACA[nivel(b) - 1] : null; if (novo) { s.confianca += 5; s.comunhao += 5; } normaliza(s); return { novo }; }

export function conversar(s) {
  const b = semanaDe(s); if (b.conversas >= CONVERSAS) return { erro: 'Você já convidou bastante gente nesta semana.' };
  if (!b.conversas) { const erro = gastar(s, 4); if (erro) return { erro }; }
  b.conversas++; s.convidados = (s.convidados || 0) + 1; s.convites += 1 / CONVERSAS; return b.conversas === CONVERSAS ? { fim: true, ...ajudou(s, 2) } : {};
}
// sobrou cesta da outra semana? monta e paga só o que falta
export const faltam = b => (b.pegou ? 0 : b.pedem.length - b.cestas), custoCestas = b => Math.round(CUSTO_CESTAS * faltam(b) / CESTAS);
export function pegarCestas(s) {
  const b = semanaDe(s); if (faltam(b) < 1) return { erro: 'As cestas desta semana já foram montadas.' };
  const erro = gastar(s, 3, custoCestas(b)); if (erro) return { erro }; b.pegou = true; b.cestas = b.pedem.length; return {};
}
export const querCesta = (b, casa) => b.cestas > 0 && b.pedem.includes(casa);
export function entregar(s, casa) {
  const b = semanaDe(s); if (!querCesta(b, casa)) return { erro: 'Esta família não precisa agora.' };
  b.pedem = b.pedem.filter(c => c !== casa); b.cestas--; if (!b.cestas) dar(s, AJUDA); s.confianca += 4; s.comunhao += b.cestas ? 1 : 0; return { fim: !b.cestas, ...ajudou(s, 1) };
}
export function catar(s, i) {
  const b = semanaDe(s); if (!b.lixo.includes(i)) return { erro: 'Já está limpo.' };
  if (b.lixo.length === LIXO) { const erro = gastar(s, 4); if (erro) return { erro }; }
  b.lixo = b.lixo.filter(x => x !== i); s.confianca += b.lixo.length % 2 ? 0 : 1; if (b.lixo.length) { normaliza(s); return {}; }
  s.comunhao += 4; s.confianca += 2; return { fim: true, ...ajudou(s, 3) };
}
export const querVisita = (b, casa) => b.visitas.includes(casa);
export function visitar(s, casa) {
  const b = semanaDe(s); if (!querVisita(b, casa)) return { erro: 'Não há ninguém em casa agora.' };
  const erro = gastar(s, 3); if (erro) return { erro }; b.visitas = b.visitas.filter(c => c !== casa); b.fala = (b.fala + 1) % VISITAS.length; b.aberta = b.fala; return { conversa: VISITAS[b.fala] };
}
// a conversa fica guardada até a resposta: fechar o jogo no meio não perde a visita
export const conversaAberta = s => (s.bairro?.aberta != null ? VISITAS[s.bairro.aberta] : null);
export function responder(s, boa) { if (s.bairro.aberta == null) return { erro: 'Esta conversa já terminou.' }; s.bairro.aberta = null; s.comunhao += boa ? 10 : 5; if (boa) dar(s, AJUDA); return ajudou(s, 2); }
