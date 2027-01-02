// Testes das regras do protótipo 2D: planta, caminhos, culto, placas, roupas, jogo salvo e respeito no dinheiro.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import * as P from '../src/mapa.js';
import * as S from '../src/sim.js';
import * as K from '../src/culto.js';
import { COMPRAS, MISSOES, ROUPAS, AJUDANTES, CHAVE, pessoaDe, veste, CABELOS, PELES, CORES_CABELO } from '../src/dados.js';
import { PALAVRA, slug } from '../../jogo/src/palavra.js';
import { TEMAS } from '../../jogo/src/dados.js';
import { CANCOES } from '../../jogo/src/cancoes.js';
const raiz = new URL('../', import.meta.url), tudo = new Set(Object.keys(COMPRAS)), rua = [-26, 500];

// planta: todo lugar que alguém precisa alcançar tem caminho, com a igreja vazia e completa
for (const tem of [new Set(), tudo]) {
  const l = P.solidos(tem), g = P.grade(l), vai = (x, y, n) => { const c = P.caminho(g, ...rua, x, y); assert.ok(c, 'sem caminho até ' + n); const f = c.at(-1); assert.ok(Math.hypot(f.x - x, f.y - y) < 16, `${n} fica longe: ${f.x},${f.y}`); let a = { x: rua[0], y: rua[1] }; for (const b of c) { const m = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4); for (let i = 0; i <= m; i++) assert.ok(!P.bate(l, a.x + (b.x - a.x) * i / m, a.y + (b.y - a.y) * i / m, 9), 'caminho atravessa móvel: ' + n); a = b; } };
  P.ASSENTOS.forEach((a, i) => { if (a.banco < 2 || tem.size) vai(a.x, a.y - 27, 'assento ' + i); }); vai(P.PONTOS.pulpito.x, P.PONTOS.pulpito.y, 'púlpito'); vai(P.PONTOS.entrega.x, P.PONTOS.entrega.y, 'gazofilácio'); P.FILAS.gazo.forEach((q, i) => vai(q.x, q.y, 'fila do gazofilácio ' + i));
  if (tem.size) { for (const k of ['cafe', 'estoque']) vai(P.PONTOS[k].x, P.PONTOS[k].y, k); for (const f of ['cantina', 'loja']) { P.FILAS[f].forEach((q, i) => vai(q.x, q.y, f + ' ' + i)); vai(P.PILHAS[f].x, P.PILHAS[f].y, 'caixa da ' + f); } vai(-394, -250, 'Kids'); vai(320, -240, 'mídia'); }
}
// cada placa pode ser alcançada no momento em que aparece
{ const tem = new Set(); let n = 0; while (tem.size < tudo.size && n++ < 40) { const M = { tem, s: { cultos: 9, pago: {} } }, ab = S.abertas(M); assert.ok(ab.length, 'sempre há uma próxima obra'); const l = P.solidos(tem), g = P.grade(l); for (const k of ab) { const q = P.PLACAS[k], c = P.caminho(g, ...rua, q.x, q.y); assert.ok(c, k); const f = c.at(-1); assert.ok(Math.abs(f.x - q.x) < 34 && Math.abs(f.y - q.y) < 28, 'placa fora de alcance: ' + k); } ab.forEach(k => tem.add(k)); } assert.equal(tem.size, tudo.size); }
for (const c of Object.values(COMPRAS)) for (const d of c.depois || []) assert.ok(COMPRAS[d]); for (const k of Object.keys(COMPRAS)) assert.ok(P.PLACAS[k]); for (const m of MISSOES) assert.ok(m.compra ? COMPRAS[m.compra] : m.meta || m.bancos); for (const a of Object.keys(AJUDANTES)) assert.ok(COMPRAS[a]);

