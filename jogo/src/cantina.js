// Regras da cantina, sem tela: estoque, caixas, bolso, cofre, melhorias e a missão da chave do salão.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const PRODUTOS = {
  cafe:    { nome: 'Café',    preco: 7,  caixa: 24, x: -2.6, cor: '#7a4a2b' },
  salgado: { nome: 'Salgado', preco: 10, caixa: 42, x: 0,    cor: '#d99a3e' },
  suco:    { nome: 'Suco',    preco: 9,  caixa: 36, x: 2.6,  cor: '#f08a24' },
};
export const POR_CAIXA = 12, CABE = 24, ESPERA = 4; // unidades por caixa, no balcão e caixas na entrada
export const ABRIR = 150, MISSAO = 1750, DURA = 100; // preço da cantina, meta em reais e segundos de um expediente
export const MELHORIAS = {
  mesa:  { nome: 'Mais uma mesa',      preco: 180, max: 1, efeito: 'Dois lugares a mais' },
  placa: { nome: 'Placa na calçada',   preco: 160, max: 1, efeito: 'Mais gente entra na cantina' },
  bolso: { nome: 'Pochete',            preco: 120, max: 1, efeito: 'Leva até R$ 160 de uma vez' },
  coado: { nome: 'Café coado na hora', preco: 200, max: 1, efeito: 'O café passa de R$ 7 para R$ 10' },
  forno: { nome: 'Forno novo',         preco: 260, max: 1, efeito: 'O salgado passa de R$ 10 para R$ 14' },
  carro: { nome: 'Carrinho de mão',    preco: 220, max: 1, efeito: 'Leva duas caixas de uma vez' },
};
export const novaCantina = () => ({ estoque: { cafe: 8, salgado: 8, suco: 8 }, caixas: [], mao: [], bolso: 0, total: 0, chave: false, melhorias: {}, turnos: 0, pend: 0, ajuda: [], aberto: null, dia: '', lugares: Array.from({ length: 8 }, () => ({ v: 0, suja: '' })) });

const tem = (c, id) => c.melhorias[id] || 0;
export const mesas = c => 3 + tem(c, 'mesa');
export const limiteBolso = c => (tem(c, 'bolso') ? 160 : 80);
export const limiteMao = c => (tem(c, 'carro') ? 2 : 1);
export const precoBase = (c, t) => PRODUTOS[t].preco + (t === 'cafe' && tem(c, 'coado') ? 3 : t === 'salgado' && tem(c, 'forno') ? 4 : 0);
// preço à escolha de quem joga; barato atrai mais gente, caro afasta
export const precoDe = (c, t) => c.precos?.[t] ? Math.max(1, precoBase(c, t) + c.precos[t]) : precoBase(c, t);
export const procura = (c, t) => Math.min(1.3, (precoBase(c, t) / precoDe(c, t)) ** 2);
export function mudarPreco(c, t, passo) { const b = precoBase(c, t), v = lim(precoDe(c, t) + passo, Math.ceil(b * .6), b * 2); (c.precos ||= {})[t] = v - b; return v; }
const geral = c => Object.keys(PRODUTOS).reduce((n, t) => n + procura(c, t), 0) / 3;

export const PEDE = 11; // o mesmo número da etapa em dados.js
export function podeAbrir(s) { return s.cantina ? 'A cantina já é de vocês.' : !s.cultos ? 'Faça o primeiro culto antes.' : s.membros < PEDE ? `A cantina pede ${PEDE} membros.` : s.caixa < ABRIR ? 'Falta dinheiro em caixa.' : ''; }
export function abrir(s) { const e = podeAbrir(s); if (e) return e; s.caixa -= ABRIR; s.cantina = novaCantina(); return ''; }

// caixas: pedir, pegar, devolver e repor
export function pedir(s, t) { const c = s.cantina; if (c.caixas.length >= ESPERA) return 'A entrada está cheia de caixas. Guarde uma antes.'; if (s.caixa < PRODUTOS[t].caixa) return 'Falta dinheiro em caixa.'; s.caixa -= PRODUTOS[t].caixa; c.caixas.push(t); return ''; }
export function pegar(c, k) { if (c.mao.length >= limiteMao(c)) return 'Suas mãos já estão cheias.'; const [t] = c.caixas.splice(k, 1); if (!t) return 'Não há caixa aqui.'; c.mao.push(t); return ''; }
export function devolver(c) { if (c.caixas.length >= ESPERA) return 'A entrada está cheia de caixas.'; c.caixas.push(c.mao.pop()); return ''; }
export function repor(c, t, origem = c.mao) { const k = origem.indexOf(t); if (k < 0) return 'Traga uma caixa deste produto.'; if (c.estoque[t] + POR_CAIXA > CABE) return 'Ainda não cabe uma caixa inteira.'; origem.splice(k, 1); c.estoque[t] += POR_CAIXA; return ''; }

