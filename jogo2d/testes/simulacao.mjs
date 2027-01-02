// Joga partidas inteiras com o jogador automático e confere ritmo, travamentos e gente dentro de gente.
import assert from 'node:assert/strict';
import { partida } from './robo.mjs';
import { bate } from '../src/mapa.js';
import { FUNDO } from '../src/sim.js';
const min = t => (t / 60).toFixed(1), fim = [];
for (const [nome, semente, op] of [['ligeiro', 1, { culto: 36 }], ['ligeiro', 7, { culto: 36 }], ['calmo', 99, { culto: 55, acerto: .4, certo: .35 }], ['calmo', 2024, { culto: 55, acerto: .4, certo: .35 }]].filter((_, i) => !process.argv[2] || +process.argv[2] === i + 1)) { // node testes/simulacao.mjs 2 joga só a segunda partida: dá para rodar as quatro ao mesmo tempo
  let n = 0, juntos = 0, dentro = 0, medidas = 0, preso = new Map(), maior = 0, deve = 0;
  const r = partida(semente, { limite: 5400, ...op, aoPasso(M) { deve = Math.max(deve, M.s.devendo); if (++n % 5) return; const T = [M.heroi, ...M.gente]; medidas++; for (const p of T) { if (!['sentado', 'acomoda', 'levanta'].includes(p.estado) && bate(M.solidos, p.x, p.y, 7)) dentro++; if (['fila', 'sentado', 'ajudante', 'brinca', 'comPai'].includes(p.estado) || p.heroi || M.culto) { preso.delete(p); continue; } const a = preso.get(p); if (!a || Math.hypot(a.x - p.x, a.y - p.y) > 6) preso.set(p, { x: p.x, y: p.y, t: M.t }); else maior = Math.max(maior, M.t - a.t); } for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (Math.hypot(a.x - b.x, (a.y - b.y) * FUNDO) < (a.r + b.r) * .62) juntos++; } } });
  const M = r.M, m = r.marcos; fim.push(r.t); console.log(`${nome} ${semente}: cantina ${min(m.cantina)} | loja ${min(m.loja)} | Kids ${min(m.kids)} | mídia ${min(m.midia)} | tudo aberto ${min(m.estac)} min | ${M.s.cultos} cultos, ${M.s.membros} pessoas, ${M.s.talentos} talentos, ${M.s.palavras} palavras, sobra R$ ${M.s.caixa}, maior atraso R$ ${deve} | em móvel ${dentro}, juntos ${juntos}/${medidas}, mais tempo parado ${maior.toFixed(0)} s`);
  assert.ok(m.estac && m.festa, 'chega ao fim'); assert.ok(r.t < 75 * 60 && r.t > 32 * 60, 'ritmo: ' + min(r.t)); assert.ok(m.cantina < 20 * 60, 'a cantina abre cedo'); assert.ok(dentro <= 1, 'ninguém dentro de móvel (um instante de empurrão, no máximo): ' + dentro); assert.ok(juntos / medidas < .02, 'quase nunca encostam'); assert.ok(maior < 30, 'ninguém fica travado'); assert.ok(M.s.caixa >= 0);
}
console.log('simulação: média de', min(fim.reduce((a, b) => a + b) / fim.length), 'minutos até abrir tudo');
