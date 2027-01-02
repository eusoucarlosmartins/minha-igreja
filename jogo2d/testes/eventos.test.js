// Testes da escala de voluntários, das faltas e dos dias de evento. Roda junto com regras.test.js.
import assert from 'node:assert/strict';
import * as P from '../src/mapa.js';
import * as PV from '../src/palavras.js';
import * as E from '../src/escala.js';
import * as S from '../src/sim.js';
import { eventoDe, EVENTOS } from '../src/eventos.js';
import { COMPRAS, AJUDANTES } from '../src/dados.js';
const tudo = new Set(Object.keys(COMPRAS));
// escala: as pessoas se revezam, quem folga vai ao culto e, às vezes, alguém falta e é preciso cobrir
{ const todos = Object.values(E.EQUIPE).flat(), sem = todos.map(p => p.semente); assert.equal(new Set(sem).size, sem.length, 'cada pessoa da escala é única'); assert.ok(sem.every(x => x < 200)); assert.equal(new Set(todos.map(p => p.nome)).size, todos.length);
  for (const p of todos) { const a = E.rosto(p), b = E.rosto(p, '#123456'); assert.equal(a.cabelo, b.cabelo, p.nome); assert.equal(a.pele, b.pele); assert.equal(a.mulher, p.mulher); }
  const s = S.novoJogo(); Object.assign(s, { cultos: 10, social: 10, membros: 30, missao: 99, compras: [...tudo] }); const r = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(77), vistos = {}, faltas = {}; let nf = 0;
  for (let d = 6; d < 306; d++) { const f = E.virar(s, d, r), fo = E.deFolga(s, f, r); if (f) { nf++; faltas[f] = 1; assert.ok(!fo.includes(E.deHoje(s, f)), 'quem faltou não aparece no culto'); } for (const k of Object.keys(E.EQUIPE)) { (vistos[k] ||= new Set()).add(E.deHoje(s, k).nome); assert.ok(!fo.includes(E.deHoje(s, k))); } }
  for (const k of Object.keys(E.EQUIPE)) assert.equal(vistos[k].size, E.EQUIPE[k].length, 'todos servem: ' + k); assert.ok(nf > 30 && nf < 90, 'faltas: ' + nf); assert.equal(Object.keys(faltas).length, 5);
  const q = S.novoJogo(); Object.assign(q, { membros: 3, compras: ['recepcao'] }); for (let d = 0; d < 60; d++) assert.equal(E.virar(q, d, r), '', 'sem substituto, ninguém falta'); }
const ate = am => [...tudo].filter(k => (!k.startsWith('ampliar') || +k.slice(-1) <= am) && (!/^banco\d/.test(k) || +k.slice(5) <= 8 + 4 * am)); // igreja com esse tanto de ampliações
// cada falta pode ser coberta: o lugar de chamar é alcançado, e quem cobre chega ao posto
for (const am of [0, 3]) for (const a of Object.keys(AJUDANTES)) { const s = S.novoJogo(); Object.assign(s, { cultos: 10, social: 10, membros: 30, missao: 99, caixa: 0, dep: { cantina: 48, loja: 48 }, compras: ate(am) }); const M = S.criar(s, 4), antes = E.deHoje(s, a).nome; s.agenda.falta = a; for (const p of E.turma(s, a)) if (p !== E.deHoje(s, a)) s.agenda.vem.push([p.semente, 1]); s.agenda.tarefas = [{ id: 'escala', area: a, v: 0, meta: 1.2 }]; for (const p of M.gente.filter(p => p.area === a)) M.gente.splice(M.gente.indexOf(p), 1); assert.ok(!S.serve(M, a));
  const o = S.ondeTarefa(s.agenda.tarefas[0]), c = P.caminho(M.grade, -60, 440, o.x, o.y).at(-1); assert.ok(Math.hypot(c.x - o.x, c.y - o.y) < 20, 'chega para chamar: ' + a); Object.assign(M.heroi, { x: c.x, y: c.y }); for (let i = 0; i < 60; i++) S.passo(M, 1 / 30); assert.ok(S.serve(M, a), a); assert.notEqual(E.deHoje(s, a).nome, antes); assert.ok(!s.agenda.vem.some(v => v[0] === E.deHoje(s, a).semente), 'quem cobre não vem também como visitante');
  Object.assign(M.heroi, { x: 0, y: 200 }); for (let i = 0; i < 30 * 26; i++) S.passo(M, 1 / 30); const p = M.gente.find(p => p.area === a); assert.equal(p.estado, 'ajudante', 'assume o lugar: ' + a); assert.equal(M.gente.filter(p => p.area === a).length, 1); }
