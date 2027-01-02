// Continua a partida depois do estacionamento e mede as três ampliações: casa cheia, tempo e travamentos. Uso: node testes/ampliacoes.mjs [semente]
import assert from 'node:assert/strict';
import * as S from '../src/sim.js';
import { robo } from './robo.mjs';
import { COMPRAS, FIM_DO_SALAO } from '../src/dados.js';
const semente = +process.argv[2] || 3, s = S.novoJogo(); Object.assign(s, { compras: Object.keys(COMPRAS).slice(0, 20), cultos: 19, membros: 28, missao: FIM_DO_SALAO, caixa: 1500, convites: 120, recebidos: 300, maiorCulto: 24 });
const M = S.criar(s, semente), dedo = robo(M), dt = 1 / 30, dias = [], preso = new Map(); let t = 0, c = 0, maior = 0, n = 0, deve = 0;
while (t < 9000 && s.compras.length < Object.keys(COMPRAS).length) { t += dt; if (M.culto) { S.passo(M, dt); c += dt; if (c > 42) { M.culto.notas.forEach(x => { if (M.r() < .7) x.nota = 1; }); S.fimDoLouvor(M); const i = M.culto.tema.op.findIndex(o => o.ok); S.pregar(M, M.r() < .55 ? i : (i + 1) % 3); S.encerrar(M); c = 0; } } else { S.passo(M, dt, dedo(dt)); if (M.sobe >= 1) S.comecarCulto(M); if (S.tudoPronto(M)) S.encerrarDia(M); }
  for (const e of M.eventos) if (e.tipo === 'fechamento') dias.push(`${e.dia}: ${e.sentados}/${e.lugares} R$${e.receitas} m${e.igreja}`); else if (e.tipo === 'comprou' && /ampliar|coral|luzes/.test(e.k)) dias.push(`[${e.k} ${(t / 60).toFixed(0)} min]`); M.eventos.length = 0; deve = Math.max(deve, s.devendo);
  if (++n % 5 === 0) for (const p of M.gente) { if (['fila', 'sentado', 'ajudante', 'brinca', 'comPai'].includes(p.estado) || p.parou || M.culto) { preso.delete(p); continue; } const a = preso.get(p); if (!a || Math.hypot(a.x - p.x, a.y - p.y) > 6) preso.set(p, { x: p.x, y: p.y, t }); else maior = Math.max(maior, t - a.t); } }
console.log(`ampliações ${semente}: ${(t / 60).toFixed(0)} min, ${s.cultos - 19} dias, mais tempo parado ${maior.toFixed(0)} s, missão ${s.missao}, sobra R$ ${s.caixa}, maior atraso R$ ${deve}\n${dias.join(' | ')}`);
assert.equal(s.compras.length, Object.keys(COMPRAS).length, 'chega ao fim das obras'); assert.ok(maior < 40, 'ninguém fica travado');
