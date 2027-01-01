// Logo da igreja: símbolo, letra e cores escolhidos por quem joga. Desenhos próprios, sem imitar nenhuma igreja real.
const A = '"Baloo 2", "Arial Rounded MT Bold", Arial, sans-serif', S = 'Georgia, "Times New Roman", serif', R = '"Helvetica Neue", Arial, sans-serif';
export const LETRAS = {
  redonda:  { nome: 'Amiga',    f: A, peso: 800, e: 1 },
  forte:    { nome: 'Forte',    f: R, peso: 900, e: .74, maiuscula: true },
  classica: { nome: 'Clássica', f: S, peso: 700, e: 1 },
  leve:     { nome: 'Leve',     f: R, peso: 400, e: 1, maiuscula: true, solta: .14 },
};
export const CORES = {
  rio:    { nome: 'Verde-água', fundo: '#14544f', tinta: '#fff3d6', luz: '#3fd6bb' },
  noite:  { nome: 'Preto',      fundo: '#17171a', tinta: '#ffffff', luz: '#dfe8ff' },
  sol:    { nome: 'Amarelo',    fundo: '#f2c230', tinta: '#1b1a17', luz: '#ffc62e' },
  vinho:  { nome: 'Vinho',      fundo: '#5c1320', tinta: '#fbe9dc', luz: '#ff5470' },
  brasa:  { nome: 'Laranja',    fundo: '#dd5a24', tinta: '#fff6ea', luz: '#ff7d38' },
  ceu:    { nome: 'Azul',       fundo: '#1d3f78', tinta: '#f5f0df', luz: '#5a97ff' },
  areia:  { nome: 'Areia',      fundo: '#eee3cd', tinta: '#4a2f22', luz: '#ffcf8a' },
  lilas:  { nome: 'Roxo',       fundo: '#4b2c6b', tinta: '#f8e7b8', luz: '#a973ff' },
};
// cada símbolo cabe em um quadrado de 100 por 100, só com a cor do traço
const T = (g, l, ...p) => { g.lineWidth = l; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
export const SIMBOLOS = {
  casa: { nome: 'Casa', d(g) { T(g, 8, [18, 90], [18, 44], [50, 14], [82, 44], [82, 90], [18, 90]); T(g, 8, [50, 42], [50, 78]); T(g, 8, [37, 54], [63, 54]); } },
  cruz: { nome: 'Cruz', d(g) { g.fillRect(43, 8, 14, 84); g.fillRect(20, 30, 60, 14); } },
  chama: { nome: 'Chama', d(g) { g.beginPath(); g.moveTo(54, 5); g.bezierCurveTo(62, 30, 86, 40, 82, 66); g.bezierCurveTo(79, 86, 64, 95, 50, 95); g.bezierCurveTo(32, 95, 18, 83, 18, 64); g.bezierCurveTo(18, 48, 29, 42, 32, 28); g.bezierCurveTo(40, 34, 42, 40, 42, 47); g.bezierCurveTo(52, 38, 56, 22, 54, 5); g.moveTo(51, 86); g.bezierCurveTo(62, 86, 67, 77, 64, 68); g.bezierCurveTo(61, 60, 53, 58, 52, 49); g.bezierCurveTo(44, 57, 36, 63, 36, 73); g.bezierCurveTo(36, 81, 43, 86, 51, 86); g.fill('evenodd'); } },
  pomba: { nome: 'Pomba', d(g) { g.beginPath(); g.moveTo(94, 34); g.lineTo(82, 28); g.bezierCurveTo(74, 20, 62, 26, 60, 38); g.bezierCurveTo(50, 22, 30, 12, 10, 12); g.bezierCurveTo(12, 34, 24, 48, 40, 54); g.bezierCurveTo(28, 62, 16, 66, 4, 66); g.bezierCurveTo(14, 76, 28, 80, 42, 78); g.lineTo(38, 92); g.bezierCurveTo(62, 90, 82, 72, 84, 44); g.closePath(); g.fill(); } },
  broto: { nome: 'Broto', d(g) { g.lineWidth = 8; g.beginPath(); g.moveTo(50, 94); g.quadraticCurveTo(48, 70, 50, 50); g.stroke(); for (const l of [-1, 1]) { const y = l < 0 ? 0 : -12; g.beginPath(); g.moveTo(50, 58 + y); g.quadraticCurveTo(50 + l * 6, 26 + y, 50 + l * 42, 22 + y); g.quadraticCurveTo(50 + l * 40, 58 + y, 50, 58 + y); g.fill(); } } },
  livro: { nome: 'Bíblia', d(g) { for (const l of [-1, 1]) { g.beginPath(); g.moveTo(50 + l * 3, 34); g.quadraticCurveTo(50 + l * 22, 20, 50 + l * 45, 26); g.lineTo(50 + l * 45, 80); g.quadraticCurveTo(50 + l * 22, 74, 50 + l * 3, 88); g.closePath(); g.fill(); } } },
  farol: { nome: 'Farol', d(g) { g.beginPath(); g.moveTo(42, 40); g.lineTo(58, 40); g.lineTo(66, 94); g.lineTo(34, 94); g.closePath(); g.fill(); g.fillRect(40, 22, 20, 13); g.beginPath(); g.moveTo(38, 19); g.lineTo(50, 7); g.lineTo(62, 19); g.fill(); for (const l of [-1, 1]) { g.beginPath(); g.moveTo(50 + l * 15, 27); g.lineTo(50 + l * 46, 12); g.lineTo(50 + l * 46, 44); g.closePath(); g.fill(); } } },
  uniao: { nome: 'União', d(g) { g.lineWidth = 9; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.0944; g.beginPath(); g.arc(50 + Math.cos(a) * 19, 54 + Math.sin(a) * 19, 25, 0, 7); g.stroke(); } } },
};
export const PADRAO = { simbolo: 'casa', letra: 'redonda', cor: 'rio' };
export const valida = m => (m && SIMBOLOS[m.simbolo] && LETRAS[m.letra] && CORES[m.cor] ? m : null);
export function simbolo(g, id, x, y, t, tinta) { g.save(); g.translate(x, y); g.scale(t / 100, t / 100); g.fillStyle = g.strokeStyle = tinta; g.lineCap = g.lineJoin = 'round'; SIMBOLOS[id].d(g); g.restore(); }
// escreve no meio de (x, y), sem passar da largura nem da altura; devolve a largura usada
export function escrever(g, texto, id, x, y, larg, alt, tinta, so, quebra) {
  const meio = quebra && texto.length > 14 ? texto.split(' ') : 0; if (meio?.length > 1) { // nome comprido em área estreita: duas linhas
    let k = 1; for (let i = 1; i < meio.length; i++) if (Math.abs(meio.slice(0, i).join(' ').length * 2 - texto.length) < Math.abs(meio.slice(0, k).join(' ').length * 2 - texto.length)) k = i;
    const d = [meio.slice(0, k).join(' '), meio.slice(k).join(' ')]; return Math.max(...d.map((q, i) => escrever(g, q, id, x, y + (i - .5) * alt * .54, larg, alt * .5, tinta, so)));
  }
  const l = LETRAS[id], t = l.maiuscula ? texto.toLocaleUpperCase('pt-BR') : texto, c = [...t]; g.font = `${l.peso} 100px ${l.f}`;
  const w0 = l.solta ? c.reduce((a, q) => a + g.measureText(q).width, 0) + (c.length - 1) * l.solta * 100 : g.measureText(t).width, k = Math.min(alt / 100, larg / (w0 * l.e)), w = w0 * l.e * k; if (so) return w;
  g.save(); g.translate(x, y); g.scale(k * l.e, k); g.fillStyle = tinta; g.textBaseline = 'middle'; if (l.solta) { g.textAlign = 'left'; let q = -w0 / 2; g.strokeStyle = tinta; g.lineWidth = 3.5; g.lineJoin = 'round'; for (const a of c) { g.fillText(a, q, 4); g.strokeText(a, q, 4); q += g.measureText(a).width + l.solta * 100; } } else { g.textAlign = 'center'; g.fillText(t, 0, 4); } g.restore(); return w;
}
// símbolo ao lado do nome, centralizado na área
export function deitada(g, m, nome, w, h, tinta) { const t = h * .72, v = h * .16, w2 = escrever(g, nome, m.letra, 0, 0, w * .94 - t - v, h * .62, tinta, true), x = (w - t - v - w2) / 2; simbolo(g, m.simbolo, x, (h - t) / 2, t, tinta); escrever(g, nome, m.letra, x + t + v + w2 / 2, h / 2, w2 + 1, h * .62, tinta); }
// símbolo em cima do nome
export function empilhada(g, m, nome, w, h, tinta) { const t = h * .5; simbolo(g, m.simbolo, (w - t) / 2, h * .1, t, tinta); escrever(g, nome, m.letra, w / 2, h * (nome.length > 14 ? .8 : .78), w * .92, h * (nome.length > 14 ? .36 : .24), tinta, false, true); }
