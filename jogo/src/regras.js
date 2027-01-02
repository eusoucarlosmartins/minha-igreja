// Regras puras do jogo: sem tela e sem 3D, para poder testar no Node.
import { ITENS, ESPACOS, META_FINAL, LUZ, QUALIDADES, AREAS, NOMES, NOTA_BOA, CULTOS, IMPREVISTOS, TEMAS, CRESCER } from './dados.js';
import { venderNoCulto } from './lojinha.js';
import { tardeDaEquipe } from './cantina.js';
import * as PA from './pastores.js';
import * as TA from './talentos.js';
import * as EC from './economia.js';
import { mesDe, fechaMes, primeiroDo, esperar } from './calendario.js';

const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const arred = (v, r) => Math.floor(v) + (r() < v - Math.floor(v) ? 1 : 0);

// campos criados depois da primeira versão: jogos salvos antigos continuam valendo
export function completar(s) { Object.assign(s, { ultimaVez: s.ultimaVez || {}, seguidos: s.seguidos || { tipo: '', n: 0 }, noivos: s.noivos || null, vistos: s.vistos || [], ultImprevisto: s.ultImprevisto || '', cantina: s.cantina || null, bairro: s.bairro || null, lojinha: s.lojinha || null, tocadas: s.tocadas || [], marca: s.marca || null, ambiente: s.ambiente || 'classico', ampliado: s.ampliado || 0, moderno: s.moderno || 0, estacionamento: s.estacionamento || 0, talentos: s.talentos || 0, aprendidas: s.aprendidas || [], convidados: s.convidados ?? (s.cultos > 0 ? 6 : 0), campanha: s.campanha || 0, bazar: s.bazar || 0 }); EC.converter(s); if (arrumarBanda(s)) s.avisoBanda = true; return s; }

export function novoJogo(igreja = 'Casa Cheia', personagem = 0, r = Math.random) {
  const itens = [];
  for (const z of [-1.5, -.6]) for (const x of [-2, -1.25, 1.25]) itens.push({ t: 'plastica', x, z, r: 0 });
  const s = completar({ v: 3, economia: EC.ECONOMIA, igreja, personagem, semana: 1, caixa: 2000, membros: 4, comunhao: 50, confianca: 50, cansaco: 15,
    acoes: 2, convites: 0, preparo: false, itens, roupas: ['camisa'], roupa: 'camisa', cultos: 0, espaco: 'sala', proprio: false, historico: [], pessoas: [], proxId: 1 });
  chegaPessoa(s, r, 'instrumento'); chegaPessoa(s, r, 'carisma');
  return s;
}

// ---- equipe ----
const sorte = (a, r) => a[Math.floor(r() * a.length)];
// Cada pessoa tem uma qualidade forte, uma boa e as outras variam (1 a 10).
export function chegaPessoa(s, r = Math.random, forte) {
  const mulher = r() < .55, chaves = Object.keys(QUALIDADES), q = {};
  const usados = s.pessoas.map(p => p.nome), livres = NOMES[mulher ? 'm' : 'h'].filter(n => !usados.includes(n));
  forte ||= sorte(chaves.filter(k => k !== 'folego'), r);
  const boa = sorte(chaves.filter(k => k !== forte), r);
  for (const k of chaves) q[k] = k === forte ? 8 + Math.floor(r() * 3) : k === boa ? 6 + Math.floor(r() * 2) : 1 + Math.floor(r() * 5);
  const p = { id: s.proxId++, nome: livres.length ? sorte(livres, r) : sorte(NOMES[mulher ? 'm' : 'h'], r) + ' ' + s.proxId, mulher, semente: Math.floor(r() * 1e6) + 1, q, serve: false, area: null, energia: 100, batizado: s.cultos === 0 };
  s.pessoas.push(p); return p;
}
export const vagasArea = (s, area) => (s.espaco === 'sala' ? 2 : 3) + (area === 'louvor' ? 1 : 0); // no louvor cabe a banda
export const naArea = (s, a) => s.pessoas.filter(p => p.area === a);
export const notaNa = (p, a) => Math.max(...AREAS[a].pede.map(k => p.q[k]));
// 10 pontos de nota valem 5 de força
export const forcaArea = (s, a) => naArea(s, a).reduce((n, p) => n + notaNa(p, a) / 2 * (p.energia < 30 ? .5 : 1), 0);

export function convidarParaServir(s, id) {
  const p = s.pessoas.find(x => x.id === id);
  if (!p || p.serve) return 'Essa pessoa já serve.';
  if (s.acoes < 1) return 'Sem tempo nesta semana. Faça o culto.';
  if (s.cansaco >= PA.CHEIO) return 'Cansaço alto demais. Descanse primeiro.';
  s.acoes--; p.serve = true; return '';
}
export function escalar(s, id, area) {
  const p = s.pessoas.find(x => x.id === id);
  if (!p?.serve) return 'Convide a pessoa primeiro.'; if (p.pastor) return `${PA.titulo(p)} ${p.nome} cuida dos cultos.`;
  if (area && area !== p.area) {
    if (p.energia < 30) return `${p.nome} precisa descansar antes de voltar.`;
    if (naArea(s, area).length >= vagasArea(s, area)) return `${AREAS[area].nome} já está com a equipe completa.`;
  }
  p.area = area || null; return '';
}

