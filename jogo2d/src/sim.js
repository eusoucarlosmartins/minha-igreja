// O dia a dia da igreja, sem tela: quem chega, senta, toma café e vai embora, o dinheiro, as placas e os ajudantes.
// A tela só lê o que está aqui e manda a direção do dedo. Testado e simulado em Node.
import { CONVERSA } from './palavras.js';
import * as C from './confianca.js';
import * as E from './escala.js';
import * as L from './lideres.js';
import * as LI from './limpeza.js';
import * as RE from './rede.js';
import { local, pessoaLocal } from './nomes.js';
import { eventoDe } from './eventos.js';
import { EQUIPE_AS, ANTES_DA_EQUIPE, VEL, MAOS, ESTOQUE, MIN_CULTO, DIA, CUSTO, CAIXA, DEPOSITO, TAREFAS, ATRASO, PEDIDO, PRAZO, contasDoDia, PRECO, CESTA, cestasDoDia, COMPRAS, AJUDANTES, BANDA, MISSOES, FIM_DO_SALAO, jornada, PADRAO, ROUPAS, BONES, PRODUTOS, veste, pessoaDe } from './dados.js';
import * as P from './mapa.js';
import * as K from './culto.js';
import { dar, AJUDA as TALENTO } from '../../jogo/src/talentos.js';

export function novoJogo(igreja = 'Casa Cheia', ap = PADRAO) {
  return { v: 1, igreja, ap: { ...ap }, caixa: 0, talentos: 0, membros: 0, compras: [], pago: {}, missao: 0, aprendidas: [], palavras: 0, vistos: [], cantadas: [], usam: {}, roupas: Object.keys(ROUPAS).filter(k => !ROUPAS[k].talentos), convites: 0, recebidos: 0, cultos: 0, cheios: 0, preparos: 0, acolhidos: 0, certas: 0, base: null, lidas: 0, devendo: 0, atraso: 0, corte: false, parados: 0, pediu: -9, obras: {}, manhas: 0, cestas: 0, social: -9, confianca: 100, vez: {}, gerente: null, auxiliar: null, faxina: false, sujo: [], novas: {}, rede: { atual: 'inicio', outras: {} }, arrumadas: 0, ofertas: 0, cafes: 0, vendas: 0, maiorCulto: 0, pilhas: { cantina: 0, loja: 0 }, est: { cantina: 0, loja: 0 }, dep: { cantina: CAIXA, loja: CAIXA }, chega: { cantina: 0, loja: 0 }, caixas: { cantina: 0, loja: 0 }, tempo: 0, som: true, voz: true, visto: 0 };
}
const sorteio = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const perto = (a, b, r) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < r * r;
export const R = 19, MURO = 12.5, FUNDO = 1.65; // meia largura da cabeça; folga das paredes; quem está atrás pode ficar mais perto do que quem está ao lado

export function criar(s, semente = Date.now() % 1e6 + 1) {
  if (s.mao) { for (const f of ['cantina', 'loja']) s.dep[f] += Math.max(0, Math.min(99, s.mao[f] | 0)); delete s.mao; }
  const M = { s, r: sorteio(semente), t: 0, tem: new Set(s.compras), gente: [], eventos: [], culto: null, id: 1, rel: { rua: 0, membro: 3, midia: 5, carro: 4, libera: 0 }, filas: { porta: [], gazo: [], cantina: [], loja: [] }, recebe: 0, parado: 0, carros: [], biblias: [], placaT: 0,
    heroi: { heroi: true, x: -60, y: 440, dir: 'baixo', fase: 0, maos: null, n: 0, pegaT: 0, r: R } };
  for (const k of Object.keys(s.obras)) if (!PRAZO[k] || M.tem.has(k)) delete s.obras[k]; M.tem.obras = s.obras;
  M.vindo = []; refazer(M); porLideres(M);
  // quem fechou o jogo no meio da arrumação reencontra as Bíblias
  const mi = MISSOES[s.missao]; if (mi?.alvo === 'biblia') { M.biblias = [0, 1].map(i => { const a = P.ASSENTOS[i * 3 + 2]; return { a, x: a.x, y: a.y + 2 }; }); M.guarda = 45; }
  // quem fechou no meio do domingo volta para o começo daquela parte do dia
  s.hoje = { ...zerado(), ...s.hoje }; const fase = s.agenda?.fase;
  // depois do culto, o dia fecha normalmente; durante a chegada ou o culto, o mesmo dia recomeça na chegada, sem contar ninguém duas vezes
  if (!DIA[fase] || !Array.isArray(s.agenda.vem)) novoDia(M); else if (fase === 'depois') { s.agenda.t = Math.max(9, s.agenda.t || 0); porFaxina(M); } // o dia só termina quando a pessoa encerra
   else if (fase === 'chegada' || fase === 'culto') { s.recebidos = Math.max(0, s.recebidos - s.hoje.naPorta); s.talentos = Math.max(0, s.talentos - s.hoje.doCulto); /* o culto será refeito */ Object.assign(s.hoje, { doCulto: 0, passaram: 0, naPorta: 0, criancas: 0 }); Object.assign(s.agenda, { fase: 'chegada', t: 0, pronto: false }); if (s.agenda.todos) s.agenda.vem = s.agenda.todos.slice(); }
  if (['chegada', 'culto'].includes(s.agenda.fase) || (s.agenda.fase === 'convidar' && s.agenda.t >= ANTES_DA_EQUIPE)) { porEquipe(M); M.equipe = true; }
  if (s.agenda.fase === 'convidar') porQuemEspera(M);
  for (let i = 0; i < 4; i++) passante(M, -420 + i * 230); return M;
}
const ev = (M, tipo, d = {}) => { M.eventos.push({ tipo, ...d }); };
export function refazer(M) { M.solidos = P.solidos(M.tem); M.grade = P.grade(M.solidos); M.pes = P.emPe(M.tem, M.solidos); LI.arrumarPiso(M); for (const p of M.gente) { const q = p.fixo && P.POSTOS[p.posto || p.area]; if (q) { p.x = q.x; p.y = q.y; } } for (const p of [M.heroi, ...M.gente]) if (!p.fixo && !PARADOS.has(p.estado)) P.solta(M.grade, p); for (const p of M.gente) if (p.rota?.length) p.rota = P.caminho(M.grade, p.x, p.y, p.alvo.x, p.alvo.y) || p.rota; }
export const bancos = M => P.BANCOS.filter((b, i) => i < 2 || M.tem.has('banco' + (i + 1))).length;
export const lugares = M => P.ASSENTOS.filter(a => a.banco < 2 || M.tem.has('banco' + (a.banco + 1)));
// em dia de evento cabe mais gente, em pé
const emPe = M => (M.s.agenda?.evento ? Math.min(Math.round(lugares(M).length * .5), M.pes.length) : 0);
export const cabem = M => lugares(M).length + emPe(M);
// a função existe e alguém está servindo nela hoje
export const serve = (M, a) => M.tem.has(a) && M.s.agenda?.falta !== a;
export const sentados = M => M.gente.filter(p => p.estado === 'sentado');
function vaga(M) { const o = new Set(M.gente.map(p => p.lugar)); for (const b of M.biblias) o.add(b.a); return lugares(M).find(a => !o.has(a)) || M.pes.slice(0, emPe(M)).find(a => !M.gente.some(p => p.lugar?.pe && p.lugar.x === a.x && p.lugar.y === a.y)) || null; }
// a Bíblia só aparece depois que a pessoa se levanta; enquanto não é guardada, ocupa o lugar
export const biblias = M => M.biblias.filter(b => !M.gente.some(p => p.lugar === b.a));
const aCaminho = M => M.s.agenda.vem.length + M.carros.reduce((n, c) => n + (c.gente?.length || 0), 0);
export const livres = M => cabem(M) - M.biblias.length - aCaminho(M) - M.gente.filter(p => p.lugar || ['fila', 'chegando'].includes(p.estado)).filter(p => !p.crianca).length;

// ---- pessoas ----
function nascer(M, x, y, membro, op = {}) {
  let semente = op.semente || 1000 + Math.floor(M.r() * 1e6); if (membro && !op.semente) { const aqui = new Set(M.gente.map(p => p.semente)); for (let k = 0; k < 12; k++) { semente = 200 + Math.floor(M.r() * Math.max(1, M.s.membros)); if (!aqui.has(semente)) break; } }
  const p = { id: M.id++, x, y, dir: 'baixo', fase: 0, membro, semente, ap: membro && M.s.usam[semente] ? veste(pessoaDe(semente, op), M.s.usam[semente]) : pessoaDe(semente, op), crianca: op.crianca, r: op.crianca ? 14 : R, equipe: '', estado: 'chegando', t: 0, vel: VEL.gente * (.92 + M.r() * .16) * (op.crianca ? 1.15 : 1) }; const eq = membro && E.daEquipe(semente); if (eq) { p.equipe = eq.nome; p.ap = veste(E.rosto(eq), M.s.usam[semente] || []); } M.gente.push(p); return p;
}
const falar = (p, fala, t = 1.8) => { p.fala = fala; p.falaT = t; };
function ir(M, p, x, y) { if (p.alvo && p.rota && Math.abs(p.alvo.x - x) + Math.abs(p.alvo.y - y) < 2 && (p.rota.length || Math.hypot(p.x - x, p.y - y) < 30)) return; p.alvo = { x, y }; p.rota = P.caminho(M.grade, p.x, p.y, x, y) || [{ x, y }]; p.preso = 0; }
const chegou = p => !p.rota?.length;
function passante(M, x) { const l = M.r() < .5 ? 1 : -1, p = nascer(M, x ?? -l * 580, 514 + M.r() * 22, false); p.estado = 'passeio'; p.lado = l; p.convite = 0; p.vel *= .62; return p; }
function entrarNaFila(M, p) { p.estado = 'fila'; p.t = 0; M.filas.porta.push(p); familia(M, p); }
// com a sala Kids, parte das pessoas vem com uma criança
function familia(M, p) { if (!M.tem.has('kids') || p.crianca || M.r() > .3 || M.gente.filter(q => q.crianca).length > 7) return; const c = nascer(M, p.x + 20, p.y + 6, false, { crianca: true }); c.pai = p; c.estado = 'comPai'; p.filho = c; }
function sairDaFila(M, p) { for (const f of Object.values(M.filas)) { const i = f.indexOf(p); if (i >= 0) f.splice(i, 1); } }

