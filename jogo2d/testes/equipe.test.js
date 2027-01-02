// Testes da faxina, do gerente e do pastor auxiliar. Roda junto com os outros dois.
import assert from 'node:assert/strict';
import * as S from '../src/sim.js';
import * as L from '../src/lideres.js';
import * as LI from '../src/limpeza.js';
import * as P from '../src/mapa.js';
import * as C from '../src/confianca.js';
import { MISSOES, FIM_DO_SALAO, COMPRAS, CUSTO, CAIXA } from '../src/dados.js';
const base = Object.keys(COMPRAS).filter(k => !k.startsWith('ampliar') && !['coral', 'luzes'].includes(k) && !(/^banco\d/.test(k) && +k.slice(5) > 8));
const jogo = (d = {}, sem = 5) => { const s = S.novoJogo(); Object.assign(s, { cultos: 15, social: 15, membros: 30, missao: MISSOES.length, caixa: 9000, dep: { cantina: 48, loja: 48 }, compras: [...base], ...d }); return S.criar(s, sem); };
const anda = (M, seg, e) => { for (let i = 0; i < seg * 30; i++) S.passo(M, 1 / 30, e); };
const culto = (M, aux) => { for (let i = 0; i < 30 * 200 && S.podeCulto(M); i++) { Object.assign(M.heroi, { x: -92, y: 372 }); S.passo(M, 1 / 30); } if (aux) { assert.ok(S.cultoDoAuxiliar(M)); S.fimDoLouvor(M); S.pregar(M, M.culto.escolha); } else { assert.ok(S.comecarCulto(M)); S.fimDoLouvor(M); S.pregar(M, 0); } const r = S.encerrar(M); anda(M, 9); return r; };
const vira = M => { M.s.confianca = 100; M.s.devendo = 0; M.s.atraso = 0; M.s.social = S.diaN(M.s); assert.ok(S.encerrarDia(M)); };
// abre conforme a jornada
{ const s = S.novoJogo(); assert.equal(L.avanco(s), 0); const em = q => MISSOES.findIndex((_, i) => L.abriu({ ...s, missao: i }, q)); console.log('abre na missão:', em('faxina') + 1, em('gerente') + 1, em('auxiliar') + 1, 'de', MISSOES.length); assert.ok(em('auxiliar') < FIM_DO_SALAO - 3, 'abre antes de ampliar'); assert.ok(em('faxina') < em('gerente') && em('gerente') < em('auxiliar')); assert.equal(L.avanco({ ...s, missao: 500 }), 100);
  const M = jogo({ missao: 5 }); assert.ok(!S.contratarGerente(M) && !S.escolherAuxiliar(M, 'andre') && !S.prepararFaxina(M)); }
// gerente: paga e repõe sozinho; desligado, não mexe; sem dinheiro, não deixa o caixa negativo
{ const M = jogo({ caixa: 3000, devendo: 300, dep: { cantina: 3, loja: 48 } }); assert.ok(S.contratarGerente(M)); const s = M.s; assert.equal(s.devendo, 0); assert.equal(s.dep.cantina, 15); assert.equal(s.caixa, 3000 - L.GERENTE.preparo - 300 - CUSTO.cantina * CAIXA); assert.ok(!S.contratarGerente(M)); assert.ok(S.contaDeHoje(M) >= L.SUSTENTO.gerente);
  s.gerente.contas = false; s.devendo = 200; s.dep.cantina = 0; anda(M, 12); assert.equal(s.devendo, 200); assert.equal(s.dep.cantina, 0, 'primeiro as contas'); s.gerente.contas = true; s.caixa = 50; anda(M, 12); assert.equal(s.devendo, 200); assert.equal(s.caixa, 50); s.caixa = 260; anda(M, 12); assert.equal(s.devendo, 0); assert.ok(s.caixa >= 0);
  s.caixa = 9000; culto(M); vira(M); assert.equal(s.devendo, 0, 'de manhã já está pago'); assert.ok(!s.agenda.tarefas.some(q => ['contas', 'compras'].includes(q.id))); assert.ok(s.hoje.gerPagou > 0); }
