// Ferramentas de desenho: contorno, formas e imagens guardadas ("assadas") para o jogo rodar liso.
export const T = '#1d2f2b'; // cor do contorno
export const C = { fundo: '#0e3f3b', verde: '#16544f', folha: '#2f8a6b', creme: '#fff3d9', laranja: '#e8622c', brasa: '#b9431a', ouro: '#f6c650', madeira: '#c5834a', madeiraE: '#96592f', madeiraC: '#dfa468' };
let escala = 2; const guardadas = new Map();
export const definirEscala = e => { if (Math.abs(e - escala) > .01) { escala = e; guardadas.clear(); } };
export const escalaAtual = () => escala;
export function tela(w, h, e = escala) { const c = document.createElement('canvas'); c.width = Math.ceil(w * e); c.height = Math.ceil(h * e); const g = c.getContext('2d'); g.scale(c.width / w, c.height / h); g.lineJoin = g.lineCap = 'round'; return [c, g]; }
// desenha uma vez só; ax/ay = ponto de apoio dentro da imagem
export function assar(nome, w, h, ax, ay, desenha) { let p = guardadas.get(nome); if (!p) { const [c, g] = tela(w, h); g.translate(ax, ay); desenha(g); p = { c, w, h, ax, ay }; guardadas.set(nome, p); } return p; }
export const por = (g, p, x, y) => g.drawImage(p.c, x - p.ax, y - p.ay, p.w, p.h);
export const esquecer = prefixo => { for (const k of guardadas.keys()) if (k.startsWith(prefixo)) guardadas.delete(k); };

export function caixa(g, x, y, w, h, r = 4) { const q = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath(); }
export function linha(g, ...p) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); }
export const bola = (g, x, y, rx, ry = rx, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 6.2832); };
// preenche e contorna o que foi traçado
export function pinta(g, cor, l = 2.4, traco = T) { if (cor) { g.fillStyle = cor; g.fill(); } if (l) { g.strokeStyle = traco; g.lineWidth = l; g.stroke(); } }
export const bloco = (g, x, y, w, h, r, cor, l) => { caixa(g, x, y, w, h, r); pinta(g, cor, l); };
export const risco = (g, cor, l, ...p) => { linha(g, ...p); g.strokeStyle = cor; g.lineWidth = l; g.stroke(); };
export const disco = (g, x, y, rx, ry, cor, l) => { bola(g, x, y, rx, ry); pinta(g, cor, l); };
// várias formas com um contorno só por fora
export function mancha(g, cor, l, ...formas) { g.strokeStyle = T; g.lineWidth = l * 2; for (const f of formas) { f(); g.stroke(); } g.fillStyle = cor; for (const f of formas) { f(); g.fill(); } }
// sombra ou brilho só dentro da forma
export function dentro(g, forma, faz) { g.save(); forma(); g.clip(); faz(); g.restore(); }
export function tom(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
export const FONTE = '"Baloo 2","Trebuchet MS",sans-serif';
export function texto(g, t, x, y, tam, cor, { peso = 800, borda = 0, corBorda = T, alinha = 'center', max } = {}) { g.font = `${peso} ${tam}px ${FONTE}`; g.textAlign = alinha; g.textBaseline = 'middle'; if (borda) { g.strokeStyle = corBorda; g.lineWidth = borda * 2; g.lineJoin = 'round'; g.strokeText(t, x, y + tam * .07, max); } g.fillStyle = cor; g.fillText(t, x, y + tam * .07, max); }
// números sorteados sempre iguais, para texturas
export const semente = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