// crescimento: projetos pedem membros; obras do mesmo imóvel são feitas na ordem
export const temItem = (s, t) => s.itens.some(i => i.t === t);
export function feita(s, c) {
  if (c.rua) return s.convidados >= c.rua; if (c.cantina) return !!s.cantina; if (c.item) return temItem(s, c.item); if (c.muda) return s.espaco !== 'sala';
  if (c.estacionamento) return s.estacionamento >= c.estacionamento;
  return c.em === s.espaco ? (c.amplia ? s.ampliado >= c.amplia : s.moderno >= c.moderno) : c.em === 'sala';
}
export const etapaSeguinte = s => CRESCER.find(c => !feita(s, c)) || null;
// devolve o motivo quando ainda não dá
export function podeEtapa(s, c) {
  if (feita(s, c)) return 'Pronto.'; if (s.membros < c.membros && !(c.muda && temChave(s))) return `Precisa de ${c.membros} membros.`;
  if (c.rua) return ''; if (c.muda) return podeOcupar(s, 'salao', 'alugar');
  if ((c.em && c.em !== s.espaco) || (c.grande && s.espaco === 'sala')) return 'Só no salão.';
  if (c.em && CRESCER.find(o => o.em === c.em && !feita(s, o)) !== c) return 'Faça a obra anterior primeiro.';
  if (c.cantina && !s.cultos) return 'Faça o primeiro culto antes.';
  return s.caixa < c.preco ? 'Falta dinheiro em caixa.' : '';
}
export const podeProjeto = (s, t) => { const c = CRESCER.find(c => c.item === t); return c ? podeEtapa(s, c) : ''; };
// paga e faz a obra. Loja, Kids, mídia, cantina e mudança têm o próprio caminho
export function crescer(s, c) {
  if (!c?.em) return 'Essa etapa é feita em outro lugar.'; const e = podeEtapa(s, c); if (e) return e; const antes = planta(s).z; s.caixa -= c.preco;
  if (c.moderno) { s.moderno = c.moderno; s.ambiente = 'moderno'; } else if (c.estacionamento) s.estacionamento = c.estacionamento; else { s.ampliado = c.amplia; reposiciona(s, planta(s).z - antes); } return '';
}
export function trocarAmbiente(s) { if (s.moderno) s.ambiente = s.ambiente === 'moderno' ? 'classico' : 'moderno'; }
// a arrumação acompanha o altar; loja, Kids e mídia voltam a encostar na parede quando há lugar
function reposiciona(s, dz) { s.itens.forEach(i => { i.z -= dz; }); for (const b of s.itens.filter(i => ITENS[i.t].unico)) { s.itens.splice(s.itens.indexOf(b), 1); s.itens.push(acharVaga(s, b.t) || b); } }
// a banda do culto: quem toca bem assume os melhores instrumentos; sobrando gente, alguém vai ao microfone;
// quem ainda está aprendendo pega o instrumento que ficou livre. Nada fica parado se há gente no louvor
export function banda(s, fora = null) {
  const inst = s.itens.filter(i => ITENS[i.t].instrumento).sort((a, b) => ITENS[b.t].louvor - ITENS[a.t].louvor), mics = s.itens.filter(i => i.t === 'microfone');
  const g = naArea(s, 'louvor').filter(p => p !== fora).sort((a, b) => b.q.instrumento - a.q.instrumento), bons = g.filter(p => p.q.instrumento >= NOTA_BOA).slice(0, inst.length);
  const resto = g.filter(p => !bons.includes(p)), cantam = mics.length && resto.length ? resto.splice(resto.indexOf(resto.reduce((a, b) => (b.q.canto > a.q.canto ? b : a))), 1) : [];
  const tocam = [...bons, ...resto.splice(0, inst.length - bons.length)].map((p, i) => ({ p, item: inst[i], bom: p.q.instrumento >= NOTA_BOA })); cantam.push(...resto);
  return { tocam, cantam: cantam.map((p, i) => ({ p, item: mics[i] || null })), livres: inst.slice(tocam.length), mics: mics.slice(cantam.length) };
}
export const APRENDIZ = .6; // parte do instrumento que rende com quem está aprendendo
export function totais(s) {
  const t = { lugares: 0, louvor: 0, conforto: 0, acolhida: 0, instrumentos: 0 };
  for (const c of CRESCER) if (feita(s, c)) { t.louvor += c.louvor || 0; t.conforto += c.conforto || 0; }
  for (const i of s.itens) {
    const d = ITENS[i.t];
    t.lugares += d.lugar || 0; if (!d.instrumento) t.louvor += d.louvor || 0; t.conforto += d.conforto || 0;
    t.acolhida += d.acolhida || 0; t.instrumentos += d.instrumento ? 1 : 0;
  }
  // instrumento só rende tudo com alguém do louvor que toque bem
  const b = banda(s); t.musicos = b.tocam.length;
  for (const x of b.tocam) t.louvor += ITENS[x.item.t].louvor * (x.bom ? 1 : APRENDIZ); for (const i of b.livres) t.louvor += ITENS[i.t].louvor * .3;
  t.louvor = Math.round(t.louvor + forcaArea(s, 'louvor') * 2.5 + forcaArea(s, 'midia') * 1.5);
  return t;
}