// pastor auxiliar: três encontros, um por dia; dirige e descansa no dia seguinte
{ const M = jogo({ faxina: true }), s = M.s; assert.ok(S.escolherAuxiliar(M, 'ester')); assert.ok(!S.escolherAuxiliar(M, 'andre'));
  for (let d = 0; d < 3; d++) { const q = s.agenda.tarefas.find(q => q.id === 'encontro'); assert.ok(q, 'encontro do dia ' + d); const o = S.ondeTarefa(q); assert.ok(P.caminho(M.grade, 0, 300, o.x, o.y)); Object.assign(M.heroi, { x: o.x, y: o.y }); anda(M, 3); assert.ok(q.feita); assert.equal(s.auxiliar.preparo, d + 1); assert.ok(!S.auxiliarPode(M)); culto(M); vira(M); }
  assert.ok(L.pronto(s)); assert.ok(!s.agenda.tarefas.some(q => q.id === 'encontro')); const r = culto(M, true); assert.ok(r.pessoas > 10); assert.equal(s.hoje.dirigiu, 'Pastora Ester'); vira(M); for (let i = 0; i < 30 * 200 && S.podeCulto(M); i++) S.passo(M, 1 / 30); assert.ok(!S.auxiliarPode(M), 'descansa'); culto(M); vira(M); assert.ok(L.podeDirigir(s, S.diaN(s))); assert.equal(M.gente.filter(p => p.area === 'lider').length, 2);
  const volta = S.abrir(JSON.stringify(s)); assert.deepEqual(volta.auxiliar, s.auxiliar); assert.equal(volta.faxina, true); }
// fechar o jogo no meio do culto do auxiliar não conta nada; no fim, ele volta andando ao escritório
{ const M = jogo({ faxina: true, auxiliar: { id: 'andre', preparo: 3, cultos: 2, dirigiu: -9 } }), s = M.s; for (let i = 0; i < 6000 && S.podeCulto(M); i++) { Object.assign(M.heroi, { x: -92, y: 372 }); S.passo(M, 1 / 30); } Object.assign(M.heroi, { x: 0, y: P.PONTOS.pulpito.y }); assert.ok(S.cultoDoAuxiliar(M)); anda(M, 2); const v = S.abrir(JSON.stringify(s)), M2 = S.criar(v, 5); assert.equal(v.auxiliar.cultos, 2); assert.equal(v.hoje.dirigiu, ''); assert.ok(L.podeDirigir(v, S.diaN(v))); void M2;
  S.fimDoLouvor(M); S.pregar(M, 0); S.encerrar(M); assert.equal(s.auxiliar.cultos, 3); assert.equal(s.hoje.dirigiu, 'Pastor André'); const p = M.gente.find(p => p.lider === 'auxiliar'); assert.ok(Math.hypot(p.x - M.heroi.x, p.y - M.heroi.y) > 40); let t = 0; for (; t < 40 && !p.fixo; t++) anda(M, 1); assert.ok(p.fixo && Math.hypot(p.x - P.POSTOS.auxiliar.x, p.y - P.POSTOS.auxiliar.y) < 30, 'voltou em ' + t + ' s'); }
{ const a = { ...S.novoJogo(), auxiliar: { id: 'marcos', preparo: 3, cultos: 0, dirigiu: -9 } }; assert.equal(L.folgaDoBairro(a), 2); const s = S.abrir(JSON.stringify({ v: 1, auxiliar: { id: 'x' }, gerente: 7, sujo: [[1, 2], 'a', [3, 4, 1]] })); assert.equal(s.auxiliar, null); assert.ok(s.gerente.contas); assert.deepEqual(s.sujo, [[3, 4, 1]]); }
// limpeza: o culto suja, passar por cima limpa, a faxina resolve sozinha, e igreja suja perde confiança
{ const M = jogo({}, 9), s = M.s; culto(M); const n = s.sujo.length; assert.ok(n >= 2, 'sujou ' + n); for (const [x, y] of s.sujo) assert.ok(!P.bate(M.solidos, x, y, 16) && P.caminho(M.grade, 0, 200, x, y)); while (s.sujo.length) { const q = s.sujo[0]; Object.assign(M.heroi, { x: q[0], y: q[1] }); S.passo(M, 1 / 30); assert.ok(!s.sujo.includes(q)); }
  Object.assign(M.heroi, { x: 424, y: -200 }); while (s.sujo.length < 14) LI.sujar(M, 60); assert.equal(s.sujo.length, 14); vira(M); assert.ok(s.agenda.tarefas.some(q => q.id === 'faxina')); assert.ok(S.prepararFaxina(M)); let t = 0; for (; t < 200 && s.sujo.length; t++) { M.s.agenda.t = 0; anda(M, 1); } console.log('14 marcas limpas pela faxina em', t, 's'); assert.ok(t < 90); assert.ok(s.agenda.tarefas.find(q => q.id === 'faxina').feita);
  const c = sujo => { const q = { ...S.novoJogo(), confianca: 60, social: 20, membros: 9 }; return C.doDia(q, { tarefas: 5, feitas: 5, sujo }, { dia: 20 }).confianca; }; assert.equal(c(0) - c(12), 8); assert.equal(c(0), c(2)); assert.ok(LI.afasta(14) < .5 && LI.afasta(2) === 1); }
console.log('faxina, gerente e pastor auxiliar: tudo certo');