const vezDe = p => p.y + (p.lugar?.pe ? 2000 : 0); // quem ficou em pé, no fundo, vai por último
const ordem = ['porta', 'gazo', 'cantina', 'loja'];
function pessoas(M, dt) {
  for (const f of ordem) M.filas[f].forEach((p, i) => { const q = P.FILAS[f][Math.min(i, P.FILAS[f].length - 1)]; p.vez = i; if (i < P.FILAS[f].length || chegou(p)) ir(M, p, q.x - (f === 'porta' && i >= P.FILAS.porta.length ? (i - 7) * 40 : 0), q.y); });
  M.sai = null; if (M.s.agenda.fase === 'depois') for (const p of M.gente) if (p.estado === 'sentado' && (p.liberado = true) /* quem sentou depois do fim também sai */ && (!M.sai || vezDe(p) < vezDe(M.sai) - 1)) M.sai = p;
  for (const p of [...M.gente]) { p.t += dt; if (p.falaT > 0) p.falaT -= dt; PASSO[p.estado]?.(M, p, dt); }
}
function embora(M, p) { sairDaFila(M, p); p.lugar = null; p.estado = 'indo'; p.t = 0; const x = M.r() < .5 ? -580 : 580; ir(M, p, x, 500 + M.r() * 30); if (p.filho) { p.filho.estado = 'comPai'; } }
// depois do culto: quem quer passa na cantina e na lojinha
function proximoPasso(M, p) {
  sairDaFila(M, p); // quem desiste de uma fila deixa o lugar para o próximo
  const c = M.tem.has('cantina') && !p.foiCafe && M.filas.cantina.length < 5 && M.r() < .62, l = M.tem.has('loja') && !p.foiLoja && M.filas.loja.length < 5 && M.r() < .36;
  if (c) { p.foiCafe = true; p.estado = 'cantina'; p.t = 0; p.paciencia = 22; M.filas.cantina.push(p); } else if (l) { p.foiLoja = true; p.estado = 'loja'; p.t = 0; p.paciencia = 22; M.filas.loja.push(p); } else embora(M, p);
}
function comprarNo(M, p, f) {
  if (p.vez !== 0 || !chegou(p)) { p.atende = 0; return; } p.dir = 'cima'; const s = M.s;
  if (s.est[f] > 0) { p.atende = (p.atende || 0) + dt_(M); if (p.atende < .7) return; s.est[f]--; const v = f === 'cantina' ? (M.tem.has('bolo') ? PRECO.bolo : PRECO.cafe) : PRECO.loja; s.pilhas[f] += v; s.hoje[f] += v; f === 'cantina' ? s.cafes++ : s.vendas++; ev(M, 'vendeu', { x: p.x, y: p.y, v, f }); sairDaFila(M, p); p.atende = 0;
    if (f === 'cantina') { p.copo = true; p.estado = 'lanche'; p.t = 0; const m = P.MESAS[Math.floor(M.r() * 3)], a = M.r() * 6.28; ir(M, p, m.x + Math.cos(a) * 40, m.y - 4 + Math.sin(a) * 26); } else { const id = PRODUTOS[Math.floor(M.r() * PRODUTOS.length)]; p.sacola = id; if (BONES[id]) p.ap = veste(p.ap, [id]); if (p.membro && id !== 'biblia') { const u = M.s.usam[p.semente] ||= []; M.s.usam[p.semente] = [...u.filter(k => !BONES[k] !== !BONES[id]), id]; } proximoPasso(M, p); } return; }
  if (!p.avisou && p.t > 2) { p.avisou = true; falar(p, f === 'cantina' ? 'Tem café?' : 'Tem Bíblia?', 2.4); } if (p.t > p.paciencia) { falar(p, 'Fica para a próxima!'); proximoPasso(M, p); }
}
// cada um entrega o que quer, sem anúncio; o total só aparece no resumo do próximo culto
const agil = M => Math.min(1, 20 / cabem(M)); // igreja grande tem mais gente servindo: a fila anda mais depressa
const oferta = (M, p) => (p.membro ? 25 : 15) + Math.floor(M.r() * 20);
let dtAtual = 0; const dt_ = () => dtAtual;
const PASSO = {
  passeio(M, p, dt) {
    const H = M.heroi; if (M.pausaConvite !== true && !p.recusou && !M.culto && perto(H, p, 62) && convida(M)) { p.rota = null; p.convite += dt / .42; p.parou = true; p.dir = Math.abs(H.x - p.x) > Math.abs(H.y - p.y) ? (H.x > p.x ? 'dir' : 'esq') : H.y > p.y ? 'baixo' : 'cima';
      if (p.convite >= 1) { p.parou = false; if (M.s.convites >= 3 && M.r() < C.recusa(M.s)) { p.recusou = true; falar(p, 'Hoje não posso, obrigado!'); ev(M, 'recusou', { x: p.x, y: p.y }); return; } M.s.convites++; M.s.hoje.convidados++; adianta(M, 'convites', 1); p.vel /= .62; falar(p, ['Eu vou!', 'Que bom, vamos!', 'Aceito!', 'Obrigado pelo convite!'][Math.floor(M.r() * 4)]); ev(M, 'convidou', { x: p.x, y: p.y }); if (M.s.agenda.fase === 'convidar') { falar(p, ['Estarei lá às 8!', 'Eu vou, obrigado!', 'Que bom! Até mais tarde!', 'Pode contar comigo!'][Math.floor(M.r() * 4)], 2.2); M.s.agenda.vem.push([p.semente, 0]); embora(M, p); } else entrarNaFila(M, p); } return; }
    p.parou = false; p.convite = Math.max(0, p.convite - dt); if (!p.rota) ir(M, p, p.lado * 580, p.y); if (chegou(p)) sumir(M, p);
  },
  fila(M, p) { if (chegou(p)) p.dir = p.vez < 5 ? 'cima' : 'dir'; },
  chegando(M, p) { if (chegou(p)) { const a = p.lugar; if (perto(p, a, 46)) { p.estado = 'acomoda'; p.t = 0; p.rota = null; p.de = { x: p.x, y: p.y }; } else { p.alvo = null; ir(M, p, a.x, a.y - 27); if (p.t > 40) { p.x = a.x; p.y = a.y - 27; } } } },
  acomoda(M, p) { const k = Math.min(1, p.t / .3), a = p.lugar; p.x = p.de.x + (a.x - p.de.x) * k; p.y = p.de.y + (a.y - p.de.y) * k; if (k >= 1) { p.estado = 'sentado'; p.dir = 'cima'; p.t = 0; p.espera = 42 + M.r() * 24; ev(M, 'sentou', { x: p.x, y: p.y }); } },
  // quem chegou fica até o fim do culto
  // depois, os bancos são chamados da frente para o fundo. Quem quer ofertar entra na fila por um lado e volta pelo outro
  sentado(M, p) { if (M.culto || !p.liberado || M.rel.libera > 0 || p !== M.sai) return; const quer = p.cultuou && (p.decide ?? (p.decide = M.r() < (p.membro ? .8 : .6))); if (quer && M.filas.gazo.length >= P.FILAS.gazo.length) return; M.rel.libera = Math.max(.3, .5 * Math.sqrt(agil(M))); levantar(M, p, quer); },
  levanta(M, p) { const k = Math.min(1, p.t / .3), a = p.lugar; p.x = a.x; p.y = a.y - 27 * k; if (k >= 1) { const pe = a.pe; p.lugar = null; p.t = 0; if (p.da) { p.estado = 'gazo'; M.filas.gazo.push(p); } else if (pe) proximoPasso(M, p); else { const x = a.x > 0 ? P.LADO.x : M.gente.some(q => q.lugar?.pe) ? 22 : -P.LADO.x; voltar(p, [{ x, y: p.y }, { x, y: P.LADO.y }]); } } },
  gazo(M, p, dt) { if (p.vez !== 0 || !chegou(p)) return; p.dir = 'cima'; p.deposita = (p.deposita || 0) + dt; if (p.deposita < .22 * agil(M)) return; const v = oferta(M, p); p.deu = true; M.s.ofertas += v; ev(M, 'entregou', P.PONTOS.gazo); sairDaFila(M, p); voltar(p, [...P.VOLTA, P.LADO]); },
  volta(M, p) { const q = p.passos[0]; if (!q || p.t > 25) { p.passos = null; proximoPasso(M, p); return; } ir(M, p, q.x, q.y); if (perto(p, q, 16)) p.passos.shift(); },
  cantina(M, p) { comprarNo(M, p, 'cantina'); },
  loja(M, p) { comprarNo(M, p, 'loja'); },
  lanche(M, p) { if (p.rota?.length && (p.t > 14 || (p.t > 2.5 && perto(p, p.alvo, 42)))) p.rota = null; /* mesa cheia: fica por ali mesmo */ if (chegou(p)) { p.dir = 'baixo'; if (p.t > 7) { p.copo = false; proximoPasso(M, p); } } },
  indo(M, p) { if (p.y > 470 && (p.carro || Math.abs(p.x) > 560) || (chegou(p) && p.t > 1)) { if (chegou(p) || Math.abs(p.x) > 575) { if (p.filho) sumir(M, p.filho); sumir(M, p); } } },
  // criança: anda com a família na rua e brinca na sala Kids durante o culto
  comPai(M, p) { const q = p.pai; if (!M.gente.includes(q)) return sumir(M, p); if (['chegando', 'acomoda', 'sentado'].includes(q.estado)) { p.estado = 'brinca'; p.t = 0; p.prox = 0; return; } if (!p.rota?.length && !perto(p, q, 44)) { p.alvo = null; ir(M, p, q.x + 24, q.y + 4); } else if (p.rota && p.t > .7) { p.t = 0; p.alvo = null; if (!perto(p, q, 40)) ir(M, p, q.x + (p.x > q.x ? 24 : -24), q.y + 4); else p.rota = null; } },
  brinca(M, p) { if (p.t < p.prox || !chegou(p)) { if (chegou(p)) p.pula = true; return; } p.pula = false; p.t = 0; p.prox = 1.5 + M.r() * 2.5; ir(M, p, -470 + M.r() * 180, -330 + M.r() * 140); },
  // quem vem cobrir uma falta entra pela porta e assume o lugar
  vaiServir(M, p) { const q = lugarDe(p); ir(M, p, q.x, q.y); if (!chegou(p) && p.t < 30) return; p.rota = null; if (fixa(p)) { Object.assign(p, { estado: 'ajeita', t: 0, passa: 1, de: { x: p.x, y: p.y }, para: q, fim() { Object.assign(p, { estado: 'ajudante', fixo: true, dir: 'baixo', vel: VEL.ajudante }); } }); } else Object.assign(p, { estado: 'ajudante', t: 0, vel: VEL.ajudante }); },
  // um passo curto, para subir ao posto ou sair de trás do instrumento
  ajeita(M, p) { const k = Math.min(1, p.t / .35); p.x = p.de.x + (p.para.x - p.de.x) * k; p.y = p.de.y + (p.para.y - p.de.y) * k; if (k >= 1) { p.t = 0; p.fim(); } },
  espera(M, p) { p.dir = 'esq'; if (M.s.agenda.fase !== 'convidar') { p.fixo = false; embora(M, p); } },
  ajudante(M, p, dt) { AJUDA[p.area]?.(M, p, dt); },
};
function voltar(p, passos) { p.estado = 'volta'; p.t = 0; p.rota = null; p.passos = passos.slice(); }
function levantar(M, p, da) { p.estado = 'levanta'; p.t = 0; p.da = da; p.liberado = false; p.decide = undefined; if (p.filho) p.filho.estado = 'comPai'; }
function sumir(M, p) { sairDaFila(M, p); p.fora = true; const i = M.gente.indexOf(p); if (i >= 0) M.gente.splice(i, 1); }