// Trabalho da semana. Cada ação gasta uma das duas disponíveis.
export const ACOES = {
  preparar: { nome: 'Preparar a mensagem', efeito: 'Tira uma opção errada na hora de pregar', pode: s => !s.preparo, faz: s => { s.preparo = true; s.cansaco += 2; } },
  convidar: { nome: 'Convidar o bairro', efeito: 'Traz mais visitantes ao próximo culto', faz: s => { s.convites++; s.convidados += 4; s.cansaco += 4; } },
  visitar:  { nome: 'Visitar famílias', efeito: 'Comunhão +8', faz: s => { s.comunhao += 8; s.cansaco += 3; } },
  cestas:   { nome: 'Montar cestas básicas', efeito: 'Confiança +12, custa R$ 270', custo: 270, faz: s => { s.confianca += 12; s.comunhao += 2; s.cansaco += 3; } },
  bazar:    { nome: 'Fazer um bazar', efeito: s => `Arrecada R$ ${EC.bazar(s).toLocaleString('pt-BR')}`, pode: s => !faltaBazar(s), porque: faltaBazar, faz: s => { s.caixa += EC.bazar(s); s.bazar = s.semana; s.cansaco += 7; } },
  campanha: { nome: 'Mostrar o projeto da obra', efeito: 'Neste domingo, quem quiser oferta também para a obra', pode: s => !faltaCampanha(s), porque: faltaCampanha, faz: s => { s.campanha = s.semana; s.cansaco += 3; } },
  descansar:{ nome: 'Descansar com a família', efeito: 'Cansaço −40', faz: s => { s.cansaco -= 40; } },
};

// um bazar a cada duas semanas; com o caixa negativo ele fica sempre disponível
function faltaBazar(s) { const n = s.bazar && s.caixa >= 0 ? s.bazar + 2 - s.semana : 0; return n > 0 ? `${esperar(n)}. O povo precisa juntar mais coisas.` : ''; }
// a campanha pede uma obra à espera e só volta três meses depois, para não cansar o povo
export const obraDaVez = s => CRESCER.find(c => (c.em === s.espaco || (c.grande && s.espaco !== 'sala')) && !feita(s, c) && s.membros >= c.membros) || null;
function faltaCampanha(s) { const n = s.campanha ? s.campanha + 12 - s.semana : 0; return s.campanha === s.semana ? 'Já está feito.' : n > 0 ? `${esperar(n)}, para não cansar o povo.` : obraDaVez(s) ? '' : 'Nenhuma obra esperando por agora.'; }
export const efeitoDe = (s, id) => (typeof ACOES[id].efeito === 'function' ? ACOES[id].efeito(s) : ACOES[id].efeito);

export function podeAgir(s, id) {
  const a = ACOES[id];
  if (s.acoes < 1) return 'Sem tempo nesta semana. Faça o culto.';
  if (a.custo && s.caixa < a.custo) return 'Falta dinheiro em caixa.';
  if (a.pode && !a.pode(s)) return a.porque?.(s) || 'Já está feito.';
  if (s.cansaco >= 85 && id !== 'descansar') return 'Cansaço alto demais. Descanse primeiro.';
  return '';
}

export function agir(s, id) {
  const erro = podeAgir(s, id);
  if (erro) return erro;
  s.acoes--; s.caixa -= ACOES[id].custo || 0;
  ACOES[id].faz(s); normaliza(s);
  return '';
}

// quanto mais alta a barra, menos ela sobe num culto e mais cuidado pede para não cair
export const cuidado = (v, d) => (d > 0 ? d * Math.min(1, (115 - v) / 55) : d) - Math.max(0, v - 60) * .2;
export function normaliza(s) { for (const k of ['comunhao', 'confianca', 'cansaco']) s[k] = Math.round(lim(s[k])); }

// ---- qual culto fazer ----
export const paraBatizar = s => s.pessoas.filter(p => p.batizado === false);
export function podeCulto(s, tipo) {
  const c = CULTOS[tipo], falta = c.espera && s.ultimaVez[tipo] ? s.ultimaVez[tipo] + c.espera - s.semana : 0;
  if (falta > 0) return esperar(falta) + '.';
  if (c.mensal && s.ultimaVez[tipo] && mesDe(s.ultimaVez[tipo]) === mesDe(s.semana)) return `Já houve ${c.nome} neste mês.`;
  if (c.dia && s.acoes < 1) return 'Usa uma tarefa da semana. As desta já acabaram.';
  if (tipo === 'jovens' && !naArea(s, 'louvor').length) return 'Precisa de alguém no louvor.';
  if (tipo === 'ceia' && s.semana < primeiroDo(2)) return 'Disponível a partir do mês 2.';
  if (tipo === 'batismo' && paraBatizar(s).length < 2) return `Precisa de 2 pessoas esperando. Hoje: ${paraBatizar(s).length}.`;
  if (tipo === 'consagracao' && !PA.pronto(s)) return 'Prepare alguém na tela Equipe.';
  if (tipo === 'casamento' && !s.noivos) return 'Nenhum casal marcou data.';
  return '';
}
// rodízio do louvor: primeiro as que nunca tocaram, depois as que tocaram há mais tempo; em empate, a que combina com o culto
export function rodizio(s, cancoes, estilo) { const ordem = id => s.tocadas.lastIndexOf(id); return Object.keys(cancoes).sort((a, b) => ordem(a) - ordem(b) || (cancoes[b].estilo === estilo) - (cancoes[a].estilo === estilo)); }
export function tocou(s, id) { s.tocadas = [...s.tocadas.filter(x => x !== id), id]; }
// temas diferentes dos últimos vistos
export function sortearTemas(s, tipo, r = Math.random) {
  const n = CULTOS[tipo].temas || 0, jovem = tipo === 'jovens';
  let op = TEMAS.map((t, i) => i).filter(i => !!TEMAS[i].jovem === jovem && !s.vistos.includes(i));
  if (op.length < n) op = TEMAS.map((t, i) => i).filter(i => !!TEMAS[i].jovem === jovem);
  const sai = []; while (sai.length < n) sai.push(op.splice(Math.floor(r() * op.length), 1)[0]);
  s.vistos = [...s.vistos, ...sai].slice(-9);
  return sai.map(i => TEMAS[i]);
}
export function sortearImprevisto(s, r = Math.random) {
  if (!s.cultos || r() > .45) return null;
  const op = IMPREVISTOS.filter(i => i.id !== s.ultImprevisto), i = op[Math.floor(r() * op.length)];
  s.ultImprevisto = i.id; return i;
}

