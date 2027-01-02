// Jogador automático: usa as mesmas regras e o mesmo dedo (direção) de quem joga. Serve para medir o ritmo do jogo.
import * as S from '../src/sim.js';
import * as P from '../src/mapa.js';
import { COMPRAS } from '../src/dados.js';
const D = Math.hypot;
export function robo(M, { esperto = true } = {}) {
  let sai = 0, foge, parado = 0, ux = 0, uy = 0, rota = [], alvo = null, calc = 0, para = 0; const H = M.heroi;
  const escolhe = () => { const s = M.s, pr = S.abertas(M).filter(k => S.falta(M, k) <= s.caixa).sort((a, b) => COMPRAS[a].preco - COMPRAS[b].preco)[0];
    if (S.atrasado(M) && s.caixa > 50) return P.PONTOS.computador; if (pr) return P.PLACAS[pr]; if (s.pilhas.cantina > 30) return P.PILHAS.cantina; if (s.pilhas.loja > 60) return P.PILHAS.loja;
    if (S.biblias(M).length) return S.biblias(M)[0];
    if (!S.podeCulto(M)) return P.PONTOS.pulpito;
    if (H.caixa) return S.ondeBuscar(M, H.caixa); if (S.caixasFora(M).length && !H.maos && M.s.agenda.fase === 'convidar') return P.ENTREGA;
    if (!H.maos && S.tarefaAlvo(M) && M.s.agenda.tarefas.some(q => !q.feita && q.id !== 'convites')) return S.tarefaAlvo(M);
    for (const [f, fonte, b, aj] of [['cantina', P.PONTOS.cafe, P.PONTOS.balcaoCafe, 'aCantina'], ['loja', P.PONTOS.estoque, P.PONTOS.balcaoLoja, 'aLoja']]) if (M.tem.has(f) && !S.serve(M, aj)) { if (H.maos === f && (H.n >= 4 || alvo === b)) return Object.assign(b, { dy: -40 }); if (s.est[f] < 3) { const o = S.ondeBuscar(M, f); if (o) return o; } }
    if (H.maos) return Object.assign(H.maos === 'cantina' ? P.PONTOS.balcaoCafe : P.PONTOS.balcaoLoja, { dy: -40 });
    if (M.filas.porta.length && !S.serve(M, 'recepcao')) return P.PONTOS.recepcao; const a = S.alvo(M); let b = null, d = 1e9; for (const p of M.gente) if (p.estado === 'passeio' && !p.recusou) { const q = D(p.x - H.x, p.y - H.y); if (q < d) { d = q; b = p; } } return b && S.livres(M) > 0 && ['convidar', 'chegada'].includes(M.s.agenda.fase) ? b : a || P.PONTOS.recepcao; };
  return dt => { if (D(H.x - P.PONTOS.computador.x, H.y - P.PONTOS.computador.y) < 30 && M.parado > .15) { S.pagarContas(M); S.pedirAjuda(M); if (M.s.caixa > S.cestas(M).v * 1.5 && M.s.cultos >= 8 && S.diaN(M.s) - M.s.social > 3) S.entregarCestas(M); for (const f of ['cantina', 'loja']) while (S.guardado(M.s, f) < 36 && !S.comprarReposicao(M, f)); } calc -= dt; if (calc <= 0) { const a = escolhe(); calc = .35; alvo = a; rota = P.caminho(M.grade, H.x, H.y, a.x, a.y + (a.dy || 0)) || []; if (rota.length > 1 && P.avista(M.grade, H, rota[1])) rota.shift(); }
    while (rota.length && D(rota[0].x - H.x, rota[0].y - H.y) < 7) rota.shift(); if (!rota.length) return { x: 0, y: 0 }; if (sai > 0) { sai -= dt; return foge; } parado = D(H.x - ux, H.y - uy) < .3 ? parado + dt : 0; ux = H.x; uy = H.y; if (parado > .5) { parado = 0; sai = .35; const a = M.r() * 6.28; foge = { x: Math.cos(a), y: Math.sin(a) }; } const q = rota[0], d = D(q.x - H.x, q.y - H.y); return { x: (q.x - H.x) / d, y: (q.y - H.y) / d }; };
}
// joga até o fim das compras. culto = segundos que a pessoa gasta em cada culto
export function partida(semente, { limite = 1800, culto = 42, acerto = .75, certo = .6, aoPasso, jogo, ...op } = {}) {
  const M = S.criar(jogo || S.novoJogo(), semente), dedo = robo(M, op), marcos = {}; let t = 0, c = 0; const dt = 1 / 30; M.s.recebidos = 0;
  while (t < limite) { t += dt; if (M.culto) { S.passo(M, dt); c += dt; if (c > culto) { M.culto.notas.forEach(n => { if (M.r() < acerto) n.nota = 1; }); S.fimDoLouvor(M); const i = M.culto.tema.op.findIndex(o => o.ok); S.pregar(M, M.r() < certo ? i : (i + 1) % 3); S.encerrar(M); c = 0; } } else { S.passo(M, dt, dedo(dt)); if (M.sobe >= 1) S.comecarCulto(M); if (S.tudoPronto(M) || (S.podeEncerrar(M) && M.s.agenda.t > 75)) S.encerrarDia(M); }
    for (const e of M.eventos) if (e.tipo === 'comprou') marcos[e.k] = Math.round(t); else if (e.tipo === 'festa') marcos.festa = Math.round(t); M.eventos.length = 0; aoPasso?.(M, t); if (marcos.festa && Object.keys(marcos).length > 20) break; }
  return { M, t, marcos };
}