// ---- ajudantes ----
// quem vai servir hoje não pode estar também indo embora do culto de ontem
function jaSaiu(M, e) { for (const p of M.gente.filter(p => p.equipe === e.nome && !p.lugar)) { if (p.filho) sumir(M, p.filho); sumir(M, p); } }
function porAjudante(M, area) { const a = AJUDANTES[area], e = E.deHoje(M.s, area); jaSaiu(M, e); const onde = P.POSTOS[area] || P.PLACAS[area], p = nascer(M, onde.x, onde.y, false); Object.assign(p, { estado: 'ajudante', area, nome: e.nome, ap: E.rosto(e, a.cor), vel: VEL.ajudante, n: 0, t: 0 }); if (P.POSTOS[area]) p.fixo = true; falar(p, a.fala, 3); return p; }
function porProfessora(M) { const p = nascer(M, P.POSTOS.professora.x, P.POSTOS.professora.y, false); Object.assign(p, { estado: 'ajudante', area: 'prof', nome: local(M.s, 'Lídia'), fixo: true, ap: { ...pessoaDe(pessoaLocal(M.s, { nome: 'Lídia', semente: 91 }).semente, { cor: '#e0a02f' }), mulher: true, cabelo: 'rabo', barba: false } }); }
// a banda inteira: cada instrumento comprado chega com quem toca
function porBanda(M) { for (const b of BANDA) { if (!M.tem.has(b.de) || M.gente.some(p => p.posto === b.posto)) continue; const q = P.POSTOS[b.posto], e = E.EQUIPE[b.posto] && E.deHoje(M.s, b.posto), p = (e && jaSaiu(M, e), nascer)(M, q.x, q.y, false), ap = e ? E.rosto(e, b.cor) : { ...pessoaDe(b.semente, { cor: b.cor }), mulher: !!b.mulher, barba: false }; if (!e && b.mulher && !['longo', 'coque', 'rabo', 'trancas', 'chanel', 'black', 'cacheado'].includes(ap.cabelo)) ap.cabelo = 'longo'; if (!e && !b.mulher && ['longo', 'coque', 'rabo', 'trancas', 'chanel'].includes(ap.cabelo)) ap.cabelo = 'curto'; Object.assign(p, { estado: 'ajudante', area: 'banda', posto: b.posto, nome: e?.nome || b.nome, toca: b.toca, fixo: true, ap }); } }
// gerente e pastor auxiliar ficam no escritório; no culto que dirige, o auxiliar sobe ao púlpito
function porLideres(M) {
  const s = M.s, a = L.quem(s), l = [s.gerente && ['gerente', L.gerente(s), L.gerente(s).nome], a && ['auxiliar', { ...a, cor: '#f3ead8' }, L.pronto(s) ? `${a.mulher ? 'Pra.' : 'Pr.'} ${a.nome}` : a.nome]].filter(Boolean);
  for (const p of M.gente.filter(p => p.area === 'lider' && p.lider !== 'faxina' && !l.some(([k, q]) => k === p.lider && q.semente === p.semente))) sumir(M, p);
  for (const [k, q, nome] of l) { let p = M.gente.find(p => p.lider === k); if (!p) { p = nascer(M, 0, 0, false); Object.assign(p, { estado: 'ajudante', area: 'lider', lider: k, semente: q.semente, fixo: true, ap: E.rosto(q, q.cor), x: P.POSTOS[k].x, y: P.POSTOS[k].y }); } p.nome = nome; Object.assign(p, { x: P.POSTOS[k].x, y: P.POSTOS[k].y, dir: 'baixo', fixo: true, rota: [], alvo: null }); }
}
export function prepararFaxina(M) { const s = M.s; if (s.faxina || !L.abriu(s, 'faxina') || s.caixa < L.FAXINA.preparo) return false; s.caixa -= L.FAXINA.preparo; s.hoje.obras += L.FAXINA.preparo; s.faxina = true; if (s.agenda.fase === 'depois') porFaxina(M); return true; }
export function contratarGerente(M) { const s = M.s; if (s.gerente || !L.abriu(s, 'gerente') || s.caixa < L.GERENTE.preparo) return false; s.caixa -= L.GERENTE.preparo; s.hoje.obras += L.GERENTE.preparo; s.gerente = { contas: true, compras: true }; porLideres(M); gerenciar(M); return true; }
// o gerente paga as contas e compra a reposição, sem deixar o caixa no vermelho. As contas vêm primeiro
export function gerenciar(M) {
  const s = M.s, g = s.gerente; if (!g) return; if (g.contas && s.devendo && s.caixa && (s.caixa >= s.devendo || s.atraso)) s.hoje.gerPagou += pagarContas(M);
  if (g.compras && !s.devendo) for (const f of ['cantina', 'loja']) if (M.tem.has(f) && guardado(s, f) < CAIXA && !comprarReposicao(M, f)) s.hoje.gerComprou += CUSTO[f] * CAIXA;
}
export function escolherAuxiliar(M, id) { const s = M.s; if (s.auxiliar || !L.abriu(s, 'auxiliar') || !L.CHAMADOS.some(c => c.id === id)) return false; s.auxiliar = { id, preparo: 0, dia: -9, cultos: 0, dirigiu: -9 }; porLideres(M); encontroDeHoje(M); return true; }
// um encontro por dia, enquanto dá tempo antes do culto
function encontroDeHoje(M) { const s = M.s, a = s.auxiliar, l = s.agenda.tarefas; if (a && !L.pronto(s) && a.dia !== diaN(s) && s.agenda.fase === 'convidar' && !l.some(q => q.id === 'encontro')) l.push({ id: 'encontro', v: 0, meta: 2 }); }
export const auxiliarPode = M => !podeCulto(M) && L.podeDirigir(M.s, diaN(M.s));
// o auxiliar dirige o culto inteiro: as notas dele decidem o louvor e a mensagem
export function cultoDoAuxiliar(M) {
  const s = M.s; if (!auxiliarPode(M)) return null; const hoje = diaN(s); if (!comecarCulto(M)) return null; const c = M.culto, v = L.nota(s, 'carisma') / 10, e = L.nota(s, 'ensino') / 10; c.auxiliar = { dia: hoje }; // só conta quando o culto termina
  for (const n of c.notas) n.nota = M.r() < .3 + v * .6 ? 1 : 0; const certa = c.tema.op.findIndex(o => o.ok); c.escolha = M.r() < .25 + e * .7 ? certa : (certa + 1) % c.tema.op.length;
  const p = M.gente.find(p => p.lider === 'auxiliar'); if (p) Object.assign(p, { x: M.heroi.x, y: M.heroi.y, dir: 'baixo', fixo: false, rota: [], alvo: null }); Object.assign(M.heroi, { x: 0, y: P.PALCO.y1 + 46, dir: 'cima' }); return c;
}
// ---- quem serve chega às 18h, prepara tudo e, depois do culto, sai do posto ----
const lugarDe = p => P.POSTOS[p.posto || (p.area === 'prof' ? 'professora' : p.lider || p.area)] || P.PLACAS[p.area], fixa = p => !p.lider && !!P.POSTOS[p.posto || (p.area === 'prof' ? 'professora' : p.area)];
export const noPosto = (M, a) => serve(M, a) && M.gente.some(p => p.area === a && p.estado === 'ajudante');
const daBanda = p => p.area === 'banda' || p.area === 'louvor', temBanda = M => M.gente.some(p => daBanda(p) && p.estado === 'ajudante');
function porEquipe(M) { for (const a of Object.keys(AJUDANTES)) if (serve(M, a) && !M.gente.some(p => p.area === a)) porAjudante(M, a); if (M.tem.has('kids') && !M.gente.some(p => p.area === 'prof')) porProfessora(M); porBanda(M); }
const todosAqui = M => { for (const p of M.vindo) M.gente.push(p); M.vindo = []; };
function equipeChega(M) {
  M.equipe = true; const ja = new Set(M.gente); porEquipe(M); M.vindo = M.gente.filter(p => !ja.has(p)); M.gente = M.gente.filter(p => ja.has(p)); if (!M.vindo.length) return;
  M.vindo.forEach((p, i) => Object.assign(p, { estado: 'vaiServir', fixo: false, x: i % 2 ? 580 : -580, y: 500 + (i % 3) * 14, vel: 158, t: 0, falaT: 0, rota: null, alvo: null })); M.relV = 0; ev(M, 'equipe', { banda: M.vindo.some(daBanda), cantina: M.vindo.some(p => p.area === 'aCantina'), loja: M.vindo.some(p => p.area === 'aLoja') });
}
// guarda o que tinha nas mãos e desce do posto; quem quer ainda passa na cantina
// o que está nas mãos de alguém quando o jogo fecha volta para o depósito
export function naMao(M) { const r = { cantina: 0, loja: 0 }; for (const p of [M.heroi, ...M.gente]) if (p.maos in r) r[p.maos] += p.n; return r; }
function largar(M, p, fica) { if (p.n && p.maos !== 'caixa') M.s.dep[p.maos] += p.n; const de = { x: p.x, y: p.y }, para = { x: p.x, y: p.y }; P.solta(M.grade, para); Object.assign(p, { equipe: p.nome, area: '', posto: '', toca: '', canta: false, n: 0, maos: null, fixo: false, vel: VEL.gente, estado: 'ajeita', t: 0, passa: 1, de, para, rota: null, alvo: null, fim() { fica ? proximoPasso(M, p) : embora(M, p); } }); }
function equipeSai(M, dt) {
  const d = M.s.agenda; if ((M.relV -= dt) > 0) return; M.relV = .5; const l = M.gente.filter(p => p.estado === 'ajudante' && !p.lider), tem = (...e) => M.gente.some(p => e.includes(p.estado)), q = d.t > 3 && (M.gente.filter(p => p.estado === 'sentado' || p.estado === 'gazo').length < 8 || d.t > 60) && l.find(p => daBanda(p) || p.area === 'aMidia'); // o louvor desce quando o corredor já está livre
   if (q) { M.relV = 1.3; return largar(M, q, true); } // um de cada vez, para não se espremerem no púlpito
  const tarde = d.t > (tem('gazo', 'sentado') ? 130 : 80), fim = tarde || !tem('sentado', 'levanta', 'gazo', 'volta', 'cantina', 'loja', 'acomoda'), p = l.find(p => (p.area === 'prof' ? !tem('brinca') : p.area === 'recepcao' ? !tem('sentado', 'levanta') && (!M.biblias.length || d.t > 60) : fim) && d.t > 8); if (p) return largar(M, p);
  if (tarde) { const p = M.gente.find(p => NA_IGREJA.has(p.estado) && p.estado !== 'levanta' && !p.crianca); if (p) p.estado === 'sentado' ? levantar(M, p, false) : embora(M, p); } // já é tarde: todos vão para casa
}
// a faxina é no fim do dia, depois que o povo sai
function porFaxina(M) { if (!M.s.faxina || M.gente.some(p => p.lider === 'faxina')) return; const q = L.faxina(M.s), p = nascer(M, -26, 440, false); Object.assign(p, { estado: 'ajudante', area: 'lider', lider: 'faxina', semente: q.semente, nome: q.nome, ap: E.rosto(q, q.cor), vel: VEL.ajudante }); }
export const limpando = M => M.s.faxina && M.s.sujo.length > 0;
// ---- entregas: o que se compra hoje chega amanhã, em caixas ----
const noChao = (M, f) => M.s.caixas[f] - (M.heroi.caixa === f) - M.gente.filter(p => p.caixa === f).length;
export const caixasFora = M => ['cantina', 'loja'].filter(f => M.tem.has(f)).flatMap(f => Array(Math.max(0, noChao(M, f))).fill(f));
const guardar = (M, f) => { M.s.caixas[f]--; M.s.dep[f] += CAIXA; adianta(M, 'entrega', 1); };
const fonte = f => (f === 'cantina' ? P.PONTOS.cafe : P.PONTOS.estoque);
// onde buscar mais: no depósito, na entrega ou, se não há nada pedido, no computador
export const ondeBuscar = (M, f) => (M.heroi.caixa ? fonte(M.heroi.caixa) : M.s.dep[f] ? fonte(f) : noChao(M, f) > 0 ? P.ENTREGA : M.s.chega[f] ? null : P.PONTOS.computador);
// troca de turno: cada lugar recebe quem serve hoje
function trocarTurno(M) { for (const p of M.gente.filter(p => p.estado === 'vaiServir' || (p.estado === 'ajudante' && p.area !== 'lider') || p.lider === 'faxina')) sumir(M, p); M.vindo = []; M.equipe = false; porLideres(M); }
function chamar(M) { const d = M.s.agenda, a = d.falta; if (!a) return; const sub = E.cobrir(M.s, a); d.falta = ''; d.vem = d.vem.filter(v => v[0] !== sub.semente); /* quem cobre não está também no banco */ if (M.equipe) { const p = porAjudante(M, a); Object.assign(p, { estado: 'vaiServir', fixo: false, x: -26, y: 420 }); falar(p, 'Pode deixar, eu cubro!', 3); } ev(M, 'cobriu', { nome: sub.nome, a }); }
// lugar de chamar quem cubra, perto da função que ficou vazia
const CHAMAR = { recepcao: () => P.PONTOS.recepcao, aCantina: () => P.PLACAS.aCantina, aLoja: () => P.PLACAS.aLoja, aMidia: () => P.PLACAS.aMidia, louvor: () => ({ x: -54, y: P.PLACAS.louvor.y + 46 }) };
export const ondeTarefa = q => (q.id === 'escala' ? CHAMAR[q.area]() : TAREFAS[q.id]);
// ---- computador do escritório: contas e reposição ----
export const guardado = (s, f) => s.dep[f] + (s.chega[f] + s.caixas[f]) * CAIXA; // conta também o que está a caminho
export function comprarReposicao(M, f) { const s = M.s, v = CUSTO[f] * CAIXA; if (!M.tem.has(f) || guardado(s, f) + CAIXA > DEPOSITO) return 'Não cabe mais'; if (s.caixa < v) return 'Falta dinheiro'; s.caixa -= v; s.hoje.reposicao += v; s.chega[f]++; conferir(M); return ''; }
export function pagarContas(M) { const s = M.s, v = Math.min(s.caixa, s.devendo); s.caixa -= v; s.devendo -= v; s.hoje.contas += v; if (!s.devendo) s.atraso = 0; conferir(M); return v; }
const contas = M => { const c = contasDoDia(M.tem, lugares(M).length, M.s.cultos); c.aluguel = Math.round(c.aluguel * RE.bairro(M.s).aluguel); return c; };
export const contaDeHoje = M => Object.values(contas(M)).reduce((a, b) => a + b, 0) + L.sustento(M.s);
export const atrasado = M => M.s.devendo > contaDeHoje(M) * 1.5; // mais de um dia sem pagar: as obras esperam
// quando o caixa não cobre as contas, a igreja pode ser chamada a ajudar: só o valor que falta, com intervalo entre um pedido e outro, e tudo vai para as contas
export const diaN = s => s.cultos + s.parados;
export function podePedir(M) { const s = M.s; return s.devendo <= s.caixa ? 'sobra' : !s.membros ? 'ninguem' : diaN(s) - s.pediu < PEDIDO.intervalo ? 'cedo' : ''; }
export function pedirAjuda(M) { const s = M.s; if (podePedir(M)) return 0; const v = Math.min(s.devendo - s.caixa, Math.round(s.membros * PEDIDO.porPessoa * (.7 + M.r() * .6))); s.pediu = diaN(s); s.caixa += v; s.hoje.ajuda += v; pagarContas(M); return v; }
export const cestas = M => ({ n: cestasDoDia(lugares(M).length), v: cestasDoDia(lugares(M).length) * CESTA.preco, hoje: M.s.social === diaN(M.s) });
export function entregarCestas(M) { const s = M.s, c = cestas(M); if (c.hoje || s.devendo || s.caixa < c.v) return 0; s.caixa -= c.v; s.hoje.social += c.v; s.social = diaN(s); s.hoje.cestas = c.n; s.cestas += c.n; return c.n; }
const faltaComprar = M => ['cantina', 'loja'].filter(f => M.tem.has(f) && guardado(M.s, f) < CAIXA);
function conferir(M) { if (!M.s.devendo) adianta(M, 'contas', 1); if (!faltaComprar(M).length) adianta(M, 'compras', 1); }
function carregador(M, p, dt, f, fonte, balcao) {
  if (p.caixa) { ir(M, p, fonte.x + 34 * (f === 'loja' ? -1 : 1), fonte.y); if (chegou(p)) { p.caixa = null; p.n = 0; p.maos = null; guardar(M, f); } return; }
  if (!p.n && noChao(M, f) > 0 && !M.culto && (!M.s.dep[f] || M.s.est[f] > 6)) { ir(M, p, P.ENTREGA.x - 20, P.ENTREGA.y); if (chegou(p) && noChao(M, f) > 0) { p.caixa = f; p.n = 1; p.maos = 'caixa'; } return; } // guarda uma caixa, enche o balcão e depois busca as outras
  if (p.n < MAOS && p.fazendo !== 'leva') { ir(M, p, fonte.x + 34 * (f === 'loja' ? -1 : 1), fonte.y); if (!chegou(p)) return; p.dir = 'cima'; if (M.s.est[f] >= ESTOQUE - 1) return; p.pega = (p.pega || 0) + dt; if (p.pega > .55 && !M.s.dep[f] && p.n) p.fazendo = 'leva'; else if (p.pega > .55 && M.s.dep[f]) { p.pega = 0; M.s.dep[f]--; p.n++; p.maos = f; if (p.n >= MAOS) p.fazendo = 'leva'; } return; }
  p.fazendo = 'leva'; ir(M, p, balcao.x + 20, balcao.y - 44); if (!chegou(p)) return; p.dir = 'baixo'; p.pega = (p.pega || 0) + dt; if (p.pega > .2 && M.s.est[f] < ESTOQUE) { p.pega = 0; p.n--; M.s.est[f]++; if (!p.n) { p.maos = null; p.fazendo = null; } }
}
// das 18h às 19h o louvor ensaia; depois recebe o povo com música e toca no culto
const tocando = M => (M.culto ? M.culto.fase === 'louvor' : M.s.agenda.fase === 'convidar' || (M.s.agenda.fase === 'chegada' && M.gente.some(q => q.estado === 'sentado')));
const AJUDA = {
  // a faxina espera o povo sair e vai de marca em marca
  lider(M, p, dt) { if (p.lider === 'auxiliar' && !p.fixo && !M.culto) { const c = P.POSTOS.auxiliar; ir(M, p, c.x, c.y); if (chegou(p)) Object.assign(p, { fixo: true, dir: 'baixo' }); } if (p.lider !== 'faxina') return; const livre = naIgreja(M) < 3 || M.s.agenda.t > 50, q = !livre ? null : p.q && M.s.sujo.includes(p.q) ? p.q : p.q = LI.maisPerto(M, p); p.varre = false; if (!q) { const c = P.POSTOS.faxina; ir(M, p, c.x, c.y); if (chegou(p)) p.dir = 'dir'; return; } ir(M, p, q[0], q[1]); if (!chegou(p)) return; p.varre = true; p.pega = (p.pega || 0) + dt; if (p.pega > .9) { p.pega = 0; LI.limpar(M, q); ev(M, 'limpou', { x: q[0], y: q[1], faxina: true }); } },
  recepcao(M, p) { p.dir = M.filas.porta.length ? 'dir' : 'baixo'; },
  aCantina(M, p, dt) { carregador(M, p, dt, 'cantina', P.PONTOS.cafe, P.PONTOS.balcaoCafe); },
  aLoja(M, p, dt) { carregador(M, p, dt, 'loja', P.PONTOS.estoque, P.PONTOS.balcaoLoja); },
  banda(M, p) { p.dir = 'baixo'; p.canta = tocando(M); },
  louvor(M, p) { p.dir = 'baixo'; p.canta = tocando(M); }, aMidia(M, p) { p.dir = 'cima'; }, prof(M, p) { p.dir = 'baixo'; },
};