export function chamarPovo(s, r = Math.random, tipo = 'celebracao') {
  const t = totais(s);
  const regulares = Math.max(1, Math.min(s.membros, arred(s.membros * (.72 + s.comunhao / 350), r)));
  const visitantes = arred(.8 + (CULTOS[tipo].dia ? 0 : s.convites * 2) + s.confianca / 100 + forcaArea(s, 'midia') * .12 + (temItem(s, 'midia') ? 1 : 0) + (s.estacionamento > 1 ? .7 : 0) + (CULTOS[tipo].visitas || 0), r);
  const musicos = Math.min(t.musicos, Math.max(0, regulares - 1));
  const emPe = Math.max(musicos, Math.min(s.pessoas.filter(p => ['louvor', 'recepcao', 'midia'].includes(p.area)).length, regulares - 1)); // quem serve em pé não ocupa cadeira
  const vagas = t.lugares + emPe;
  const reg = Math.min(regulares, vagas), vis = Math.min(visitantes, vagas - reg);
  return { tipo, regulares: reg, visitantes: Math.max(0, vis), musicos: Math.min(musicos, reg), emPe: Math.min(emPe, reg), semLugar: regulares + visitantes - reg - vis };
}

export const contasDe = s => EC.contasDoMes(s, totais(s).louvor, forcaArea(s, 'gestao'));
export const janelaDoRitmo = s => .17 + Math.min(.13, totais(s).louvor * .0012);