// dia de evento: a igreja lota, gente em pé sem ninguém em cima de ninguém, e tudo se esvazia depois
assert.deepEqual([6, 7, 8, 14].map(d => eventoDe(d)?.nome), [undefined, EVENTOS[0].nome, undefined, EVENTOS[1].nome]); for (const e of EVENTOS) assert.ok(PV.VERSO[e.ref], e.ref);
for (const am of [0, 3]) { const s = S.novoJogo(); Object.assign(s, { cultos: 13, social: 13, membros: 40, missao: 99, caixa: 0, dep: { cantina: 48, loja: 48 }, compras: ate(am) }); const M = S.criar(s, 21), n = S.lugares(M).length; assert.equal(s.agenda.evento?.nome, EVENTOS[1].nome); assert.ok(S.cabem(M) > n * 1.3, 'em pé cabem ' + (S.cabem(M) - n)); assert.ok(s.agenda.vem.length > n * .8); s.agenda.falta = '';
  while (S.livres(M) > 0) s.agenda.vem.push([5000 + S.livres(M), 0]); Object.assign(M.heroi, { x: 0, y: 200 }); let t = 0; for (; t < 200 && S.podeCulto(M); t += 1 / 30) S.passo(M, 1 / 30); const g = S.sentados(M), pe = g.filter(p => p.lugar.pe); console.log(n, 'lugares:', g.length, 'pessoas,', pe.length, 'em pé, prontas em', Math.round(t), 's'); assert.ok(g.length >= S.cabem(M) - 2); assert.ok(pe.length > n * .3);
  for (const p of pe) { assert.ok(!P.bate(M.solidos, p.x, p.y, 9)); assert.ok(Math.abs(p.x) > 60, 'corredor livre'); } for (const a of g) for (const b of g) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 28, 'ninguém em cima de ninguém');
  assert.ok(S.comecarCulto(M)); S.fimDoLouvor(M); S.pregar(M, 0); const f = S.encerrar(M); assert.ok(f.pessoas > n); assert.ok(s.hoje.emPe > 0); M.eventos.length = 0; t = 0; for (; t < 150 && s.agenda.fase === 'depois'; t += 1 / 30) S.passo(M, 1 / 30); assert.equal(s.agenda.fase, 'convidar'); assert.ok(!s.agenda.evento, 'amanhã é dia comum'); const R = M.eventos.find(e => e.tipo === 'fechamento'); assert.equal(R.emPe, pe.length); assert.equal(PV.noite(R), EVENTOS[1].ref); }
// sem confiança, nem o evento enche; e quem reabre o jogo no dia do evento continua nele
{ const s = S.novoJogo(); Object.assign(s, { cultos: 13, social: 13, membros: 40, missao: 99, confianca: 20, compras: [...tudo] }); const M = S.criar(s, 3); assert.equal(s.agenda.vem.length, 0); const N = S.criar(S.abrir(JSON.stringify(s)), 5); assert.equal(N.s.agenda.evento.nome, EVENTOS[1].nome); assert.ok(S.cabem(N) > S.lugares(N).length);
  const v = JSON.parse(JSON.stringify(s)); delete v.vez; assert.ok(S.criar(S.abrir(JSON.stringify(v)), 2), 'jogo salvo da versão anterior'); }
console.log('escala e eventos: tudo certo');