// ---- o domingo: convidar, receber, cultuar, conviver ----
// tarefa do dia que avança; pronta, traz mais gente para o culto
const pendentes = M => (M.s.agenda.tarefas || []).filter(q => !q.feita);
function adianta(M, id, n, total) {
  const d = M.s.agenda, q = pendentes(M).find(q => q.id === id); if (!q || d.fase !== 'convidar') return; q.v = total ?? q.v + n; if (q.v < q.meta) return; q.v = q.meta; q.feita = true; if (id === 'ouvir') { M.s.hoje.ouviu = 1; const p = M.gente.find(p => p.estado === 'espera'); if (p) { p.fixo = false; falar(p, 'Obrigado por me ouvir!', 3); embora(M, p); } } if (id === 'escala') chamar(M); if (id === 'encontro') { const a = M.s.auxiliar; a.preparo++; a.dia = diaN(M.s); if (L.pronto(M.s)) { porLideres(M); ev(M, 'auxiliarPronto'); } } if (id === 'mensagem') d.tema = K.sortearTema(M.s, M.r); // quem estuda já sabe do que a igreja precisa hoje
 
  const mais = id === 'convites' ? 0 : Math.min(livres(M), Math.max(1, Math.round(cabem(M) * .08))); for (let i = 0; i < mais; i++) d.vem.push([1000 + Math.floor(M.r() * 1e6), 0]); ev(M, 'tarefa', { id, mais, x: M.heroi.x, y: M.heroi.y });
  if (!pendentes(M).length && M.s.cultos) { ganha(M, TALENTO); M.s.hoje.preparo = true; M.s.preparos++; ev(M, 'preparado', { x: M.heroi.x, y: M.heroi.y }); }
}
function tarefas(M, dt) {
  const d = M.s.agenda, H = M.heroi; M.fazendo = null; if (d.fase !== 'convidar') return; for (const q of pendentes(M)) { const o = TAREFAS[q.id]; if (q.id === 'entrega' || (q.id === 'ensaio' && !temBanda(M))) continue; if (o.chao) { if (perto(H, ondeTarefa(q), 40)) { M.fazendo = q.id; if (M.parado > .1) adianta(M, q.id, dt); } } else if (q.id === 'arrumar') { if (!M.biblias.length) adianta(M, 'arrumar', 1); } else if (q.id === 'faxina') adianta(M, 'faxina', 0, Math.max(0, q.meta - M.s.sujo.length)); else if (['contas', 'compras'].includes(q.id)) continue; else if (q.id !== 'convites') adianta(M, q.id, 0, M.s.est[q.id]); else if (!livres(M)) adianta(M, 'convites', 0, q.meta); }
}
// alguém espera no jardim para conversar; depois de ouvido, vem ao culto
function porQuemEspera(M) { for (const p of M.gente.filter(p => p.estado === 'espera')) sumir(M, p); if (!pendentes(M).some(q => q.id === 'ouvir')) return; const o = TAREFAS.ouvir, p = nascer(M, o.x + 46, o.y - 8, false); p.estado = 'espera'; p.fixo = true; p.dir = 'esq'; falar(p, 'Pode me ouvir um pouco?', 5); }
const marca = M => { const q = LI.maisPerto(M, M.heroi); return q && { x: q[0], y: q[1] }; };
// a próxima tarefa e onde ela fica: a mesma para a seta e para a linha de tarefas. A falta vem primeiro; os convites ficam por último
export function proximaTarefa(M) {
  if (M.s.agenda.fase !== 'convidar') return null; const l = pendentes(M), computador = M.s.caixa > 0 || !podePedir(M) ? P.PONTOS.computador : null;
  const leva = M.heroi.caixa && M.s.agenda.tarefas.find(q => q.id === 'entrega'); if (M.heroi.caixa) return { q: leva || { id: 'entrega', meta: 1, v: 0 }, onde: fonte(M.heroi.caixa) }; // com a caixa nas mãos, primeiro o depósito dela
  const cedo = q => q.id === 'ensaio' && !temBanda(M); // o ensaio espera o louvor chegar
  for (const q of [...l.filter(q => q.id === 'escala'), ...l.filter(q => q.id !== 'escala' && q.id !== 'convites' && !cedo(q))]) {
    const f = q.id, onde = f === 'arrumar' ? biblias(M)[0] : f === 'faxina' ? marca(M) : f === 'contas' || f === 'compras' ? computador : f === 'entrega' ? (M.heroi.caixa ? fonte(M.heroi.caixa) : P.ENTREGA) : f !== 'cantina' && f !== 'loja' ? ondeTarefa(q) : M.heroi.maos === f ? (f === 'cantina' ? P.PONTOS.balcaoCafe : P.PONTOS.balcaoLoja) : ondeBuscar(M, f);
    if (onde) return { q, onde };
  }
  const q = l.find(q => q.id === 'convites') || l[0]; return q ? { q, onde: cedo(q) ? ondeTarefa(q) : passanteAlvo(M) } : null;
}
export function tarefaAlvo(M) { if (M.s.agenda.fase === 'semluz' && M.s.devendo && (M.s.caixa > 0 || !podePedir(M))) return P.PONTOS.computador; return proximaTarefa(M)?.onde || null; }
const passou = (M, p) => { M.s.hoje.passaram += p.filho ? 2 : 1; if (p.filho) M.s.hoje.criancas++; };
const ganha = (M, n) => { dar(M.s, n); M.s.hoje.talentos += n; };
const zerado = () => ({ convidados: 0, passaram: 0, naPorta: 0, doCulto: 0, criancas: 0, premios: 0, social: 0, cestas: 0, ouviu: 0, tarefas: 0, feitas: 0, membros: 0, lugares: 0, sentados: 0, emPe: 0, evento: '', novos: 0, dizimos: 0, ofertas: 0, cantina: 0, loja: 0, obras: 0, reposicao: 0, contas: 0, equipe: 0, sujo: 0, limpou: 0, gerPagou: 0, gerComprou: 0, dirigiu: '', rede: 0, igrejas: [], ajuda: 0, multa: 0, religar: 0, palavras: 0, talentos: 0 });
const receita = h => h.dizimos + h.ofertas + h.cantina + h.loja + h.ajuda;
// fim do domingo: quem passou pela igreja e o que entrou e saiu
// as contas do dia chegam no fechamento e são pagas no computador do escritório. Cada dia de atraso tem multa; no terceiro a luz é cortada
function fechar(M) { const s = M.s, h = s.hoje, antes = s.ontem, c = contas(M), escuro = s.agenda.fase === 'semluz'; if (escuro) { c.luz = c.manutencao = 0; s.corte = false; s.parados++; s.atraso = s.devendo ? 1 : 0; h.sentados = h.passaram = 0; h.lugares = lugares(M).length; } else if (s.devendo) { h.multa = Math.max(1, Math.round(s.devendo * ATRASO.multa)); if (++s.atraso >= ATRASO.corte) { s.corte = true; h.religar = Math.max(20, Math.round(contaDeHoje(M) * ATRASO.religar)); } } c.equipe = L.sustento(s); const total = c.aluguel + c.luz + c.manutencao + c.equipe + h.multa + h.religar; s.devendo += total; if (RE.quantas(s) > 1) { const o = RE.diaDasOutras(s); h.rede = o.total; h.igrejas = o.l; } if (!escuro) for (const o of Object.values(s.obras)) o.falta--; const obras = Object.entries(s.obras).map(([k, o]) => [COMPRAS[k].nome, o.falta, k]); if (obras.length) ev(M, 'obraAndou'); Object.assign(h, c, { devendo: s.devendo }); const conf = C.doDia(s, h, { dia: diaN(s), corte: s.corte, escuro }); ev(M, 'fechamento', { ...h, ...conf, andamento: obras, amanha: s.corte ? null : eventoDe(diaN(s) + 1), perdeu: s.corte ? eventoDe(diaN(s) + 1)?.nome : '', dia: diaN(s), escuro, atraso: s.atraso, corte: s.corte, receitas: receita(h), saldo: receita(h) + h.premios + h.rede - h.obras - h.reposicao - h.contas - h.social, antes: antes ? { passaram: antes.passaram, receitas: receita(antes) } : null, caixa: s.caixa, balcoes: s.pilhas.cantina + s.pilhas.loja, igreja: s.membros }); s.ontem = h; }
// quem vem por ter visto o culto pela internet: depende da confiança
const internet = M => (serve(M, 'aMidia') && M.s.confianca > 25 ? Math.ceil(cabem(M) * .09 * M.s.confianca / 100) : 0);
const convida = M => ['convidar', 'chegada'].includes(M.s.agenda.fase) && livres(M) > 0;
function novoDia(M) {
  let veio = 0; for (const f of ['cantina', 'loja']) { veio += M.s.chega[f]; M.s.caixas[f] += M.s.chega[f]; M.s.chega[f] = 0; } if (veio) ev(M, 'entrega', { n: veio });
  if (M.s.corte) { M.s.agenda = { fase: 'semluz', t: 0, vem: [], tarefas: [] }; M.s.hoje = zerado(); trocarTurno(M); gerenciar(M); ev(M, 'fase', { fase: 'semluz' }); return; }
  const s = M.s, n = lugares(M).length, dia = diaN(s) + 1, evento = s.cultos >= 5 ? eventoDe(dia) : null, falta = s.cultos ? E.virar(s, dia, M.r) : ''; s.agenda = { fase: 'convidar', t: 0, vem: [], tarefas: [], evento, falta }; trocarTurno(M);
  const cabe = Math.max(0, C.publico(s, cabem(M)) - internet(M)), vem = E.deFolga(s, falta, M.r).slice(0, Math.floor(cabe * .5)).map(p => [p.semente, 1]); for (let i = 0; i < s.membros && vem.length < cabe; i++) if (M.r() < .8) vem.push([200 + i, 1]); // quem é da igreja já vem; sobra lugar para convidados
  for (let i = 0; i < s.membros && vem.length < cabe; i++) if (M.r() < .08) vem.push([1000 + Math.floor(M.r() * 1e6), 0]); // alguns trazem um amigo
  s.hoje = zerado(); gerenciar(M); // o gerente resolve logo cedo
  const tarefas = [{ id: 'convites', v: 0, meta: s.cultos ? Math.max(2, Math.min(6, Math.round(n * .25))) : 5 }], poe = (id, meta = 1.5) => tarefas.length < 5 && tarefas.push({ id, v: 0, meta });
  if (s.cultos) { if (M.biblias.length && !serve(M, 'recepcao')) poe('arrumar', 1); poe('mensagem'); if (s.sujo.length >= LI.SUJO.incomoda && !s.faxina) poe('faxina', s.sujo.length); if (falta) tarefas.push({ id: 'escala', area: falta, v: 0, meta: 1.2 }); if (caixasFora(M).length) tarefas.push({ id: 'entrega', v: 0, meta: caixasFora(M).length }); if (s.devendo) poe('contas', 1); if (faltaComprar(M).length) poe('compras', 1); for (const [f, a] of [['cantina', 'aCantina'], ['loja', 'aLoja']]) if (M.tem.has(f) && !M.tem.has(a) && s.est[f] < ESTOQUE - 3) poe(f, ESTOQUE - 2); const l = ['cartaz', ...(s.cultos > 2 ? ['ouvir'] : []), ...(M.tem.has('musica') ? ['ensaio'] : [])]; l.forEach((_, i) => poe(l[(i + s.cultos) % l.length])); }
  if (evento) for (let i = 0; vem.length < cabe && i < 99; i++) vem.push([1000 + Math.floor(M.r() * 1e6), 0]); // o bairro foi chamado para o evento
  Object.assign(s.agenda, { vem, tarefas }); encontroDeHoje(M); s.hoje.evento = evento?.nome || ''; porQuemEspera(M); ev(M, 'fase', { fase: 'convidar' });
}
const NA_IGREJA = new Set(['fila', 'chegando', 'acomoda', 'sentado', 'levanta', 'gazo', 'volta', 'cantina', 'loja', 'lanche']);
const esvaziar = M => { for (const p of [...M.gente]) if (NA_IGREJA.has(p.estado)) { if (p.filho) sumir(M, p.filho); sumir(M, p); } }; // a noite passa: no dia seguinte ninguém ficou para trás
const naIgreja = M => M.gente.filter(p => NA_IGREJA.has(p.estado) && !p.crianca).length;
const dura = M => (M.s.agenda.fase === 'depois' ? 38 + Math.max(0, cabem(M) - 24) * .6 : DIA[M.s.agenda.fase].dura);
// quem já terminou o que queria pode encerrar o dia
export const podeEncerrar = M => !M.culto && (M.s.agenda.fase === 'depois' ? M.s.agenda.t > 8 : M.s.agenda.fase === 'semluz' && (!M.s.devendo || M.s.agenda.t >= DIA.semluz.dura));
export const tudoPronto = M => M.s.agenda.fase === 'depois' && podeEncerrar(M) && !naIgreja(M) && !M.gente.some(p => p.estado === 'ajudante' && !p.lider) && !limpando(M);
export function encerrarDia(M) { if (!podeEncerrar(M)) return false; for (const p of [...M.gente]) { if (p.estado === 'sentado' && p.liberado && !p.deu && M.r() < .6) M.s.ofertas += oferta(M, p); } if (M.s.faxina && M.s.agenda.fase === 'depois') while (M.s.sujo.length) LI.limpar(M, M.s.sujo[0]); /* a faxina termina antes de ir embora */ esvaziar(M); fechar(M); novoDia(M); return true; }
export function hora(M) { const d = M.s.agenda, q = DIA[d.fase], h = d.fase !== 'convidar' ? q.de + (q.ate - q.de) * Math.min(1, d.t / dura(M)) : d.t < ANTES_DA_EQUIPE ? q.de + (EQUIPE_AS - q.de) * d.t / ANTES_DA_EQUIPE : EQUIPE_AS + (q.ate - EQUIPE_AS) * Math.min(1, (d.t - ANTES_DA_EQUIPE) / (q.dura - ANTES_DA_EQUIPE)), m = Math.floor(h * 12 + 1e-6) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
// o que o relógio mostra: parte do dia e quantas pessoas
export function agenda(M) {
  const d = M.s.agenda, n = lugares(M).length, v = aCaminho(M), se = M.gente.filter(p => p.lugar && !p.crianca).length; if (d.fase === 'convidar') return { fase: d.fase, hora: hora(M), t: M.equipe && temBanda(M) ? 'O louvor está ensaiando' : M.equipe && M.gente.some(p => p.area && !p.lider) ? 'A equipe prepara o culto' : d.evento ? d.evento.nome : M.s.cultos ? `Dia ${diaN(M.s) + 1}: prepare o culto` : 'Hora de convidar', n: d.evento ? `Vêm ${v} para ${n} lugares` : `Vêm às 20h: ${v} de ${n}`, k: d.t / DIA.convidar.dura };
  if (d.fase === 'semluz') return { hora: hora(M), t: M.s.devendo ? 'Sem luz e sem culto hoje: pague as contas' : 'Contas pagas: encerre o dia', n: '', k: d.t / DIA.semluz.dura };
  if (d.fase === 'chegada') { const p = podeCulto(M); return { hora: hora(M), t: p === '' ? (se > n ? 'Suba ao púlpito' : 'Hora do culto: suba ao púlpito') : p === 'poucos' && !v && !M.filas.porta.length ? 'Convide mais gente na calçada' : 'O povo está chegando', n: se > n ? `${se} pessoas, ${se - n} em pé` : `Sentados: ${se} de ${n}`, k: d.t / DIA.chegada.dura }; }
  return { hora: hora(M), t: d.fase === 'culto' ? 'Culto' : tudoPronto(M) ? 'Tudo pronto: encerre o dia' : !naIgreja(M) && limpando(M) ? 'Hora da faxina' : M.tem.has('cantina') ? 'Hora da cantina e da conversa' : 'Hora da despedida', n: '', k: d.t / dura(M) };
}
function chegadas(M, dt) {
  const q = M.rel, s = M.s, d = s.agenda; for (const k of ['rua', 'membro', 'midia', 'carro', 'libera']) q[k] -= dt; const na = M.gente.filter(p => p.estado === 'passeio').length;
  if (q.rua < 0) { q.rua = (d.fase === 'convidar' ? 1.5 : 2.6) + M.r() * 1.6; q.rua /= RE.bairro(M.s).gente; if (na < (d.fase === 'convidar' ? 8 : 5)) passante(M); }
  const vem = ([semente, membro], x = (M.r() < .5 ? -1 : 1) * 580, y = 505) => { const p = nascer(M, x, y, !!membro, { semente }); entrarNaFila(M, p); return p; };
  for (const c of M.carros) { c.t += dt; if (c.fase === 'chega' && c.t > 3) { c.fase = 'parado'; c.t = 0; c.gente.forEach((g, k) => vem(g, P.VAGAS[c.vaga].x - 14 + k * 28, 474)); c.gente = []; } else if (c.fase === 'parado' && d.fase === 'depois' && c.t > 20 + c.vaga * 3) { c.fase = 'sai'; c.t = 0; } } M.carros = M.carros.filter(c => c.fase !== 'sai' || c.t < 3);
  if (M.culto) return; d.t += dt;
  if (d.fase === 'convidar') {
    if (serve(M, 'aMidia') && q.midia < 0) { q.midia = 9 + M.r() * 5; if (livres(M) > 0 && (d.midia = (d.midia || 0) + 1) <= internet(M)) d.vem.push([1000 + Math.floor(M.r() * 1e6), 0]); } // quem viu o culto pela internet
    if (!M.equipe && d.t >= ANTES_DA_EQUIPE) equipeChega(M); if (M.vindo.length && (M.relV -= dt) < 0) { M.relV = .3; M.gente.push(M.vindo.shift()); }
    if (!livres(M) && !M.vindo.length && !M.gente.some(p => p.estado === 'vaiServir') && !pendentes(M).some(q => q.id !== 'ensaio' || M.equipe)) d.t = M.equipe ? d.t + dt * 2 : Math.min(ANTES_DA_EQUIPE, d.t + dt * 3); // tudo pronto e todos os lugares prometidos: o tempo anda mais depressa
    if (!s.cultos && d.vem.length < 5) d.t = Math.min(d.t, DIA.convidar.dura * .8); // no primeiro dia, a hora espera os convites
    if (d.t >= DIA.convidar.dura) { d.fase = 'chegada'; d.t = 0; d.vem.sort(() => M.r() - .5); d.todos = d.vem.slice(); d.passo = Math.min(2.2, DIA.chegada.dura * .75 / Math.max(1, d.vem.length)); q.membro = 0; if (serve(M, 'recepcao')) M.biblias = []; ev(M, 'fase', { fase: 'chegada' }); }
  } else if (d.fase === 'chegada') {
    if (d.vem.length && q.membro < 0 && M.filas.porta.length < 9) { q.membro = d.passo || 1.5; const i = M.tem.has('estac') && d.vem.length > 1 && q.carro < 0 ? P.VAGAS.findIndex((a, k) => !M.carros.some(c => c.vaga === k)) : -1; if (i >= 0) { q.carro = 2.5; M.carros.push({ vaga: i, t: 0, cor: Math.floor(M.r() * 6), fase: 'chega', gente: d.vem.splice(0, 2) }); } else vem(d.vem.shift()); }
    if (!d.pronto && podeCulto(M) === '') { d.pronto = true; d.t = DIA.chegada.dura; ev(M, 'fase', { fase: 'pronto' }); }
  } else if (d.fase === 'semluz') return; else { equipeSai(M, dt);
  if ((M.conversa = (M.conversa ?? 4) - dt) < 0 && d.t < 60) { M.conversa = 4.5 + M.r() * 3; const l = M.gente.filter(p => ['lanche', 'gazo', 'cantina'].includes(p.estado) && !p.crianca && !(p.falaT > 0)); if (l.length) { const [x, ref] = CONVERSA[Math.floor(M.r() * CONVERSA.length)]; falar(l[Math.floor(M.r() * l.length)], `“${x}” ${ref}`, 4); } }
  }
}
function recepcao(M, dt) {
  const p = M.filas.porta[0], H = perto(M.heroi, P.PONTOS.recepcao, P.PONTOS.recepcao.r) || perto(M.heroi, { x: 0, y: 330 }, 44), aj = noPosto(M, 'recepcao'); M.naPorta = H;
  if (!p || !(chegou(p) || perto(p, P.FILAS.porta[0], 62)) || !(H || aj) || (M.culto && !aj)) { if (!p) M.recebe = 0; return; } const a = vaga(M); if (!a) { if (!p.cheio) { p.cheio = true; falar(p, 'Está cheio! Espero aqui.', 3); } return; }
  M.recebe += dt / ((H ? .42 : .8) * agil(M)); if (M.recebe < 1) return; M.recebe = 0; M.filas.porta.shift(); p.lugar = a; p.estado = 'chegando'; p.t = 0; ir(M, p, a.x, a.y - 27); M.s.recebidos++; M.s.hoje.naPorta++; passou(M, p); falar(p, ['Obrigado!', 'A paz!', 'Que bom estar aqui!', 'Amém!'][Math.floor(M.r() * 4)], 1.4); ev(M, 'recebeu', { x: p.x, y: p.y, heroi: H });
}

// ---- herói: recolher, carregar e pagar placas ----
export const abertas = M => Object.keys(COMPRAS).filter(k => { const c = COMPRAS[k]; return !M.tem.has(k) && !M.s.obras?.[k] && M.s.cultos >= (c.cultos || 0) && (c.depois || []).every(d => M.tem.has(d)); });
export const falta = (M, k) => COMPRAS[k].preco - (M.s.pago[k] || 0);
function heroi(M, dt, ent) {
  const H = M.heroi, s = M.s; if (M.culto) return; const m = Math.hypot(ent.x, ent.y), v = Math.min(1, m);
  if (m > .12) { H.x += ent.x / m * v * VEL.heroi * dt; H.y += ent.y / m * v * VEL.heroi * dt; H.fase += v * VEL.heroi * dt; H.anda = v; H.dir = Math.abs(ent.x) > Math.abs(ent.y) * 1.1 ? (ent.x > 0 ? 'dir' : 'esq') : ent.y > 0 ? 'baixo' : 'cima'; H.x = Math.max(-560, Math.min(560, H.x)); M.parado = 0; } else { H.anda = 0; M.parado += dt; }
  for (const k of Object.keys(P.PILHAS)) { const q = s.pilhas[k]; if (q > 0 && perto(H, P.PILHAS[k], 52)) { M.pegaT = (M.pegaT || 0) + dt; if (M.pegaT > .045) { M.pegaT = 0; const n = Math.min(q, Math.max(5, Math.ceil(q / 7))); s.pilhas[k] -= n; s.caixa += n; ev(M, 'nota', { ...P.PILHAS[k], v: n }); if (!s.pilhas[k]) ev(M, 'recolheu', P.PILHAS[k]); } } }
  // no salão, arruma-se: Bíblias deixadas nos bancos depois do culto. Arrumar todas é servir, e servir dá talento
  for (const q of M.s.sujo) if (perto(H, { x: q[0], y: q[1] }, 30)) { LI.limpar(M, q); ev(M, 'limpou', { x: q[0], y: q[1] }); break; }
  for (const b of biblias(M)) if (perto(H, b, 50)) { M.biblias.splice(M.biblias.indexOf(b), 1); s.arrumadas++; const fim = !M.biblias.length; if (fim) ganha(M, TALENTO); ev(M, 'arrumou', { x: b.x, y: b.y, fim }); break; }
  if (H.caixa) { if (perto(H, fonte(H.caixa), 50)) { const f = H.caixa; Object.assign(H, { caixa: null, maos: null, n: 0, pegaT: .5 }); guardar(M, f); ev(M, 'guardou', { ...fonte(f), f, resta: caixasFora(M).length }); } }
  else if (!H.maos && perto(H, P.ENTREGA, P.ENTREGA.r)) { const f = caixasFora(M)[0]; if (f) { Object.assign(H, { caixa: f, maos: 'caixa', n: 1 }); ev(M, 'pegou', { f, caixa: true }); } }
  H.pegaT -= dt; if (H.pegaT <= 0) for (const [f, fonte, b] of [['cantina', P.PONTOS.cafe, P.PONTOS.balcaoCafe], ['loja', P.PONTOS.estoque, P.PONTOS.balcaoLoja]]) { if (!M.tem.has(f)) continue;
    if (perto(H, fonte, fonte.r) && H.n < MAOS && s.dep[f] > 0 && (!H.maos || H.maos === f)) { H.maos = f; H.n++; s.dep[f]--; H.pegaT = .26; ev(M, 'pegou', { f }); }
    else if (H.maos === f && H.n && s.est[f] < ESTOQUE && Math.abs(H.x - b.x) < 106 && H.y > b.y - 54 && H.y < b.y + 50) { H.n--; s.est[f]++; H.pegaT = .12; if (!H.n) H.maos = null; ev(M, 'repos', { x: b.x, y: b.y, f }); } }
  // placa: parado em cima, o dinheiro vai saindo aos poucos
  if (!perto(H, P.PONTOS.computador, 60)) M.saiuPc = true; else if (M.saiuPc && M.parado > .15 && perto(H, P.PONTOS.computador, P.PONTOS.computador.r)) { M.saiuPc = false; ev(M, 'computador'); } if (M.parado < .1) M.avisouConta = M.naPlaca ? M.avisouConta : false;
  M.naPlaca = null; for (const k of abertas(M)) { const q = P.PLACAS[k]; if (Math.abs(H.x - q.x) > 36 || Math.abs(H.y - q.y) > 30) continue; M.naPlaca = k; if (M.parado < .22 || s.caixa <= 0) break; if (atrasado(M)) { if (!M.avisouConta) { M.avisouConta = true; ev(M, 'contaAtrasada'); } break; } M.placaT += dt; if (M.placaT < .05) break; M.placaT = 0; const n = Math.min(s.caixa, falta(M, k), Math.max(2, Math.ceil(COMPRAS[k].preco / 26))); s.caixa -= n; s.hoje.obras += n; s.pago[k] = (s.pago[k] || 0) + n; ev(M, 'paga', { x: q.x, y: q.y }); if (falta(M, k) <= 0) comprar(M, k); break; }
}
// sala, estacionamento e ampliação viram obra e abrem dias depois; o resto chega na hora
export function comprar(M, k) { const s = M.s; if (M.tem.has(k) || s.obras[k]) return; if (!PRAZO[k]) return concluir(M, k); s.obras[k] = { falta: PRAZO[k] }; delete s.pago[k]; refazer(M); ev(M, 'obra', { k, dias: PRAZO[k], ...P.PLACAS[k] }); }
export function concluir(M, k) {
  const s = M.s; if (M.tem.has(k)) return; delete s.obras[k]; M.tem.add(k); s.compras.push(k); delete s.pago[k]; todosAqui(M); refazer(M); if (AJUDANTES[k]) porAjudante(M, k); if (k !== 'kids' && BANDA.some(b => b.de === k)) porBanda(M); ev(M, 'comprou', { k, ...P.PLACAS[k] });
}

// ---- culto ----
export const podeCulto = M => (M.culto ? 'agora' : M.s.agenda.fase !== 'chegada' ? 'cedo' : sentados(M).length < MIN_CULTO ? 'poucos' : M.s.agenda.evento && sentados(M).filter(p => !p.lugar.pe).length >= lugares(M).length ? '' /* bancos cheios: quem falta entra durante o louvor */ : M.s.agenda.t < DIA.chegada.dura + 25 + Math.max(0, cabem(M) - 24) * .6 && (aCaminho(M) || M.gente.some(p => ['chegando', 'acomoda'].includes(p.estado)) || (M.filas.porta.length && vaga(M))) ? 'chegando' : '');
export function comecarCulto(M) { if (podeCulto(M)) return false; todosAqui(M); for (const p of M.gente) if (p.estado === 'vaiServir' && fixa(p)) Object.assign(p, { ...lugarDe(p), estado: 'ajudante', fixo: true, rota: null, vel: VEL.ajudante }); for (const p of [...M.filas.porta]) { const a = vaga(M); if (!a) break; sairDaFila(M, p); passou(M, p); Object.assign(p, { lugar: a, estado: 'chegando', t: 0 }); ir(M, p, a.x, a.y - 27); } if (M.s.agenda.evento) M.s.agenda.vem.splice(0).forEach(([semente, membro], i) => { const a = vaga(M); if (!a) return; const p = nascer(M, (i % 2 ? 24 : -24), 370 + Math.min(i, 9) * 17, !!membro, { semente }); passou(M, p); Object.assign(p, { lugar: a, estado: 'chegando', t: 0 }); ir(M, p, a.x, a.y - 27); }); M.s.agenda.fase = 'culto'; M.s.agenda.t = 0; const tf = M.s.cultos ? M.s.agenda.tarefas || [] : []; M.s.hoje.tarefas = tf.length; M.s.hoje.sujo = M.s.sujo.length; M.s.hoje.feitas = tf.filter(q => q.feita).length; const g = sentados(M); M.culto = { fase: 'louvor', cancao: K.proximaCancao(M.s), tema: M.s.agenda.tema || K.sortearTema(M.s, M.r), n: g.length, q: 0 }; M.culto.notas = K.notas(M.culto.cancao); Object.assign(M.heroi, { x: 0, y: P.PONTOS.pulpito.y + 10, dir: 'baixo', anda: 0 }); M.heroi.maos = null; M.heroi.caixa = null; M.heroi.n = 0; ev(M, 'culto'); return true; }
export function fimDoLouvor(M) { M.culto.q = K.notaDoLouvor(M.culto.notas); M.culto.fase = 'mensagem'; }
export function pregar(M, i) { const c = M.culto; if (c.res) return c.res; c.fase = 'palavra'; c.res = K.aprender(M.s, c.tema, i); M.s.hoje.doCulto = c.res.talentos || 0; return c.res; }
export function encerrar(M) {
  const c = M.culto, s = M.s, g = sentados(M); if (!c) return null; const q = c.q * .5 + (c.res?.ok ? .5 : .25), f = K.chanceDeVoltar(q, M.tem.has('kids')); let novos = 0, dizimos = 0, ofertas = s.ofertas;
  for (const p of g) { if (M.r() < (p.membro ? .85 : .6)) ofertas += oferta(M, p); if (p.membro && M.r() < .68) dizimos += 50 + Math.floor(M.r() * 50); p.cultuou = true; p.liberado = true; if (!p.membro && (M.r() < f * C.fica(s) * LI.afasta(s.hoje.sujo) * RE.bairro(s).fica || (!s.cultos && novos < 2))) { p.membro = true; p.semente = 200 + s.membros; s.membros++; novos++; p.novo = true; } }
  s.cultos++; s.maiorCulto = Math.max(s.maiorCulto, g.length); s.acolhidos += novos; if (c.res?.ok) s.certas++; if (g.length >= lugares(M).length * .9) s.cheios++; M.s.agenda = { fase: 'depois', t: 0, vem: [], evento: s.agenda.evento, falta: s.agenda.falta }; ev(M, 'fase', { fase: 'depois' }); M.rel.libera = 1; M.culto = null; if (c.auxiliar) { s.auxiliar.dirigiu = c.auxiliar.dia; s.auxiliar.cultos++; s.hoje.dirigiu = L.titulo(s); } else { M.heroi.y = P.PONTOS.pulpito.y + 6; M.heroi.x = 0; } M.saiuPulpito = false; s.ofertas = 0; s.caixa += dizimos + ofertas;
  const ordem = P.BANCOS.map((b, i) => i).filter(i => i < 2 || M.tem.has('banco' + (i + 1))).sort(() => M.r() - .5).slice(0, Math.min(5, 1 + Math.ceil(g.length / 4))); M.biblias = ordem.map(i => { const a = P.ASSENTOS[i * 3 + 2]; return { a, x: a.x, y: a.y + 2 }; }); M.guarda = 45; M.noPulpito = false; LI.sujar(M, g.length); M.relV = 3; porFaxina(M);
  const r = { pessoas: g.length, dizimos, ofertas, novos, talentos: c.res?.talentos || 0, palavras: c.res?.novas || 0 }; Object.assign(s.hoje, { sentados: g.length, emPe: g.filter(p => p.lugar?.pe).length, lugares: lugares(M).length, membros: g.filter(p => p.membro && !p.novo).length, novos, dizimos, ofertas, palavras: r.palavras, talentos: s.hoje.talentos + r.talentos }); ev(M, 'fimCulto', r); return r;
}

// ---- missões ----
export const atual = s => MISSOES[s.missao] || jornada(s.missao - MISSOES.length);
export const missao = M => { const m = missaoBase(M); return m && { ...m, t: local(M.s, m.t) }; };
function missaoBase(M) { const s = M.s, m = atual(s); if (m.etapa) { if (s.base?.n !== s.missao) s.base = { n: s.missao, v: s[m.conta] }; const v = Math.min(m.meta, s[m.conta] - s.base.v); return { ...m, v, de: m.meta, falta: 0 }; } const v = m.compra ? +M.tem.has(m.compra) : m.bancos ? bancos(M) : Math.min(m.meta, M.s[m.conta]); const k = m.compra || (m.bancos && proximoBanco(M)); return { ...m, v, de: m.meta || m.bancos || 1, k, obra: M.s.obras[k]?.falta || 0, falta: k && !M.tem.has(k) && !M.s.obras[k] ? Math.max(0, falta(M, k) - M.s.caixa) : 0 }; }
const proximoBanco = M => Object.keys(COMPRAS).find(k => k.startsWith('banco') && !M.tem.has(k));
function missoes(M) { const m = missao(M); if (!m || M.culto || m.v < m.de) return; M.s.caixa += m.premio; M.s.hoje.premios += m.premio; if (m.etapa) ganha(M, TALENTO * 2); M.s.missao++; ev(M, 'missao', m); if (m.festa) ev(M, 'festa'); }
// para onde a seta aponta
export function alvo(M) { if (M.heroi.caixa && !M.culto) return fonte(M.heroi.caixa); if (!M.culto && M.s.agenda.fase === 'chegada' && M.filas.porta.length && !serve(M, 'recepcao') && podeCulto(M)) return P.PONTOS.recepcao; const a = alvoDaMissao(M); return M.culto || (a && Object.values(P.PLACAS).includes(a)) || !M.s.cultos ? a : tarefaAlvo(M) || a; }
function alvoDaMissao(M) {
  const m = missao(M), s = M.s, H = M.heroi; if (!m || M.culto) return null; if (m.compra || m.bancos) { const k = m.compra || abertas(M).find(k => k.startsWith('banco')); if (k && abertas(M).includes(k)) { if (s.caixa >= falta(M, k)) return P.PLACAS[k]; } return biblias(M)[0] ? biblias(M)[0] : s.pilhas.cantina > 30 ? P.PILHAS.cantina : s.pilhas.loja > 40 ? P.PILHAS.loja : podeCulto(M) === '' ? P.PONTOS.pulpito : M.filas.porta.length && !serve(M, 'recepcao') ? P.PONTOS.recepcao : passanteAlvo(M); }
  if (m.alvo === 'computador') return cestas(M).hoje ? null : P.PONTOS.computador; if (m.alvo === 'passante') return passanteAlvo(M); if (m.alvo === 'recepcao') return M.filas.porta.length ? P.PONTOS.recepcao : passanteAlvo(M); if (m.alvo === 'biblia' && biblias(M)[0]) return biblias(M)[0];
  if (m.alvo === 'pulpito' || m.alvo === 'biblia') return !podeCulto(M) && (m.conta !== 'maiorCulto' || sentados(M).length >= m.meta) ? P.PONTOS.pulpito : M.filas.porta.length && !serve(M, 'recepcao') ? P.PONTOS.recepcao : !convida(M) ? null : passanteAlvo(M);
  if (m.alvo === 'cafe') return H.maos === 'cantina' ? P.PONTOS.balcaoCafe : s.est.cantina > 4 ? null : ondeBuscar(M, 'cantina'); if (m.alvo === 'estoque') return H.maos === 'loja' ? P.PONTOS.balcaoLoja : s.est.loja > 3 ? null : ondeBuscar(M, 'loja'); return null;
}
function passanteAlvo(M) { if (!convida(M)) return null; let b = null, d = 1e9; for (const p of M.gente) if (p.estado === 'passeio' && !p.recusou) { const q = Math.hypot(p.x - M.heroi.x, p.y - M.heroi.y); if (q < d) { d = q; b = p; } } return b && { x: b.x, y: b.y - 58 }; }

// ---- movimento: ninguém entra em ninguém ----
const PARADOS = new Set(['sentado', 'acomoda', 'levanta', 'ajeita']);
function mover(M, dt) {
  const G = M.gente; for (const p of G) { p.anda = 0; if (p.passa > 0) p.passa -= dt; /* espremido entre pessoas: passa por um instante */ if (PARADOS.has(p.estado) || p.fixo || p.parou || !p.rota?.length) continue; const q = p.rota[0], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), v = p.vel * dt, ult = p.rota.length === 1;
    if (d < (ult ? 3 : 9) || (ult && d < 16 && p.preso > .5)) { p.rota.shift(); continue; } const a = Math.min(1, d / v); p.x += dx / d * v * a; p.y += dy / d * v * a; p.fase += v; p.anda = 1; p.dir = Math.abs(dx) > Math.abs(dy) * 1.15 ? (dx > 0 ? 'dir' : 'esq') : dy > 0 ? 'baixo' : 'cima';
    p.menor = Math.min(p.menor ?? 1e9, d); if (p.ultQ !== q) { p.ultQ = q; p.menor = d; p.preso = 0; } else if (d <= p.menor + .01) p.preso = Math.max(0, p.preso - dt); else p.preso += dt; p.trava = (p.trava || 0) + dt; if (p.trava > 1.2) { const an = Math.hypot(p.x - (p.ux ?? 1e9), p.y - (p.uy ?? 1e9)); p.ux = p.x; p.uy = p.y; p.trava = 0; if (p.alvo && (an < 12 || !P.avista(M.grade, p, p.rota[0]))) { // empurrado para longe do caminho, ou sem sair do lugar: escolhe outro caminho dali
        if (an < 12) { p.emperra = (p.emperra || 0) + 1; if (p.emperra > 1) { P.solta(M.grade, p); p.passa = 1.4; p.emperra = 0; } } const l = { x: p.x + (M.r() - .5) * 60, y: p.y + (M.r() - .5) * 60 }, c = an < 12 && P.avista(M.grade, p, l) ? l : p; p.rota = [...(c === l ? [l] : []), ...(P.caminho(M.grade, c.x, c.y, p.alvo.x, p.alvo.y) || [])]; } else p.emperra = 0; } }
  const T = [M.heroi, ...G]; for (let v = 0; v < 2; v++) { for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (a.passa > 0 || b.passa > 0) continue; const dx = b.x - a.x, dy = (b.y - a.y) * FUNDO, r = a.r + b.r; if (Math.abs(dx) > r || Math.abs(dy) > r) continue; const d2 = dx * dx + dy * dy; if (d2 >= r * r) continue; const fa = a.fixo || PARADOS.has(a.estado) || (a.heroi && (M.culto || !b.fixo && !PARADOS.has(b.estado))), fb = b.fixo || PARADOS.has(b.estado); if (fa && fb) continue;
      const d = Math.sqrt(d2) || .01, e = r - d, nx = d2 ? dx / d : 1, ny = dy / d, g = a.anda && b.anda !== undefined ? .5 : .28, pa = fa ? 0 : fb ? 1 : .5; // desvia sempre pela direita, para não travar de frente
      a.x -= (nx + ny * g) * e * pa; a.y -= (ny - nx * g) * e * pa / FUNDO; b.x += (nx + ny * g) * e * (1 - pa); b.y += (ny - nx * g) * e * (1 - pa) / FUNDO; }
    for (const p of T) if (!PARADOS.has(p.estado)) P.desgruda(M.solidos, p, p.crianca ? 9 : MURO); }
}