// quem entra, o que pede e quanto deixa na mesa
export const clientes = s => Math.round((20 + s.confianca * .06 + (tem(s.cantina, 'placa') ? 6 : 0)) * geral(s.cantina));
export const pedido = (r = Math.random, c = {}) => { const k = Object.keys(PRODUTOS), q = k.map(t => (c.precos ? procura(c, t) : 1)); let x = r() * q.reduce((a, b) => a + b); const t = k.find((_, i) => (x -= q[i]) < 0) || k[2]; return { t, n: r() < .35 ? 2 : 1 }; };
export function servir(c, p) { const n = Math.min(p.n, c.estoque[p.t]); if (!n) return 0; c.estoque[p.t] -= n; return n * precoDe(c, p.t); }
export const livre = (c, ocupados = []) => c.lugares.findIndex((l, i) => i < mesas(c) * 2 && !l.suja && !ocupados.includes(i));
export function deixar(c, i, v, t) { c.lugares[i].v += v; c.lugares[i].suja = t; }
// o que estava a caminho quando o jogo foi fechado: o pagamento volta ao bolso e a caixa volta à entrada
export function recuperar(c) { c.bolso += c.pend || 0; c.pend = 0; for (const t of c.ajuda || []) { if (c.caixas.length < ESPERA) c.caixas.push(t); else c.estoque[t] = Math.min(CABE, c.estoque[t] + POR_CAIXA); } c.ajuda = []; }
// limpa a mesa e põe no bolso o que couber
export function recolher(c, m) { let pegou = 0; for (const l of c.lugares.slice(m * 2, m * 2 + 2)) { const v = Math.max(0, Math.min(l.v, limiteBolso(c) - c.bolso)); c.bolso += v; l.v -= v; pegou += v; l.suja = ''; } return { pegou, resta: c.lugares[m * 2].v + c.lugares[m * 2 + 1].v }; }
export function limparMesa(c, m) { c.lugares.slice(m * 2, m * 2 + 2).forEach(l => { l.suja = ''; }); } // a equipe limpa, o dinheiro fica para você
export const temNaMesa = (c, m) => c.lugares.slice(m * 2, m * 2 + 2).some(l => l.v || l.suja);
export function depositar(s) { const c = s.cantina, v = c.bolso, antes = c.chave; s.caixa += v; c.total += v; c.bolso = 0; c.chave ||= c.total >= MISSAO; if (c.chave && !antes && s.espaco !== 'sala') { s.comunhao = Math.min(100, s.comunhao + 10); s.confianca = Math.min(100, s.confianca + 10); } return { v, chave: c.chave && !antes }; }

export function podeMelhorar(s, id) { const c = s.cantina, m = MELHORIAS[id]; return tem(c, id) >= m.max ? 'Já está na cantina.' : s.caixa < m.preco ? 'Falta dinheiro em caixa.' : ''; }
export function melhorar(s, id) { const e = podeMelhorar(s, id); if (e) return e; s.caixa -= MELHORIAS[id].preco; s.cantina.melhorias[id] = tem(s.cantina, id) + 1; return ''; }

// expediente: gasta uma tarefa da semana. Conversas viram convites para o próximo culto
export function podeComecar(s) { return s.acoes < 1 ? 'Sem tempo nesta semana. Faça o culto.' : s.cansaco >= 85 ? 'Cansaço alto demais. Descanse primeiro.' : ''; }
export function comecar(s) { const e = podeComecar(s); if (e) return e; s.cantina.dia = dia(s); s.acoes--; s.cansaco = Math.round(lim(s.cansaco + 4, 0, 100)); s.cantina.turnos++; return ''; }
export const MAX_CONVITES = 4;
export function convidar(s) { s.convites += .25; }
export const hora = k => { const m = Math.floor(14 * 60 + lim(k, 0, 1) * 240); return `${m / 60 | 0}:${String(Math.floor(m % 60 / 5) * 5).padStart(2, '0')}`; };
export const dia = s => ['Domingo', 'Quinta', 'Terça'][lim(s.acoes, 0, 2)];