// respeito: não há dinheiro no chão do salão, e o que se entrega não depende da mensagem nem de dinheiro
assert.deepEqual(Object.keys(P.PILHAS).sort(), ['cantina', 'loja']);
for (const q of Object.values(P.PILHAS)) assert.ok(Math.abs(q.x) > P.NAVE.x1, 'dinheiro só onde se vende');
assert.ok(K.chanceDeVoltar(1, true) < 1 && K.chanceDeVoltar(0, false) > 0);
// culto: notas em cima da batida, acerto só perto, verso certo, palavra conta uma vez
for (const id of Object.keys(CANCOES)) { const n = K.notas(id); assert.ok(n.length >= 7 && n.length <= 24, id + ' ' + n.length); assert.ok(existsSync(new URL('../jogo/musicas/' + id + '.mp3', raiz))); }
{ const n = K.notas('casa'); assert.equal(K.tocar(n, n[0].t + .5), null); assert.equal(K.tocar(n, n[0].t + .02).nota, 1); assert.equal(K.tocar(n, n[0].t), null, 'a mesma nota não conta duas vezes'); assert.ok(K.notaDoLouvor(n) < .2); assert.equal(K.verso('casa', 5), CANCOES.casa.letra[1][1]); }
{ const s = S.novoJogo(), r = () => .5, a = K.sortearTema(s, r), i = a.op.findIndex(o => o.ok), x = K.aprender(s, a, i); assert.ok(x.ok && x.novas === 1 && x.talentos === 5); assert.equal(K.aprender(s, a, i).novas, 0); assert.equal(s.caixa, 0, 'aprender não dá dinheiro'); const e = K.aprender(s, a, (i + 1) % 3); assert.ok(!e.ok && e.lidas.length === 2); }
// toda passagem tem voz de homem e de mulher e é copiada do arquivo de trechos
for (const t of TEMAS) for (const o of t.op) { assert.ok(PALAVRA[o], o); for (const v of 'hm') assert.ok(existsSync(new URL(`../jogo/voz/${slug(PALAVRA[o][0])}-${v}.mp3`, raiz)), o); }
for (const f of readdirSync(new URL('src/', raiz)).filter(f => f.endsWith('.js'))) { const t = readFileSync(new URL('src/' + f, raiz), 'utf8'); assert.ok(!t.includes("'casa-cheia-1'"), 'não toca no jogo 3D: ' + f); } assert.equal(CHAVE, 'casa-cheia-2d');
// talentos só compram roupa
{ const s = S.novoJogo(); assert.match(S.vestir(s, 'terno'), /Faltam 6/); s.talentos = 7; assert.equal(S.vestir(s, 'terno'), ''); assert.equal(s.talentos, 1); assert.equal(s.ap.roupa, 'terno'); assert.ok(Object.values(ROUPAS).filter(r => !r.talentos).length >= 4); assert.ok(Object.values(COMPRAS).every(c => c.preco && !c.talentos)); }
// jogo salvo: vai e volta, e arquivo estragado não trava
{ const s = S.novoJogo('Teste'); s.compras.push('banco3', 'inventado'); const b = S.abrir(JSON.stringify(s)); assert.deepEqual(b.compras, ['banco3']); assert.equal(S.abrir('{quebrado'), null); assert.equal(S.abrir('{"v":9}'), null); assert.equal(S.abrir('{"v":1,"ap":{"roupa":"x"}}').ap.roupa, 'camisa'); const M = S.criar(S.abrir(JSON.stringify({ ...s, cultos: 3, membros: 9 })), 5); for (let i = 0; i < 300; i++) S.passo(M, 1 / 30); assert.ok(M.gente.length > 4); }
// fora do jogo: só rende com equipe, e no máximo 12 horas
{ const s = S.novoJogo(), h = 36e5; s.visto = 1e12; assert.equal(S.enquantoFora(s, 1e12 + 5 * h).total, 0); s.compras.push('cantina', 'aCantina', 'loja', 'aLoja'); s.visto = 1e12; const a = S.enquantoFora({ ...s }, 1e12 + 12 * h).total, b = S.enquantoFora({ ...s }, 1e12 + 90 * h).total, c = S.enquantoFora({ ...s }, 1e12 + h).total; assert.equal(a, b); assert.ok(c > 0 && a > c && a < 2000); assert.equal(S.enquantoFora({ ...s }, 1e12 + 3e4), null); assert.equal(S.enquantoFora({ ...s, visto: 2e12 }, 1e12), null, 'relógio voltou: nada'); }
// pagar em partes: o que já foi pago fica guardado
{ const s = S.novoJogo(); s.cultos = 1; s.missao = 9; s.caixa = 25; const M = S.criar(s, 3); Object.assign(M.heroi, P.PLACAS.banco3); for (let i = 0; i < 90; i++) S.passo(M, 1 / 30); assert.equal(s.caixa, 0); assert.equal(S.falta(M, 'banco3'), COMPRAS.banco3.preco - 25); s.caixa = 999; for (let i = 0; i < 120 && !M.tem.has('banco3'); i++) S.passo(M, 1 / 30); assert.ok(M.tem.has('banco3')); assert.equal(s.caixa, 999 - COMPRAS.banco3.preco + 25); for (let i = 0; i < 20; i++) S.passo(M, 1 / 30); assert.ok(!P.bate(M.solidos, M.heroi.x, M.heroi.y, 9), 'quem comprou não fica dentro do banco'); }
// o que se compra na lojinha é usado nas próximas visitas, e o jogo salvo antigo ganha a camiseta da igreja
{ const s = S.novoJogo(); s.cultos = 9; s.missao = 99; s.membros = 12; s.compras = ['musica', 'louvor', 'recepcao', 'cantina', 'loja', 'aLoja', 'aCantina'].filter(k => COMPRAS[k]); const M = S.criar(s, 11); s.est.loja = 8; for (let i = 0; i < 30 * 200 && !Object.keys(s.usam).length; i++) { S.passo(M, 1 / 30); s.est.loja = Math.max(4, s.est.loja); for (const p of M.gente) if (p.estado === 'sentado') p.liberado = true; }
  const [semente, usa] = Object.entries(s.usam)[0] || []; assert.ok(usa?.length, 'alguém comprou algo de vestir'); const antes = pessoaDe(+semente), dep = veste(antes, usa); assert.ok(dep.bone || dep.veste.escrito); assert.equal(dep.cabelo, antes.cabelo); assert.deepEqual(S.abrir(JSON.stringify(s)).usam, s.usam); }
{ const b = S.abrir(JSON.stringify({ v: 1, roupas: ['camisa'], ap: { roupa: 'camisa', bone: 'x' } })); assert.ok(b.roupas.includes('cIgreja')); assert.equal(b.ap.bone, undefined); b.talentos = 3; assert.equal(S.vestir(b, 'bFe'), ''); assert.equal(b.ap.bone, 'bFe'); S.vestir(b, 'bFe'); assert.equal(b.ap.bone, undefined); assert.equal(b.talentos, 0); }
// obra pronta com a pessoa em cima da placa: ela nunca fica fechada entre os móveis
for (const k of Object.keys(COMPRAS)) for (const dx of [-32, -12, 12, 32]) for (const dy of [-26, 0, 26]) { const s = S.novoJogo(); s.cultos = 9; s.missao = 99; s.compras = Object.keys(COMPRAS).filter(o => o !== k && !(COMPRAS[o].depois || []).includes(k)); const M = S.criar(s, 5), H = M.heroi; M.gente = []; H.x = P.PLACAS[k].x + dx; H.y = P.PLACAS[k].y + dy; P.desgruda(M.solidos, H, S.MURO); S.comprar(M, k); const g = P.grade(M.solidos), e = { x: H.x, y: H.y }; assert.ok(!P.solta(g, e), 'preso ao comprar ' + k); }
// parado na porta, em qualquer ponto, quem chega entra
for (const [compras, x, y] of [[[], -26, 350], [['recepcao'], -26, 350], [['recepcao'], 6, 350], [['recepcao'], -62, 400], [[], -62, 380]]) { const s = S.novoJogo(); s.cultos = 5; s.missao = 99; s.membros = 6; s.compras = compras; const M = S.criar(s, 9); Object.assign(M.heroi, { x, y }); for (let i = 0; i < 30 * 40; i++) S.passo(M, 1 / 30); assert.ok(s.recebidos >= 3, `porta travada com a pessoa em ${x},${y}: ${s.recebidos}`); }
for (let i = 0; i < 400; i++) { const p = pessoaDe(i), q = pessoaDe(i); assert.deepEqual(p, q); assert.ok(CABELOS[p.cabelo] && PELES[p.pele] && CORES_CABELO[p.corCabelo]); }
console.log('regras do 2D: tudo certo');