const FICA = .5; // de quem gostou da visita, metade decide ficar já naquele domingo
export const ROTINA = 6; // seis domingos iguais seguidos esfriam
// quanto entrou e saiu em um mês, somando os cultos dele. Registros antigos não tinham essa divisão
export function doMes(s, mes) { const l = s.historico.filter(h => mesDe(h.semana) === mes && h.dizimos !== undefined); return l.length ? l.reduce((t, h) => { for (const k of Object.keys(t)) t[k] += h[k] || 0; return t; }, { dizimos: 0, ofertas: 0, vendas: 0, contas: 0 }) : null; }
// notas de 0 a 1 para as partes que o culto tem; n.imprevisto é opcional
// Cultos com "dia" acontecem no meio da semana: gastam uma tarefa e não passam o domingo
export function fecharCulto(s, povo, n, r = Math.random) {
  const t = totais(s), presentes = povo.regulares + povo.visitantes;
  const C = CULTOS[povo.tipo || 'celebracao'], extra = !!C.dia, fecha = !extra && fechaMes(s.semana);
  const tarde = extra ? { v: 0 } : tardeDaEquipe(s); // entra antes das contas
  const acolhida = lim(n.acolhida + (1 - n.acolhida) * Math.min(.9, forcaArea(s, 'recepcao') * .13) + t.acolhida / 100, 0, 1);
  const louvor = lim(n.louvor * .8 + Math.min(.3, t.louvor / 300), 0, 1);
  const notas = { acolhida, louvor, mensagem: n.mensagem, especial: n.especial };
  const qualidade = lim(Object.entries(C.pesos).reduce((q, [k, p]) => q + p * (notas[k] || 0), 0), 0, 1);
  const antes = { comunhao: s.comunhao, confianca: s.confianca, cansaco: s.cansaco, membros: s.membros };

  const entrou = EC.entradas(s, povo, C.oferta, extra), { dizimos, ofertas } = entrou, contas = fecha ? contasDe(s).total : 0;
  s.caixa += dizimos + ofertas + entrou.obra - contas;
  const loja = venderNoCulto(s, extra ? 0 : presentes, r); // a loja abre aos domingos, para quem veio naquele dia

  const ficaram = Math.min(povo.visitantes, arred(povo.visitantes * lim(.1 + .5 * qualidade + Math.min(.15, t.conforto / 300) + forcaArea(s, 'kids') * .02 + (temItem(s, 'kids') ? .08 : 0), 0, .88) * FICA, r));
  const tipo = povo.tipo || 'celebracao';
  s.seguidos = extra ? { tipo: '', n: 0 } : s.seguidos.tipo === tipo ? { tipo, n: s.seguidos.n + 1 } : { tipo, n: 1 };
  s.ultimaVez[tipo] = s.semana;
  const rotina = s.seguidos.n >= ROTINA; // repetir sempre o mesmo culto esfria
  const imp = n.imprevisto === undefined ? 0 : (n.imprevisto - .5) * 8;
  s.comunhao += (qualidade - .5) * 22 - povo.semLugar * 1.5 + (C.comunhao || 0) * (.4 + .6 * qualidade) + imp - (rotina ? 4 : 0);
  s.confianca += ((n.mensagem ?? qualidade) - .5) * 10 + (C.confianca || 0) + imp / 2 + (s.caixa < 0 ? -6 : 1) + forcaArea(s, 'social') * .5;
  for (const k of ['comunhao', 'confianca']) s[k] = antes[k] + cuidado(antes[k], s[k] - antes[k]);
  const dir = n.dirigiu && s.pessoas.find(p => p.id === n.dirigiu); // outro pastor dirigiu: você descansa
  if (dir) s.cansaco -= 8; else s.cansaco += 7 + (C.cansaco || 0) - Math.min(7, s.pessoas.filter(p => p.area).length * 1.2);
  normaliza(s);
  const sairam = !extra && s.membros > 3 && (s.comunhao < 35 || s.cansaco >= 85) && r() < .5 ? 1 : 0;
  s.membros += ficaram - sairam;

  const pausas = [];
  for (const p of s.pessoas) {
    if (!p.area) { if (!extra && p !== dir) p.energia = Math.min(100, p.energia + PA.DESCANSO); continue; } // a folga conta de domingo a domingo
    p.energia -= Math.round((notaNa(p, p.area) >= NOTA_BOA ? 6 : 11) * (1.3 - p.q.folego * .06)); // servir fora do dom cansa o dobro
    if (p.energia <= 0) { p.energia = 0; p.area = null; pausas.push(p.nome); }
  }
  if (dir) PA.depois(dir); const consagrado = tipo === 'consagracao' ? PA.pronto(s) : null; if (consagrado) PA.consagrar(s, consagrado.id);
  const novos = [];
  for (let i = 0; i < ficaram; i++) if (s.pessoas.length < Math.min(s.membros - 1, 24) && r() < .6) novos.push(chegaPessoa(s, r).nome);
  for (const id of n.batizados || []) { const p = s.pessoas.find(x => x.id === id); if (p) p.batizado = true; }
  if (tipo === 'casamento' && s.noivos) { for (const p of s.pessoas) if (s.noivos.includes(p.id)) p.casado = true; s.noivos = null; }
  let noivos = null;
  if (!extra && !s.noivos && s.semana >= 9 && r() < .08) {
    const livre = m => s.pessoas.find(p => p.mulher === m && !p.casado), a = livre(true), b = livre(false);
    if (a && b) { s.noivos = [a.id, b.id]; noivos = [a.nome, b.nome]; }
  }
  const fim = { talentos: TA.doCulto(s, n, qualidade, !!dir), dirigiu: dir ? `${PA.titulo(dir)} ${dir.nome}` : '', consagrado: consagrado && `${PA.titulo(consagrado)} ${consagrado.nome}`, tipo, loja, notas, rotina, noivos, pausas, novos, semana: s.semana, extra, fecha, tarde, presentes, dizimos, dizimistas: entrou.dizimistas, ofertas, obra: entrou.obra, contas, saldo: dizimos + ofertas + entrou.obra + loja.valor + tarde.v - contas, ficaram, sairam, semLugar: povo.semLugar, qualidade, acolhida, louvor, mensagem: n.mensagem, antes };
  s.historico = [...s.historico, { semana: s.semana, presentes, caixa: s.caixa, dizimos, ofertas: ofertas + entrou.obra, vendas: loja.valor + tarde.v, contas }].slice(-20);
  s.cultos++; if (extra) s.acoes--; else { s.semana++; s.acoes = 2; s.convites = 0; s.preparo = false; }
  return fim;
}

export const proximo = s => (s.espaco === 'sala' ? 'salao' : null);
export const meta = s => (proximo(s) ? ESPACOS[proximo(s)].meta : META_FINAL);
// a chave ganha na cantina libera o salão sem outras exigências
export const temChave = s => s.espaco === 'sala' && !!s.cantina?.chave;
export const faltamObras = s => CRESCER.filter(c => c.em === 'salao' && !feita(s, c)).length;
export const metaCumprida = s => { const m = meta(s); return temChave(s) || s.membros >= m.membros && s.comunhao >= m.comunhao && s.caixa >= m.caixa && (!m.obras || faltamObras(s) === 0); };