export function passo(M, dt, ent = { x: 0, y: 0 }) {
  if (M.culto) M.s.agenda.t += dt; if (M.biblias.length && noPosto(M, 'recepcao') && !M.culto && (M.guarda -= dt) < 0) M.biblias = []; // se ninguém arrumar, a Cida guarda
  dtAtual = dt; M.t += dt; M.s.tempo += dt; if (!M.culto) for (const k of Object.keys(M.s.obras)) if (M.s.obras[k].falta <= 0) concluir(M, k); heroi(M, dt, ent); if (M.s.gerente && (M.relG = (M.relG || 0) - dt) < 0) { M.relG = 5; gerenciar(M); } tarefas(M, dt); chegadas(M, dt); recepcao(M, dt); pessoas(M, dt); mover(M, dt); missoes(M);
  // púlpito: parar um instante no círculo começa o culto
  const H = M.heroi, no = perto(H, P.PONTOS.pulpito, P.PONTOS.pulpito.r + 4); if (!no) M.saiuPulpito = true; M.noPulpito = no && M.saiuPulpito !== false; M.sobe = M.noPulpito && !M.culto && !podeCulto(M) && M.parado > .1 ? (M.sobe || 0) + dt / .6 : 0;
}

// ---- jogo fechado: quem serve na cantina e na lojinha continua, por até 12 horas. A primeira hora rende mais ----
export const HORAS_FORA = 12;
export function enquantoFora(s, agora = Date.now()) {
  const min = s.visto ? Math.max(0, Math.min(HORAS_FORA * 60, (agora - s.visto) / 60000)) : 0; s.visto = agora; if (min < 2) return null; const t = Math.min(min, 60) + Math.max(0, min - 60) * .2, tem = k => s.compras.includes(k);
  const cantina = tem('aCantina') ? Math.floor(t * (tem('bolo') ? 3 : 2)) : 0, loja = tem('aLoja') ? Math.floor(t * 4) : 0; s.caixa += cantina + loja; return { min: Math.round(min), cantina, loja, total: cantina + loja };
}
export function vestir(s, id) { const r = ROUPAS[id] || BONES[id]; if (!s.roupas.includes(id)) { if (s.talentos < r.talentos) return `Faltam ${r.talentos - s.talentos} talentos.`; s.talentos -= r.talentos; s.roupas.push(id); } if (BONES[id]) { if (s.ap.bone === id) delete s.ap.bone; else s.ap.bone = id; } else s.ap.roupa = id; return ''; }
// jogo salvo: confere e completa; o que vier estragado é ignorado
export function abrir(txt) { try { const d = JSON.parse(txt); if (!d || d.v !== 1) return null; const b = novoJogo(), s = { ...b, ...d, ap: { ...b.ap, ...d.ap }, usam: d.usam && typeof d.usam === 'object' ? d.usam : {}, pilhas: { ...b.pilhas, ...d.pilhas }, est: { ...b.est, ...d.est }, dep: { ...b.dep, ...d.dep }, chega: { ...b.chega, ...d.chega }, caixas: { ...b.caixas, ...d.caixas } }; for (const k of ['chega', 'caixas']) for (const f of ['cantina', 'loja']) if (!(s[k][f] >= 0 && s[k][f] <= DEPOSITO / CAIXA)) s[k][f] = 0; s.compras = s.compras.filter(k => COMPRAS[k]); s.obras = Object.fromEntries(Object.entries(d.obras && typeof d.obras === 'object' ? d.obras : {}).filter(([k, o]) => PRAZO[k] && o && o.falta >= 0 && o.falta <= PRAZO[k])); if (!s.vez || typeof s.vez !== 'object') s.vez = {}; L.confere(s); LI.confere(s); RE.confere(s); if (!(s.confianca >= 0 && s.confianca <= 100)) s.confianca = 100; if (d.confianca === undefined) s.social = Math.max(s.social, diaN(s) - 1); if (d.cheios === undefined && s.missao > FIM_DO_SALAO) s.missao = FIM_DO_SALAO; if (!ROUPAS[s.ap.roupa]) s.ap.roupa = 'camisa'; if (!BONES[s.ap.bone]) delete s.ap.bone; for (const k of b.roupas) if (!s.roupas.includes(k)) s.roupas.push(k); return s; } catch { return null; } }
