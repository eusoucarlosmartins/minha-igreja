// Testes das regras e simulação de partidas inteiras com perfis diferentes de jogador.
import assert from 'node:assert/strict';
import * as R from '../src/regras.js';
import { ITENS, TEMAS, ROUPAS, ESPACOS, AREAS } from '../src/dados.js';

const sorteio = semente => () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const s0 = R.novoJogo();
s0.itens.forEach(i => assert.ok(R.cabe(s0, i, i), 'móvel inicial em lugar válido'));
assert.equal(R.totais(s0).lugares, 6);
assert.ok(!R.cabe(s0, { t: 'plastica', x: 0, z: -3.9, r: 0 }), 'púlpito bloqueia');
assert.ok(!R.cabe(s0, { t: 'plastica', x: 9, z: 0, r: 0 }), 'fora da sala');
R.agir(s0, 'preparar'); assert.ok(R.agir(s0, 'preparar')); R.agir(s0, 'visitar');
assert.equal(s0.acoes, 0); assert.ok(R.agir(s0, 'convidar'), 'sem tempo');
{ // equipe: convidar gasta tempo, área tem limite e cansaço obriga pausa
  const s = R.novoJogo('x', 0, sorteio(9)), [a, b] = s.pessoas;
  assert.ok(a.q.instrumento >= 8 && b.q.carisma >= 8 && Object.values(a.q).every(n => n >= 1 && n <= 10));
  assert.ok(R.escalar(s, a.id, 'louvor'), 'precisa convidar antes');
  assert.equal(R.convidarParaServir(s, a.id), ''); assert.equal(s.acoes, 1); assert.equal(R.escalar(s, a.id, 'louvor'), '');
  const antes = R.totais(s).louvor; s.itens.push({ t: 'violao', x: -2.5, z: -4.5, r: 0 }); assert.equal(R.totais(s).louvor, antes + 14);
  R.escalar(s, a.id, null); assert.ok(R.totais(s).louvor <= 5); R.escalar(s, a.id, 'midia');
  for (let i = 0; i < 16 && a.area; i++) R.fecharCulto(s, R.chamarPovo(s), { acolhida: 1, louvor: 1, mensagem: 1 });
  assert.equal(a.area, null); assert.ok(R.escalar(s, a.id, 'louvor'), 'precisa descansar');
}
TEMAS.forEach(t => assert.equal(t.op.length, 3));
Object.values(ROUPAS).forEach(r => assert.ok(r.premium ? r.preco === undefined : r.preco >= 0));
{ // a sala comporta gente suficiente para a meta, usando o lugar sugerido
  const s = R.novoJogo();
  for (let i = 0; i < 12; i++) { const v = R.acharVaga(s, 'plastica'); assert.ok(v && R.cabe(s, v), 'vaga ' + i); s.itens.push(v); }
  for (const t of Object.keys(ITENS).filter(t => !ITENS[t].lugar)) { const v = R.acharVaga(s, t); assert.ok(v && R.cabe(s, v), t); s.itens.push(v); }
  // mudança: bloqueada sem a meta; depois tudo cabe no salão
  assert.ok(R.ocupar(s, 'salao', 'alugar')); assert.ok(R.ocupar(s, 'templo', 'alugar'));
  Object.assign(s, { membros: 15, comunhao: 60, caixa: 1500 });
  assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); assert.equal(s.caixa, 300);
  s.itens.forEach(i => assert.ok(R.cabe(s, i, i), 'cabe no salão: ' + i.t));
  for (let i = 0; i < 22; i++) { const v = R.acharVaga(s, 'plastica'); assert.ok(v, 'salão vaga ' + i); s.itens.push(v); }
  s.caixa = 14000; assert.equal(R.ocupar(s, 'salao', 'comprar'), ''); assert.equal(s.proprio, true); assert.equal(s.caixa, 0);
}
function partida(semente, notas, esperto) {
  const r = sorteio(semente), s = R.novoJogo('x', 0, r);
  for (let w = 1; w <= 80; w++) {
    if (esperto) { // recruta e escala no dom, com rodízio
      for (const p of s.pessoas) { const d = Object.keys(AREAS).sort((x, y) => R.notaNa(p, y) - R.notaNa(p, x))[0];
        if (!p.serve && s.acoes === 2 && w > 1) R.convidarParaServir(s, p.id);
        if (p.serve) R.escalar(s, p.id, p.energia < 35 ? null : p.energia > 70 ? d : p.area); }
    }
    for (let k = 0; k < 2; k++) {
      const a = esperto ? (s.cansaco > 60 ? 'descansar' : s.caixa < 0 ? 'bazar' : k ? (s.comunhao < 65 ? 'visitar' : 'preparar') : 'convidar') : ['convidar', 'bazar', 'descansar', 'visitar'][Math.floor(r() * 4)];
      R.agir(s, a);
    }
    if (esperto) {
      const falta = () => R.totais(s).lugares < s.membros + 3;
      while (falta() && s.caixa > 60) { const v = R.acharVaga(s, 'plastica'); if (!v) break; s.itens.push(v); s.caixa -= 35; }
      for (const t of ['cafe', 'microfone', 'violao']) if (!s.itens.some(i => i.t === t) && s.caixa > ITENS[t].preco + 120) { const v = R.acharVaga(s, t); if (v) s.itens.push(v); s.caixa -= ITENS[t].preco; }
    }
    R.fecharCulto(s, R.chamarPovo(s, r), notas, r);
    assert.ok(Number.isFinite(s.caixa) && s.membros >= 3);
    if (R.metaCumprida(s)) { if (s.espaco === 'sala') { s.w1 = w; assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); } else return { w, s }; }
  }
  return { w: Infinity, s };
}
for (const [nome, n, e] of [['bom', { acolhida: .9, louvor: .85, mensagem: 1 }, 1], ['mediano', { acolhida: .6, louvor: .5, mensagem: .5 }, 1], ['distraído', { acolhida: .2, louvor: .2, mensagem: .3 }, 0]]) {
  const p = Array.from({ length: 200 }, (_, i) => partida(i * 77 + 5, n, e));
  const med = f => { const a = p.map(f).sort((a, b) => a - b); return `${a[100]} (${a[10]}-${a[190]})`; };
  console.log(nome.padEnd(10), 'semana da mudança:', med(x => x.s.w1 ?? Infinity), '| fim do protótipo:', med(x => x.w), '| menor caixa final', Math.min(...p.map(x => x.s.caixa)));
}
console.log('regras ok');