// ---- imóveis ----
// modo: 'alugar' ou 'comprar'. Devolve o motivo quando não dá.
export function podeOcupar(s, id, modo) {
  const e = ESPACOS[id];
  if (e.breve) return 'Chega na próxima etapa do jogo.';
  if (id === s.espaco) {
    if (modo === 'alugar') return 'Vocês já estão aqui.';
    if (s.proprio) return 'Este espaço já é da igreja.';
  } else {
    if (e.x < ESPACOS[s.espaco].x) return 'Pequeno demais para a igreja de hoje.';
    if (id === 'salao' && temChave(s)) return s.caixa < custoOcupar(s, id, modo) ? 'Falta dinheiro em caixa.' : '';
    if (s.membros < e.meta.membros) return `Precisa de ${e.meta.membros} membros.`;
    if (s.comunhao < e.meta.comunhao) return `Precisa de comunhão ${e.meta.comunhao}.`;
  }
  return s.caixa < custoOcupar(s, id, modo) ? 'Falta dinheiro em caixa.' : '';
}
export const custoOcupar = (s, id, modo) => (modo === 'comprar' ? ESPACOS[id].compra : 0) + (id === s.espaco || (id === 'salao' && temChave(s)) ? 0 : ESPACOS[id].mudanca);

export function ocupar(s, id, modo) {
  const erro = podeOcupar(s, id, modo);
  if (erro) return erro;
  s.caixa -= custoOcupar(s, id, modo);
  if (id !== s.espaco) { const antes = planta(s).z; s.espaco = id; s.ampliado = s.estacionamento = 0; reposiciona(s, planta(s).z - antes); } // a ampliação e o estacionamento ficam no imóvel antigo
  s.proprio = modo === 'comprar';
  return '';
}

// ---- onde fica quem está servindo ----
// lugar em pé mais perto do ponto pedido, sem encostar em móvel, parede, púlpito, passagem ou outra pessoa
export function vagaEmPe(s, x, z, usados = []) {
  const P = planta(s), palco = z < P.palcoZ, blocos = [...fixos(s), ...s.itens.filter(i => ITENS[i.t].camada !== 'chao').map(caixaDe)];
  const ok = (a, b) => Math.abs(a) < P.x - .4 && Math.abs(b) < P.z - .4 && (palco ? b < P.palcoZ - .35 : b > P.palcoZ + .35) && Math.abs(a) > .75
    && !blocos.some(f => Math.abs(a - f.x) < f.w / 2 + .27 && Math.abs(b - f.z) < f.d / 2 + .27) && !usados.some(u => Math.hypot(u[0] - a, u[1] - b) < .62);
  for (let r = 0; r < 7; r += .25) for (let k = 0, n = r ? Math.ceil(r * 14) : 1; k < n; k++) { const a = x + Math.cos(k / n * 6.283) * r, b = z + Math.sin(k / n * 6.283) * r; if (ok(a, b)) return [a, b]; }
  return null;
}
export function postoDe(s, area, k = 0) { const P = planta(s), l = k % 2 ? 1 : -1, pr = s.itens.find(i => i.t === area); if (pr && area === 'lojinha') { const a = -pr.r * Math.PI / 2, lx = -l * 1.12; return [pr.x + lx * Math.cos(a), pr.z - lx * Math.sin(a)]; } if (pr) return [pr.x + (area === 'midia' ? l * .5 : -Math.sign(pr.x) * 1.5), pr.z + (area === 'midia' ? .9 : l * .6)]; return {
  louvor: s.itens.some(i => DE_PE[i.t]) ? [1.7 + k * .7, P.palcoZ - .8] : [l * 1.35, P.palcoZ - .75], recepcao: [l * 1.5, P.z - 1.3], midia: [P.x - .6, P.palcoZ + .9], gestao: [P.mesa.x - 1.1, P.mesa.z], kids: [-P.x + .6, .3], cantina: [-P.x + 1.4, P.z - 1.3], social: [P.x - .6, 1] }[area] || [-P.x + .6, 1.6]; }

// ---- posição dos móveis ----
// aceita o jogo (com as ampliações feitas) ou só o nome do espaço
export function planta(q) {
  const s = typeof q === 'string' ? { espaco: q } : q, { x, z } = (s.ampliado && CRESCER.find(c => c.em === s.espaco && c.amplia === s.ampliado)) || ESPACOS[s.espaco];
  return { x, z, palcoZ: -z + 2.9, palcoY: .18, pulpito: { x: 0, z: -z + 2.1 }, prega: { x: 0, z: -z + 1.5 },
    mesa: { x: x - .75, z: z - 1.5 }, armario: { x: -x + .5, z: z - 1.4 } };
}
export function fixos(id) { // púlpito, mesa e armário
  const p = planta(id);
  return [{ ...p.pulpito, w: .7, d: .5 }, { ...p.mesa, w: 1.1, d: 1.7 }, { ...p.armario, w: .8, d: 1.5 }];
}
export const caixaDe = i => { const d = ITENS[i.t], g = i.r % 2; return { x: i.x, z: i.z, w: g ? d.d : d.w, d: g ? d.w : d.d }; };
const bate = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 - .01 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 - .01;

