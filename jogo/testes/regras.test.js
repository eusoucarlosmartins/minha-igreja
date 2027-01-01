// Testes das regras e simulação de partidas inteiras com perfis diferentes de jogador.
import assert from 'node:assert/strict';
import * as R from '../src/regras.js';
import { ITENS, TEMAS, ROUPAS, ESPACOS, AREAS, CULTOS, MUSICAS, IMPREVISTOS } from '../src/dados.js';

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
{ // cultos: pesos somam 1, condições, batismo, casamento, rotina e jogo salvo antigo
  for (const [k, c] of Object.entries(CULTOS)) assert.ok(Math.abs(Object.values(c.pesos).reduce((a, b) => a + b) - 1) < 1e-9, k);
  for (const i of IMPREVISTOS) { assert.equal(i.op.filter(o => o.area).length, 1); i.op.forEach(o => assert.ok(!o.area || AREAS[o.area])); }
  for (const m of Object.values(MUSICAS)) assert.ok(m.notas.every((n, i) => !i || n > m.notas[i - 1]));
  const r = sorteio(4), s = R.novoJogo('x', 0, r);
  assert.ok(R.podeCulto(s, 'batismo')); assert.ok(R.podeCulto(s, 'casamento')); assert.equal(R.podeCulto(s, 'oracao'), '');
  s.cultos = 1; const a = R.chegaPessoa(s, r), b = R.chegaPessoa(s, r); assert.equal(R.podeCulto(s, 'batismo'), '');
  R.fecharCulto(s, R.chamarPovo(s, r, 'batismo'), { acolhida: 1, louvor: 1, especial: 1, batizados: [a.id, b.id] }, r);
  assert.ok(a.batizado && b.batizado && !R.paraBatizar(s).some(p => p === a));
  R.fecharCulto(s, R.chamarPovo(s, r, 'oracao'), { acolhida: 0, louvor: 0, especial: 1, mensagem: 1 }, r); assert.ok(R.podeCulto(s, 'oracao'));
  s.noivos = [a.id, b.id]; R.fecharCulto(s, R.chamarPovo(s, r, 'casamento'), { acolhida: 1, louvor: 0, especial: 1 }, r); assert.ok(a.casado && b.casado);
  const f = [1, 2, 3].map(() => R.fecharCulto(s, R.chamarPovo(s, r), { acolhida: .5, louvor: .5, mensagem: .5 }, r)); assert.deepEqual(f.map(x => x.rotina), [false, false, true]);
  for (let i = 0; i < 30; i++) { assert.equal(R.sortearTemas(s, 'celebracao', r).length, 2); assert.ok(R.sortearTemas(s, 'jovens', r)[0].jovem); }
  const velho = R.novoJogo(); for (const k of ['ultimaVez', 'seguidos', 'noivos', 'vistos', 'ultImprevisto']) delete velho[k]; velho.pessoas.forEach(p => delete p.batizado);
  R.completar(velho); assert.equal(R.paraBatizar(velho).length, 0); R.fecharCulto(velho, R.chamarPovo(velho), { acolhida: 1, louvor: 1, mensagem: 1 });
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
const conta = {};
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
    const tipo = esperto ? ['casamento', 'batismo', 'ceia', 'oracao', 'jovens', 'celebracao'].find(t => !R.podeCulto(s, t) && (t !== 'jovens' || s.cansaco < 50)) : 'celebracao';
    conta[tipo] = (conta[tipo] || 0) + 1;
    R.fecharCulto(s, R.chamarPovo(s, r, tipo), { ...notas, especial: (notas.acolhida + notas.mensagem) / 2, batizados: R.paraBatizar(s).slice(0, 3).map(p => p.id) }, r);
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
console.log('cultos jogados', conta);
console.log('regras ok');
