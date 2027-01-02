// As pessoas: cabeça grande, corpo pequeno, contorno verde-escuro. Cada parte é uma imagem; o movimento junta as partes.
import { T, assar, por, caixa, bloco, pinta, disco, bola, risco, linha, mancha, dentro, tom } from './tinta.js';
import { PELES, CORES_CABELO, ROUPAS, BONES } from '../dados.js';
import * as MARCA from '../../../jogo/src/marca.js';
let marca = MARCA.PADRAO;
export function marcaDaIgreja(m) { marca = MARCA.valida(m) || MARCA.PADRAO; const c = MARCA.CORES[marca.cor]; Object.assign(ROUPAS.cIgreja, { a: c.fundo, b: c.tinta }); }

const L = 2.3;
const calota = (g, lado) => () => { g.beginPath(); if (lado === 'f') { g.moveTo(-19.5, 1); g.bezierCurveTo(-23, -27, 23, -27, 19.5, 1); g.lineTo(15.5, -3); g.bezierCurveTo(14, -9, 8, -12, 2, -10.5); g.bezierCurveTo(-4, -9, -10, -9.5, -13, -7); g.lineTo(-16, -2); } else if (lado === 's') { g.moveTo(15, -8); g.bezierCurveTo(14, -27, -23, -27, -20, 2); g.bezierCurveTo(-19.5, 8, -16, 11, -12, 11); g.lineTo(-9, 1); g.bezierCurveTo(-7, -5, 0, -8, 15, -8); } else { g.moveTo(-19.5, 3); g.bezierCurveTo(-23, -27, 23, -27, 19.5, 3); g.bezierCurveTo(18, 11, 11, 13, 0, 13); g.bezierCurveTo(-11, 13, -18, 11, -19.5, 3); } g.closePath(); };
const bolas = (g, l) => l.map(([x, y, r]) => () => bola(g, x, y, r));
const CACHOS = { f: [[-17, -3, 5], [-16, -11, 6], [-9, -17, 6.5], [0, -19, 7], [9, -17, 6.5], [16, -11, 6], [17, -3, 5], [-6, -11, 5], [5, -11, 5.5], [0, -13, 6], [12, -10, 4.5], [-12, -9, 4.5]], s: [[-17, 4, 6], [-19, -5, 6], [-15, -13, 7], [-7, -18, 7], [3, -18, 7], [11, -13, 6], [-10, -6, 7], [0, -11, 7], [-13, 9, 5]], b: [[-17, 3, 6], [-17, -7, 6.5], [-11, -15, 7], [0, -18, 7.5], [11, -15, 7], [17, -7, 6.5], [17, 3, 6], [-9, 9, 6], [0, 10, 6], [9, 9, 6], [-7, -2, 9], [7, -2, 9], [0, -8, 9]] };
// atras: o que fica por trás da cabeça; frente: por cima
const SOLTOS = ['longo', 'chanel', 'trancas']; // caem por trás do corpo
function cabeloAtras(g, id, d, cor) {
  const s = d === 's'; if (id === 'longo') { mancha(g, cor, L, () => caixa(g, s ? -22 : -22.5, -19, s ? 30 : 45, 46, 17)); } else if (id === 'chanel') { mancha(g, cor, L, () => caixa(g, s ? -22 : -23, -19, s ? 30 : 46, 35, 13)); }
  else if (id === 'black' && d !== 'b') { mancha(g, cor, L, () => bola(g, s ? -3 : 0, -7, 26, 24)); } else if (id === 'coque' && d !== 's') { mancha(g, cor, L, () => bola(g, 0, -23, 9, 8)); } else if (id === 'coque') { mancha(g, cor, L, () => bola(g, -13, -19, 9, 8.5)); }
  else if (id === 'rabo' && d === 'f') mancha(g, cor, L, () => bola(g, 19, 2, 6.5, 13, -.35)); else if (id === 'rabo' && s) mancha(g, cor, L, () => bola(g, -22, 4, 7, 14, .3));
  else if (id === 'trancas' && d !== 'b') for (const l of s ? [-1] : [-1, 1]) for (let i = 0; i < 4; i++) mancha(g, cor, L, () => bola(g, l * (s ? 15 : 19), 6 + i * 6.5, 4.6 - i * .35, 4.4));
}
function cabeloFrente(g, id, d, cor) {
  const luz = tom(cor, .22), brilho = () => { if (d === 'b') return; g.strokeStyle = luz; g.lineWidth = 2.2; g.beginPath(); g.arc(d === 's' ? -5 : -3, -2, 16.5, -2.5, -1.75); g.stroke(); };
  if (id === 'careca') { g.strokeStyle = '#ffffff66'; g.lineWidth = 2.6; g.beginPath(); g.arc(d === 'b' ? 4 : -4, -2, 13, -2.3, -1.7); g.stroke(); return; }
  if (id === 'cacheado') { mancha(g, cor, L, ...bolas(g, CACHOS[d])); g.fillStyle = luz; for (const [x, y] of d === 'b' ? [[-6, -13], [6, -14], [-9, 2]] : [[-8, -18], [1, -20], [9, -17]]) { bola(g, x - 1, y - 1, 1.7); g.fill(); } return; }
  if (id === 'black') { if (d === 'b') { mancha(g, cor, L, () => bola(g, 0, -4, 26, 23)); g.fillStyle = luz; for (const [x, y] of [[-10, -14], [0, -19], [9, -13], [-4, -5], [12, -3], [-14, -2]]) { bola(g, x, y, 1.5); g.fill(); } } else { calota(g, d)(); g.fillStyle = cor; g.fill(); g.fillStyle = luz; for (const [x, y] of [[-12, -20], [-3, -24], [7, -22], [15, -15], [-18, -11]]) { bola(g, x + (d === 's' ? -4 : 0), y, 1.5); g.fill(); } } return; }
  const formas = [calota(g, d)]; if (id === 'topete' && d !== 'b') formas.push(() => { g.beginPath(); const s = d === 's' ? 3 : 0; g.moveTo(-10 + s, -16); g.bezierCurveTo(-6 + s, -29, 16 + s, -31, 17 + s, -18); g.bezierCurveTo(17 + s, -13, 12 + s, -11, 8 + s, -11); g.closePath(); }); else if (id === 'topete') formas.push(() => bola(g, 4, -19, 11, 7));
  if (d === 'b' && id === 'longo') formas.push(() => caixa(g, -21, -10, 42, 37, 15)); if (d === 'b' && id === 'chanel') formas.push(() => caixa(g, -22, -10, 44, 26, 11));
  mancha(g, cor, L, ...formas); brilho();
  if (d === 'b' && id === 'rabo') { mancha(g, cor, L, () => bola(g, 0, 11, 7, 15)); bloco(g, -5, -3, 10, 5, 2, '#e8622c', 1.8); } if (d === 'b' && id === 'coque') { mancha(g, cor, L, () => bola(g, 0, -15, 9.5, 8.5)); g.strokeStyle = luz; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -15, 5, 3.6, 5.4); g.stroke(); }
  if (d === 'b' && id === 'trancas') { risco(g, tom(cor, -.35), 1.6, [0, -20], [0, 10]); for (const l of [-1, 1]) for (let i = 0; i < 4; i++) mancha(g, cor, L, () => bola(g, l * 11, 11 + i * 6, 4.4, 4.2)); }
  if (id === 'trancas' && d !== 'b') for (const l of d === 's' ? [-15] : [-19, 19]) disco(g, l, 27, 2.6, 2.6, '#f2a03d', 1.6);
  if (id === 'coque' && d === 'f') risco(g, tom(cor, -.3), 1.5, [-4, -17], [-7, -11]);
}
function olho(g, x, y, modo, fino = 1) { if (modo === 'pisca' || modo === 'feliz' || modo === 'ora') { g.strokeStyle = T; g.lineWidth = 2.1; g.beginPath(); modo === 'feliz' ? g.arc(x, y + 2, 3 * fino, 3.5, 5.9) : g.arc(x, y - 1, 3 * fino, .35, 2.8); g.stroke(); return; } g.fillStyle = '#22201f'; bola(g, x, y, 2.7 * fino, 3.7); g.fill(); g.fillStyle = '#fff'; bola(g, x + .8 * fino, y - 1.4, 1.05 * fino, 1.2); g.fill(); }
// d: f frente, s lado (olhando para a direita), b costas. modo: normal, pisca, feliz, canta, ora
function cabeca(g, a, d, modo) {
  const pele = PELES[a.pele], sombra = tom(pele, -.16), cor = CORES_CABELO[a.corCabelo]; if (!SOLTOS.includes(a.cabelo)) cabeloAtras(g, a.cabelo, d, cor);
  if (d !== 's') for (const l of [-1, 1]) { disco(g, l * 18.5, 2, 3.6, 4.4, pele, L); }
  caixa(g, -18.5, -18, 37, 35, 16); pinta(g, pele, L); dentro(g, () => caixa(g, -18.5, -18, 37, 35, 16), () => { g.fillStyle = sombra; g.beginPath(); g.ellipse(d === 's' ? 2 : 0, 20, 22, 7.5, 0, 0, 7); g.fill(); });
  if (d !== 'b') { const s = d === 's' ? 5.5 : 0, y = 2.5;
    g.fillStyle = a.pele > 3 ? '#d4583a55' : '#f0664a5a'; bola(g, s - 11 + (s ? 2 : 0), y + 6.5, 3.6, 2.4); g.fill(); bola(g, s + (s ? 10 : 11), y + 6.5, s ? 2.2 : 3.6, 2.4); g.fill();
    olho(g, s - 6.8 + (s ? 1.5 : 0), y, modo); olho(g, s + 6.8 + (s ? .7 : 0), y, modo, s ? .85 : 1);
    if (a.mulher && !['feliz', 'pisca', 'ora'].includes(modo)) { g.strokeStyle = T; g.lineWidth = 1.5; for (const l of s ? [1] : [-1, 1]) { g.beginPath(); g.moveTo(s + l * 8.8 + (s ? .6 : 0), y - 2.6); g.lineTo(s + l * 11 + (s ? .4 : 0), y - 4.2); g.stroke(); } }
    g.strokeStyle = tom(cor, a.corCabelo === 5 ? -.25 : 0); g.lineWidth = 1.9; for (const l of [-1, 1]) { const x = s + l * 6.8 + (s && l < 0 ? 1.5 : 0); g.beginPath(); g.moveTo(x - 2.8, y - 6.6 + (modo === 'canta' ? -1 : 0) + (l > 0 ? -.4 : .3)); g.quadraticCurveTo(x, y - 8 + (modo === 'canta' ? -1 : 0), x + 2.8, y - 6.6 + (modo === 'canta' ? -1 : 0) + (l > 0 ? .3 : -.4)); g.stroke(); }
    if (a.barba) { mancha(g, cor, 1.4, () => { g.beginPath(); g.moveTo(-17 + (s ? 3 : 0), 5); g.bezierCurveTo(-16, 20, 16, 20, 17, 5); g.bezierCurveTo(13, 8, 9 + s, 6.5, s, 6.5); g.bezierCurveTo(s - 9, 6.5, -13, 8, -17 + (s ? 3 : 0), 5); g.closePath(); }); }
    const by = y + 7.5; if (modo === 'canta') { disco(g, s, by + .8, 3.6, 3.9, '#7c2b27', 1.8); g.fillStyle = '#f08a7a'; bola(g, s, by + 2.8, 2.2, 1.3); g.fill(); } else if (modo === 'feliz') { g.beginPath(); g.moveTo(s - 4.6, by - 1); g.quadraticCurveTo(s, by + 6.6, s + 4.6, by - 1); g.closePath(); pinta(g, '#7c2b27', 1.8); } else { g.strokeStyle = a.barba ? '#fff3d9' : T; g.lineWidth = 1.9; g.beginPath(); g.arc(s, by - 2.4, 3.9, .5, 2.64); g.stroke(); }
    if (a.oculos) { g.strokeStyle = '#2b2622'; g.lineWidth = 1.7; for (const l of [-1, 1]) { const x = s + l * 6.8 + (s && l < 0 ? 1.2 : 0); caixa(g, x - 5.2, y - 4.6, 10.4, 9.6, 4); g.fillStyle = '#ffffff30'; g.fill(); g.stroke(); } risco(g, '#2b2622', 1.7, [s - 1.6, y - .6], [s + 1.6, y - .6]); } }
  cabeloFrente(g, a.cabelo, d, cor); if (a.bone) bone(g, a.bone, d); if (d === 's' && !['longo', 'chanel', 'black'].includes(a.cabelo)) { disco(g, -6.5, 3.5, 3.3, 4.2, pele, L * .85); }
}
// boné: copa por cima do cabelo e aba para onde a pessoa olha
function bone(g, id, d) {
  const b = BONES[id] || { a: '#f6c650', b: '#fff8e8', escrito: '' }, x = d === 's' ? -2 : 0; mancha(g, b.a, L, () => { g.beginPath(); g.moveTo(x - 20.5, -5); g.bezierCurveTo(x - 23, -31, x + 23, -31, x + 20.5, -5); g.closePath(); });
  if (d === 'b') { g.beginPath(); g.arc(0, -4, 6, 3.3, 6.12); g.strokeStyle = T; g.lineWidth = 1.8; g.stroke(); } else { d === 's' ? caixa(g, 4, -9, 27, 6, 3) : caixa(g, -19, -9.5, 38, 7, 3.5); pinta(g, tom(b.a, -.14), L); }
  const y = -16, s = d === 's' ? 5 : 0; if (!b.escrito) return; if (b.escrito === '+') { g.fillStyle = b.b; g.fillRect(s - 1.3, y - 6, 2.6, 11); g.fillRect(s - 4, y - 3.2, 8, 2.6); } else letras(g, [b.escrito], s, y + 3.6, b.escrito.length > 3 ? 8.4 : 10.5, b.b, 30);
}
let vira = false; // quem anda para a esquerda é desenhado ao contrário; a letra é virada de volta
function letras(g, l, x, y, tam, cor, larg) { if (vira) { g.save(); g.scale(-1, 1); x = -x; } g.fillStyle = cor; g.font = `800 ${tam}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; l.forEach((t, i) => g.fillText(t, x, y + i * tam * .86, larg)); if (vira) g.restore(); }
// ---- corpo ----
function frase(g, v, d) { // menor quando a pessoa está de lado
  const s = d === 's' ? 3 : 0; if (v.escrito === 'igreja') { MARCA.simbolo(g, marca.simbolo, s - 7, d === 'b' ? -29 : -26, 14, v.b); return; }
  const n = Math.max(...v.escrito.map(t => t.length)), t = v.escrito.length > 1 ? 7.6 : n < 4 ? 13 : 9; letras(g, v.escrito, s, (v.escrito.length > 1 ? -19.4 : -15.4) - (d === 'b' ? 1.5 : 0), t, v.b, d === 's' ? 15 : 19.5);
}
function corpo(g, a, d) {
  const v = a.veste, saia = v.tipo === 'vestido', fm = () => { g.beginPath(); if (saia) { g.moveTo(-9, -31); g.quadraticCurveTo(0, -34, 9, -31); g.lineTo(11, -19); g.lineTo(16, -5.5); g.quadraticCurveTo(0, -1.5, -16, -5.5); g.lineTo(-11, -19); } else { g.moveTo(-10, -31); g.quadraticCurveTo(0, -34, 10, -31); g.lineTo(12.2, -12); g.quadraticCurveTo(0, -7, -12.2, -12); } g.closePath(); };
  fm(); pinta(g, v.a, L); dentro(g, fm, () => { g.fillStyle = tom(v.a, -.17); g.beginPath(); g.ellipse(d === 's' ? -12 : -11, -14, 7, 20, .1, 0, 7); g.fill(); if (v.flores) { const r = [[-6, -24], [4, -27], [7, -16], [-3, -14], [-10, -9], [2, -6], [11, -8]]; for (const [x, y] of r) { g.fillStyle = v.b; bola(g, x, y, 1.9); g.fill(); g.fillStyle = '#f2a03d'; bola(g, x, y, .8); g.fill(); } } });
  if (d === 'b') { if (v.escrito) frase(g, v, d); if (v.tipo === 'moletom') { g.beginPath(); g.ellipse(0, -29, 9, 5.5, 0, 0, 7); pinta(g, tom(v.a, -.1), 1.9); } else if (v.tipo === 'terno' || v.tipo === 'jaqueta') risco(g, tom(v.a, -.3), 1.6, [0, -16], [0, -9]); return; }
  const s = d === 's' ? 4 : 0;
  if (v.tipo === 'terno' || v.tipo === 'jaqueta') { linha(g, [s - 5, -32], [s + 5, -32], [s, v.tipo === 'terno' ? -18 : -9]); g.closePath(); pinta(g, v.b, 1.6); if (v.gravata) { linha(g, [s - 1.6, -30.5], [s + 1.6, -30.5], [s + 2.2, -22], [s, -19], [s - 2.2, -22]); g.closePath(); pinta(g, v.gravata, 1.3); } g.strokeStyle = tom(v.a, -.4); g.lineWidth = 1.6; risco(g, tom(v.a, -.4), 1.6, [s, -18], [s, -10]); if (v.tipo === 'jaqueta') { risco(g, tom(v.a, .35), 1.3, [s - 7, -20], [s - 4, -20]); risco(g, tom(v.a, .35), 1.3, [s + 4, -20], [s + 7, -20]); } }
  else if (v.tipo === 'camisa') { linha(g, [s - 5, -32], [s, -27], [s + 5, -32]); g.strokeStyle = tom(v.a, -.35); g.lineWidth = 1.7; g.stroke(); risco(g, tom(v.a, -.3), 1.3, [s, -27], [s, -10]); g.fillStyle = v.b; for (const y of [-23, -18, -13]) { bola(g, s, y, 1.15); g.fill(); } }
  else if (v.tipo === 'camiseta') { g.beginPath(); g.arc(s, -32, 4.6, .1, 3.04); pinta(g, PELES[a.pele], 1.5); if (v.escrito) frase(g, v, d); else { g.fillStyle = v.b; g.fillRect(s - 1.1, -24, 2.2, 8.4); g.fillRect(s - 3.4, -21.6, 6.8, 2.2); } }
  else if (v.tipo === 'moletom') { g.beginPath(); g.arc(s, -32, 5.4, .1, 3.04); pinta(g, tom(v.a, -.2), 1.5); risco(g, v.b, 1.4, [s - 2, -27], [s - 2.4, -22]); risco(g, v.b, 1.4, [s + 2, -27], [s + 2.4, -22]); g.beginPath(); g.arc(s, -11, 5.5, 3.3, 6.1); g.strokeStyle = tom(v.a, -.35); g.lineWidth = 1.5; g.stroke(); }
  else { g.beginPath(); g.arc(s, -32, 4.6, .1, 3.04); pinta(g, PELES[a.pele], 1.5); risco(g, v.b, 2.2, [-10.3, -19.5], [10.3, -19.5]); }
}
const perna = (g, a) => { const v = a.veste; bloco(g, -4, -2, 8, 12, 3, v.tipo === 'vestido' ? PELES[a.pele] : v.c, L); caixa(g, -4.6, 6.4, 10, 5.4, 2.6); pinta(g, v.sapato || '#3a2b27', L * .9); };
const braco = (g, a) => { const v = a.veste, curta = ['camiseta', 'vestido'].includes(v.tipo), p = PELES[a.pele]; bloco(g, -3.6, -2.4, 7.2, 17, 3.6, curta ? p : v.a, L); if (curta) bloco(g, -4.1, -2.8, 8.2, 8.5, 3.6, v.a, L * .85); disco(g, 0, 14.6, 3.7, 3.6, p, L * .9); };

const chave = a => a.k ||= [a.pele, a.cabelo, a.corCabelo, +!!a.mulher, +!!a.barba, +!!a.oculos, a.veste.tipo, a.veste.a, a.veste.c, +!!a.veste.flores, a.veste.escrito, a.veste.escrito === 'igreja' ? marca.simbolo : '', a.bone].join('.');
const parte = (a, n, w, h, ax, ay, f) => assar('p:' + chave(a) + n, w, h, ax, ay, g => f(g));
const D = { baixo: 'f', cima: 'b', dir: 's', esq: 's' };
const sombra = () => assar('p-sombra', 44, 20, 22, 10, g => { g.fillStyle = '#10241f'; g.globalAlpha = .26; bola(g, 0, 0, 17, 6.5); g.fill(); });

// e: { dir, fase, anda, ap, modo, bracos } bracos: solto, alto, leva, palma, ora. Pés em (x, y)
export function desenhar(g, e, x, y, t, op = {}) {
  const a = e.ap.bone && ['topete', 'coque'].includes(e.ap.cabelo) ? e.ap.comBone ||= { ...e.ap, cabelo: e.ap.cabelo === 'coque' ? 'rabo' : 'curto', k: null } : e.ap, d = D[e.dir] || 'f', esc = e.crianca ? .68 : 1, flip = e.dir === 'esq', passo = e.anda ? Math.sin(e.fase * .2) : 0, pulo = e.anda ? Math.abs(Math.cos(e.fase * .2)) * 2.6 : 0, resp = e.anda ? 0 : Math.sin(t * 2.4 + (e.id || 0) * 1.7) * .7, mexe = op.mexe || 0;
  g.save(); g.translate(x, y); if (!op.semSombra) por(g, sombra(), 0, 0); if (esc !== 1) g.scale(esc, esc); if (flip) g.scale(-1, 1); const modo = op.modo || ((t * .9 + (e.id || 0) * .37) % 3.4 < .1 ? 'pisca' : 'normal');
  const lb = flip && a.bone ? 'e' : '', ld = flip && a.veste.escrito ? 'e' : '', P = parte(a, 'perna', 16, 20, 7, 5, q => perna(q, a)), B = parte(a, 'braco', 16, 28, 8, 6, q => braco(q, a)), T2 = parte(a, 'corpo' + d + ld, 40, 40, 20, 36, q => { vira = flip; corpo(q, a, d); vira = false; }), H = parte(a, 'cab' + d + modo + lb, 64, 72, 32, 36, q => { vira = flip; cabeca(q, a, d, modo); vira = false; });
  const lado = d === 's', yc = -47 + resp; if (d !== 'b' && SOLTOS.includes(a.cabelo)) por(g, parte(a, 'tras' + d, 64, 84, 32, 36, q => cabeloAtras(q, a.cabelo, d, CORES_CABELO[a.corCabelo])), mexe, yc - pulo * 1.25);
  for (const l of [-1, 1]) por(g, P, lado ? l * (3 + 0) + passo * l * 5 : l * 5.2, -11 - Math.max(0, passo * l) * (lado ? 2.4 : 4)); g.translate(mexe, -pulo);
  const br = e.bracos || 'solto', arm = (l, tras) => { let an = lado ? passo * l * .55 : passo * l * .35 * l * -1, px = lado ? (l < 0 ? -3 : 3) : l * 11.2, py = -28; if (!lado) an += -l * .2; if (br === 'alto') an = lado ? -2.5 - l * .15 + Math.sin(t * 3 + (e.id || 0)) * .12 : -l * (2.5 + Math.sin(t * 3 + (e.id || 0)) * .13); else if (br === 'leva') an = lado ? -1.35 : -l * -.62; else if (br === 'palma') an = lado ? -1.6 + Math.abs(Math.sin(t * 8 + (e.id || 0))) * .25 : -l * (-.75 - Math.abs(Math.sin(t * 8)) * .25); else if (br === 'ora') an = lado ? -1.2 : l * .85; else if (br === 'toca') an = -l * (-.5 - (e.ritmo ? Math.sin(t * e.ritmo + (l > 0 ? 0 : 3.1)) * .28 : 0)); else if (br === 'violao') an = l > 0 ? .95 + (e.ritmo ? Math.sin(t * e.ritmo) * .3 : 0) : -1.15; else if (br === 'aceno' && l > 0) an = -2.5 + Math.sin(t * 8) * .22; g.save(); g.translate(px, py); g.rotate(an); if (br === 'alto' || (br === 'aceno' && l > 0)) g.scale(1, br === 'alto' ? 1.42 : 1.3); por(g, B, 0, 0); g.restore(); };
  const antes = d === 'b' ? ['leva', 'ora', 'palma'].includes(br) : false; if (lado) arm(-1); else if (antes) { arm(-1); arm(1); } por(g, T2, 0, 0); if (lado) arm(1); else if (!antes && br !== 'alto') { arm(-1); if (br !== 'aceno') arm(1); }
  if (op.carga && d !== 'b') op.carga(g); por(g, H, 0, yc - pulo * .25); if (!lado && br === 'alto') { arm(-1); arm(1); } else if (!lado && br === 'aceno') arm(1); g.restore();
}
export const aparenciaDoHeroi = ap => ({ mulher: ap.mulher, pele: ap.pele, cabelo: ap.cabelo, corCabelo: ap.corCabelo, oculos: ap.oculos, barba: ap.barba, bone: ap.bone, veste: ROUPAS[ap.roupa] });