// caminho de quem chega até o lugar, contornando os móveis. Se não houver passagem, cruza o mínimo possível.
export const frenteDe = (a, l = .45) => { const r = a.r * Math.PI / 2; return [a.x + Math.sin(r) * l, a.z - Math.cos(r) * l]; };
export function mapaChegada(s, porta = [-.1, planta(s).z - 1.6]) {
  const P = planta(s), E = .1, W = Math.round(P.x * 2 / E) + 1, H = Math.round(P.z * 2 / E) + 1, L = [...fixos(s), ...s.itens.filter(i => ITENS[i.t].camada !== 'chao').map(caixaDe)], GRADE = 40;
  const px = k => (k % W) * E - P.x, pz = k => Math.floor(k / W) * E - P.z, celula = (x, z) => Math.max(0, Math.min(H - 1, Math.round((z + P.z) / E))) * W + Math.max(0, Math.min(W - 1, Math.round((x + P.x) / E)));
  const ocupado = (x, z, r = .19) => Math.abs(x) > P.x - .25 || Math.abs(z) > P.z - .25 || L.some(f => Math.abs(x - f.x) < f.w / 2 + r && Math.abs(z - f.z) < f.d / 2 + r);
  const livre = (a, b, r) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05)); for (let i = 0; i <= n; i++) if (ocupado(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r)) return false; return true; };
  let de;
  function calcular() { // menor caminho da porta a todos os pontos; baldes por custo, porque os custos são inteiros
    const custo = new Float64Array(W * H).fill(Infinity), peso = new Uint16Array(W * H), baldes = [[celula(...porta)]]; de = new Int32Array(W * H).fill(-1); custo[baldes[0][0]] = 0;
    for (let k = 0; k < W * H; k++) peso[k] = !ocupado(px(k), pz(k)) ? 1 : ocupado(px(k), pz(k), .12) ? GRADE : 3; // entre fileiras apertadas passa de lado, sem cortar cadeira
    for (let c = 0; c < baldes.length; c++) for (const k of baldes[c] || []) { if (custo[k] < c) continue; const x = k % W, z = (k - x) / W;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Z = z + b; if ((!a && !b) || X < 0 || Z < 0 || X >= W || Z >= H) continue; const q = Z * W + X, n = c + (a && b ? 7 : 5) * peso[q]; if (n < custo[q]) { custo[q] = n; de[q] = k; (baldes[n] ??= []).push(q); } } } }
  return lugar => {
    const f = frenteDe(lugar), meio = [0, f[1]]; if (livre(porta, meio, .1) && livre(meio, f, .1)) return { rota: [porta, meio, f, [lugar.x, lugar.z]], desvio: false };
    if (!de) calcular(); const pts = []; for (let k = celula(...f); k >= 0; k = de[k]) pts.push([px(k), pz(k)]); pts.reverse(); pts[0] = porta; pts.push(f);
    const rota = [porta]; let i = 0; while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !livre(pts[i], pts[j])) j--; rota.push(pts[j]); i = j; } // tira as curvas desnecessárias
    return { rota: [...rota, [lugar.x, lugar.z]], desvio: true };
  };
}

// ---- a banda no altar ----
// quem canta ou toca fica atrás do item: distância do centro do item até a pessoa
export const DE_PE = { microfone: .47, violao: .55, teclado: .55, bateria: .5 };
const FOLGA_GENTE = .7, CORPO = .44, naPessoa = (f, [x, z]) => Math.abs(x - f.x) < (f.w + CORPO) / 2 - .01 && Math.abs(z - f.z) < (f.d + CORPO) / 2 - .01;
export const lugarDe = i => frenteDe(i, DE_PE[i.t]);
// lugar sugerido de cada item: [x, distância da parede do fundo]. Voz à frente, violão ao lado, teclado na ponta e bateria atrás
const ALTAR = { microfone: [[-1, 2.4], [1.9, 2.4]], violao: [[-2, 2.45], [2.9, 2.45]], teclado: [[-3, 2.05]], bateria: [[-1.5, .8]], caixa: [[3.5, 2.55], [-3.55, 2.6]], telao: [[2.6, .35]], refletor: [[3.6, .4], [-3.6, .4]] };
const regencia = P => [.9, P.pulpito.z + .1];
// quem conduz o louvor fica ao lado do púlpito; se ali houver móvel ou alguém da banda, vai para o ponto livre mais perto
export const lugarDeReger = s => { const r = regencia(planta(s)); return vagaEmPe(s, ...r, s.itens.filter(i => DE_PE[i.t]).map(lugarDe)) || r; };
// o item deixa espaço para quem canta ou toca, e não ocupa o lugar de outra pessoa da banda
export function cabeGente(s, item, ignora) {
  if (ITENS[item.t].camada === 'chao') return true; const P = planta(s), outros = s.itens.filter(o => o !== ignora && o !== item), banda_ = outros.filter(o => DE_PE[o.t]).map(lugarDe);
  const c = caixaDe(item); if (banda_.some(p => naPessoa(c, p))) return false; if (!DE_PE[item.t]) return true;
  const p = lugarDe(item), [x, z] = p; if (Math.abs(x) > P.x - .25 || z < -P.z + .2 || z > P.z - .25 || (z > P.z - 1.4 && Math.abs(x) < 1)) return false;
  if (item.z < P.palcoZ ? z > P.palcoZ - .2 : z < P.palcoZ + .2) return false; // no mesmo piso do item
  if ([...fixos(s), { ...P.prega, w: .8, d: .7 }, ...outros.filter(o => ITENS[o.t].camada !== 'chao').map(caixaDe)].some(f => naPessoa(f, p))) return false;
  return !banda_.some(q => Math.hypot(q[0] - x, q[1] - z) < FOLGA_GENTE);
}
// jogos salvos com a banda amontoada: só os itens de louvor em conflito mudam de lugar. Devolve quantos mudaram
export function arrumarBanda(s) {
  const ordem = ['bateria', 'teclado', 'microfone', 'violao', 'caixa'], ruins = s.itens.filter(i => ordem.includes(i.t) && !cabe(s, i, i)); if (!ruins.length) return 0;
  const tenta = l => { // lugares novos para estes itens, sem mexer nos outros
    const fica = { ...s, itens: s.itens.filter(i => !l.includes(i)) }, para = []; for (const i of [...l].sort((a, b) => ordem.indexOf(a.t) - ordem.indexOf(b.t))) { const q = acharVaga(fica, i.t); para.push([i, q]); fica.itens.push(q || i); } return para; };
  const P = planta(s), fora = l => l.filter(([i, q]) => !q || (i.z < P.palcoZ && q.z > P.palcoZ)).length; let para = tenta(ruins);
  if (fora(para)) { const q = tenta([...new Set([...ruins, ...s.itens.filter(i => i.t === 'caixa')])]); if (fora(q) < fora(para)) para = q; } // a caixa de som dá lugar quando alguém ficaria fora do altar
  let n = 0; for (const [i, q] of para) if (q && (q.x !== i.x || q.z !== i.z || q.r !== i.r)) { i.x = q.x; i.z = q.z; i.r = q.r; n++; } return n;
}

