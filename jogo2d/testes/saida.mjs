// Mede a saída depois do culto: gente acumulada na frente do palco, gente parada no caminho e tempo até esvaziar.
import * as S from '../src/sim.js'; import * as P from '../src/mapa.js';
import { COMPRAS, MISSOES } from '../src/dados.js';
const ate = n => Object.keys(COMPRAS).filter(k => !P.OBRAS.slice(n).includes(k) && !(k === 'coral' && !n) && !(k === 'luzes' && n < 3) && !(/^banco\d/.test(k) && +k.slice(5) > 8 + n * 4));
export function saida(n, sem, evento, estoque = 48) {
  const cultos = evento ? 13 : 15, M = S.criar(Object.assign(S.novoJogo(), { cultos, social: cultos, membros: 60, missao: MISSOES.length, caixa: 9000, dep: { cantina: estoque, loja: estoque }, compras: ate(n) }), sem), s = M.s; s.agenda.falta = ''; while (S.livres(M) > 0) s.agenda.vem.push([5000 + S.livres(M), 0]); Object.assign(M.heroi, { x: -92, y: 372 });
  for (let i = 0; i < 30 * 260 && S.podeCulto(M); i++) S.passo(M, 1 / 30); S.comecarCulto(M); for (let i = 0; i < 600; i++) S.passo(M, 1 / 30); S.fimDoLouvor(M); S.pregar(M, 0); const r = S.encerrar(M), onde = new Map(), fila = new Set(); let pico = 0, soma = 0, parado = 0, vazio = 0, pior = '';
  for (let i = 1; i < 30 * 150; i++) { S.passo(M, 1 / 30); for (const p of M.gente) if (p.estado === 'gazo') fila.add(p.id); const em = M.gente.filter(p => p.estado !== 'gazo' && p.y > P.PALCO.y1 - 10 && p.y < P.PALCO.y1 + 110 && Math.abs(p.x) < 220 && !['sentado', 'acomoda', 'levanta', 'ajeita', 'ajudante'].includes(p.estado)).length; pico = Math.max(pico, em); soma += em / 30;
    if (i % 30 === 0) for (const p of M.gente) { const o = onde.get(p.id), q = p.rota?.length && ['indo', 'cantina', 'loja', 'volta'].includes(p.estado) && !p.fixo; if (o && q && Math.hypot(o.x - p.x, o.y - p.y) < 8) { o.n++; if (o.n > parado) { parado = o.n; pior = `${p.estado} ${Math.round(p.x)},${Math.round(p.y)}`; } } else onde.set(p.id, { x: p.x, y: p.y, n: 0 }); }
    if (!vazio && S.tudoPronto(M)) { vazio = i / 30; break; } }
  return { n, pessoas: r.pessoas, naFila: fila.size, pico, acumulo: Math.round(soma), parado, pior, vazio: Math.round(vazio) };
}
if (process.argv[1].endsWith('saida.mjs')) for (const [n, sem, e] of [[0, 5], [0, 8, 1], [1, 5], [3, 5], [3, 8, 1]]) console.log(JSON.stringify(saida(n, sem, e)));
