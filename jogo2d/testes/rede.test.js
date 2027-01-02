import assert from 'node:assert/strict';
import * as S from '../src/sim.js';
import * as R from '../src/rede.js';
import { COMPRAS } from '../src/dados.js';
const cheia = (d = {}) => Object.assign(S.novoJogo('Vida'), { rede: R.nova(), compras: Object.keys(COMPRAS), membros: 80, maiorCulto: 60, cultos: 60, caixa: 20000, talentos: 90, aprendidas: ['a'], missao: 40, auxiliar: { id: 'marcos', preparo: 3, dia: 1, cultos: 8, dirigiu: -9 } }, d);
assert.equal(R.podeAbrir(cheia({ compras: ['som'] })), 'ampliar'); assert.equal(R.podeAbrir(cheia({ auxiliar: null })), 'pastor'); assert.equal(R.podeAbrir(cheia({ caixa: 100 })), 'caixa');
const s = cheia(), eu = s; assert.ok(R.abrirIgreja(s, 'praia')); assert.ok(s === eu); assert.equal(s.caixa, R.ABRIR.leva); assert.equal(s.membros, 0); assert.deepEqual(s.compras, []); assert.equal(s.auxiliar, null); assert.equal(s.confianca, 100); assert.equal(s.talentos, 90); assert.deepEqual(s.aprendidas, ['a']); assert.equal(s.igreja, 'Vida'); assert.equal(s.rede.outras.inicio.membros, 80); assert.equal(s.rede.outras.inicio.caixa, 3500);
// a igreja nova funciona com as regras de sempre
{ const M = S.criar(s, 3); for (let i = 0; i < 600; i++) S.passo(M, 1 / 30); assert.ok(M.gente.length); }
// longe: manda a parte dela; sem visita, a confiança cai e o valor também, sem zerar
const um = R.diaDasOutras(s); assert.ok(um.total > 0 && s.caixa === R.ABRIR.leva + um.total); let u; for (let i = 0; i < 40; i++) u = R.diaDasOutras(s); assert.equal(s.rede.outras.inicio.confianca, R.VISITA.minimo); assert.ok(u.total > 0 && u.total < um.total); console.log('manda por dia:', um.total, 'e sem visita:', u.total);
// só volta se a igreja de agora tiver pastor; ida e volta não perde nada
assert.equal(R.podeIr(s, 'inicio'), 'pastor'); s.auxiliar = { id: 'andre', preparo: 3, dia: 1, cultos: 0, dirigiu: -9 }; s.agenda = null; s.membros = 7; const cx = s.caixa; assert.ok(R.visitar(s, 'inicio')); assert.equal(s.membros, 80); assert.equal(s.rede.outras.praia.membros, 7); assert.equal(s.rede.outras.praia.caixa, cx); assert.equal(s.confianca, R.VISITA.minimo + R.VISITA.ganha); assert.equal(s.longe, undefined);
assert.ok(R.visitar(s, 'praia')); assert.equal(s.membros, 7); assert.equal(s.caixa, cx);
// três igrejas: bispo. Jogo salvo estragado volta ao normal
assert.equal(R.titulo(s), 'pastor'); Object.assign(s, { compras: Object.keys(COMPRAS), caixa: 30000 }); assert.ok(R.abrirIgreja(s, 'serra')); assert.equal(R.titulo(s), 'bispo'); assert.deepEqual(R.livres(s), ['centro']);
{ const x = { rede: { atual: 'lua', outras: {} } }; R.confere(x); assert.equal(x.rede.atual, 'inicio'); const y = { rede: { atual: 'praia', outras: { praia: {}, inicio: { confianca: 50, compras: [] }, z: 1 } } }; R.confere(y); assert.deepEqual(Object.keys(y.rede.outras), ['inicio']); }
console.log('tamanho salvo:', JSON.stringify(s).length); console.log('rede de igrejas: tudo certo');