export const cabe = (s, item, ignora) => cabeMovel(s, item, ignora) && cabeGente(s, item, ignora);
export function cabeMovel(s, item, ignora) {
  const P = planta(s), c = caixaDe(item), chao = ITENS[item.t].camada === 'chao';
  if (Math.abs(c.x) + c.w / 2 > P.x - .05 || Math.abs(c.z) + c.d / 2 > P.z - .05) return false;
  if (c.z - c.d / 2 < P.palcoZ && c.z + c.d / 2 > P.palcoZ) return false; // metade no degrau
  if (c.z + c.d / 2 > P.z - 1.4 && Math.abs(c.x) - c.w / 2 < 1) return false; // porta livre
  if (!chao && bate(c, { ...P.prega, w: .8, d: .7 })) return false; // lugar de quem prega
  if (fixos(s).some(f => bate(c, f))) return false;
  return !s.itens.some(o => o !== ignora && (ITENS[o.t].camada === 'chao') === chao && bate(c, caixaDe(o)));
}

export function acharVaga(s, t, perto) {
  const P = planta(s), cadeira = !!ITENS[t].lugar, ideal = ALTAR[t]?.map(([x, u]) => ({ t, x, z: -P.z + u, r: 0 })), grade = [], px = cadeira ? .75 : .25, pz = cadeira ? .9 : .25;
  for (let z = cadeira ? P.palcoZ + 1.6 : -P.z + .5; z <= P.z - 2; z += pz) for (let x = .5; x <= P.x - .25; x += px) for (const l of [1, -1]) grade.push({ t, x: x * l, z, r: t === 'lojinha' || t === 'kids' ? (l < 0 ? 3 : 1) : 0 });
  const alvo = perto || (cadeira ? { x: 0, z: P.palcoZ + 1.4 } : ideal ? ideal[0] : t === 'midia' ? { x: 2, z: P.z - 1 } : t === 'kids' ? { x: P.x - 1, z: P.z - 4.2 } : { x: -P.x + (t === 'lojinha' ? .4 : 1), z: P.z - 4 });
  const dist = i => Math.hypot((i.x - alvo.x) * (cadeira ? .6 : 1), i.z - alvo.z) + (ideal && i.z > P.palcoZ ? 20 : 0) + (cadeira || perto ? 0 : s.itens.some(o => (o.t === 'lojinha') !== (t === 'lojinha') && !ITENS[o.t].lugar && !DE_PE[o.t] && ITENS[o.t].camada !== 'chao' && (o.t === 'lojinha' || i.t === 'lojinha') && Math.hypot(o.x - i.x, o.z - i.z) < 2.1) ? 12 : 0); // a frente do balcão da loja fica livre para a fila // a banda só desce do altar se não houver outro jeito
  grade.sort((a, b) => dist(a) - dist(b));
  if (!cadeira) { // primeiro, sem ocupar o lugar de quem conduz nem o dos itens da banda que ainda não chegaram
    const faltam = ['microfone', 'violao', 'teclado', 'bateria'].filter(k => k !== t && !s.itens.some(i => i.t === k)).map(k => ({ t: k, x: ALTAR[k][0][0], z: -P.z + ALTAR[k][0][1], r: 0 })), q = { ...s, itens: [...s.itens, ...faltam] }, rege = regencia(P);
    const v = [...(perto ? [] : ideal || []), ...grade].find(i => !naPessoa(caixaDe(i), rege) && !(DE_PE[t] && Math.hypot(lugarDe(i)[0] - rege[0], lugarDe(i)[1] - rege[1]) < FOLGA_GENTE) && cabe(q, i)); if (v) return v; }
  // cadeiras deixam o corredor do meio livre quando há outro lugar
  return (cadeira && grade.find(i => cabe(s, i) && Math.abs(i.x) > .8)) || grade.find(i => cabe(s, i)) || null;
}
