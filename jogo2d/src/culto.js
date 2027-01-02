// Culto: ritmo do louvor, escolha da palavra e o que fica de cada culto. Sem tela, testado em Node.
import { CANCOES } from '../../jogo/src/cancoes.js';
import { TEMAS } from '../../jogo/src/dados.js';
import { PALAVRA } from '../../jogo/src/palavra.js';
import * as TA from '../../jogo/src/talentos.js';

export const JANELA = .2, LOUVOR = 15; // segundos de tolerância no toque e de louvor por culto

// uma nota a cada tempo nas músicas calmas e a cada dois tempos nas rápidas, sempre em cima da batida
export function notas(id) { const c = CANCOES[id], passo = 60 / c.bpm * (c.bpm > 95 ? 2 : 1), l = []; for (let t = c.inicio; t < LOUVOR; t += passo) if (t > 1.6) l.push({ t, feito: false }); return l; }
// devolve a nota acertada ou null; quem está longe da batida não perde nada
export function tocar(l, t) { let m = null; for (const n of l) if (!n.feito && Math.abs(n.t - t) < JANELA && (!m || Math.abs(n.t - t) < Math.abs(m.t - t))) m = n; if (m) { m.feito = true; m.nota = Math.abs(m.t - t) < .09 ? 1 : .8; } return m; }
export const notaDoLouvor = l => (l.length ? l.reduce((a, n) => a + (n.nota || 0), 0) / l.length : 0);
export const verso = (id, t) => { const l = CANCOES[id].letra; let v = l[0][1]; for (const [q, x] of l) if (t >= q - .1) v = x; return v; };
// rodízio: a que foi cantada há mais tempo vem primeiro
export function proximaCancao(s) { const ids = Object.keys(CANCOES), o = id => s.cantadas.lastIndexOf(id), id = ids.sort((a, b) => o(a) - o(b))[0]; s.cantadas = [...s.cantadas.filter(x => x !== id), id]; return id; }

// situação da semana e três caminhos; a primeira opção de TEMAS é a que mais ajuda
export function sortearTema(s, r) {
  let l = TEMAS.map((t, i) => i).filter(i => !s.vistos.includes(i)); const nova = i => TEMAS[i].op.some(o => !TA.refs(s).includes(PALAVRA[o][0])), b = l.filter(nova); if (b.length) l = b;
  const i = l[Math.floor(r() * l.length)]; s.vistos = [...s.vistos, i].slice(-9);
  const op = TEMAS[i].op.map((t, k) => ({ t, ok: !k })); for (let k = op.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [op[k], op[j]] = [op[j], op[k]]; }
  return { caso: TEMAS[i].caso, op, certa: TEMAS[i].op[0] };
}
// lidas = as que apareceram inteiras na tela. Palavra nova dá talentos; repetir a mesma passagem não
export function aprender(s, tema, k) { const o = tema.op[k], lidas = o.ok ? [o.t] : [o.t, tema.certa], antes = TA.refs(s).length, tal = TA.doCulto(s, { palavras: lidas, certas: o.ok ? 1 : 0 }, 0, true); s.palavras = TA.refs(s).length; return { ok: o.ok, lidas, talentos: tal, novas: s.palavras - antes }; }
// visitantes que decidem voltar: depende do acolhimento e do culto, nunca de dinheiro
export const chanceDeVoltar = (q, kids) => .1 + q * .2 + (kids ? .08 : 0);
