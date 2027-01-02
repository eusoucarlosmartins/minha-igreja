// Monta cada quadro: chão pronto, móveis e pessoas em ordem de profundidade, placas, efeitos e luz do culto.
import { T, C, por, caixa, bloco, pinta, disco, bola, risco, linha, texto, definirEscala, assar, esquecer, FONTE } from './tinta.js';
import { movel } from './moveis.js';
import { desenhar, aparenciaDoHeroi } from './pessoa.js';
import { pintar, portal } from './chao.js';
import * as P from '../mapa.js';
import { COMPRAS, AJUDANTES, ESTOQUE, DIA, TAREFAS } from '../dados.js';
import { abertas, falta, alvo, podeCulto, biblias } from '../sim.js';

export const cam = { x: 0, y: 420, z: 1 }; let chao = null, L = 0, A = 0, dpr = 1, moveis = [], nasceu = {}, efeitos = [], alfaPortal = 1, luz = 0;
let maximo = 2; export const nitidez = n => { maximo = n; };
export const real = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
export function medir(cv) { L = cv.clientWidth || innerWidth; A = cv.clientHeight || innerHeight; dpr = Math.min(window.devicePixelRatio || 1, maximo); cam.z = Math.max(1, Math.min(L / 520, A / 620, 1.7)); cv.width = Math.round(L * dpr); cv.height = Math.round(A * dpr); definirEscala(dpr * cam.z); }
export function refazer(M, t = 0, nova) {
  const esc = Math.min(dpr * cam.z, 2.2); chao = null; chao = pintar(M.tem, esc); if (nova) nasceu[nova] = t;
  moveis = P.arranjo(M.tem).sort((a, b) => a.y - b.y);
}
export const mundo = (px, py) => ({ x: (px - L / 2) / cam.z + cam.x, y: (py - A / 2) / cam.z + cam.y });
export const naTela = (x, y) => ({ x: (x - cam.x) * cam.z + L / 2, y: (y - cam.y) * cam.z + A / 2 });
export const efeito = e => { if (efeitos.length < 160) efeitos.push({ t: 0, d: 1, ...e }); };
export function confete(x, y, n = 26) { const c = [C.laranja, C.ouro, '#2f8a6b', '#fff3d9', '#3c86a8', '#c9547a']; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 170; efeito({ tipo: 'papel', x, y, vx: Math.cos(a) * v, vy: -90 - Math.random() * 190, cor: c[i % 6], d: 1.1 + Math.random() * .6, g: Math.random() * 6 }); } }
export const poeira = (x, y, n = 10) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28; efeito({ tipo: 'po', x, y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 30, d: .5 }); } };
const suave = k => 1 - (1 - k) ** 3, mola = k => (k >= 1 ? 1 : 1 + Math.pow(2, -9 * k) * Math.sin((k * 9 - .75) * 2.1) * -1);

const CAPA = {}; // textos das placas viram imagem; só refaz quando o valor muda
function placa(g, M, k, t, H) {
  const q = P.PLACAS[k], c = COMPRAS[k], f = falta(M, k), pode = M.s.caixa >= f, perto = M.naPlaca === k, feito = 1 - f / c.preco, h = k.startsWith('a') || AJUDANTES[k]; const id = k + f + pode; let im = CAPA[k]; if (!im || im.id !== id || im.e !== cam.z) { if (im) esquecer('placa:' + im.id); const p = assar('placa:' + id, 84, 64, 42, 32, g => { bloco(g, -37, -25, 74, 52, 11, '#10241f33', 0); bloco(g, -37, -28, 74, 52, 11, pode ? '#fff3d9' : '#f1e3c4'); g.save(); caixa(g, -37, -28, 74, 52, 11); g.clip(); g.fillStyle = pode ? '#8fd3a1' : '#cfd9b8'; g.fillRect(-37, 24 - 52 * feito, 74, 52 * feito); g.restore(); caixa(g, -37, -28, 74, 52, 11); pinta(g, null); g.setLineDash([5, 4]); g.strokeStyle = h ? '#8d5a97' : '#2f7d6b'; g.lineWidth = 1.8; caixa(g, -32.5, -23.5, 65, 43, 7); g.stroke(); g.setLineDash([]); texto(g, h && AJUDANTES[k] ? AJUDANTES[k].nome : c.nome, 0, -12, 12, '#16544f', { max: 60 }); texto(g, real(f), 0, 6, 16.5, pode ? '#b9431a' : '#7d6a4c', { max: 62 }); }); im = CAPA[k] = { id, e: cam.z, p }; }
  const s = perto ? 1.06 : pode ? 1 + Math.sin(t * 4) * .025 : 1; g.save(); g.translate(q.x, q.y); g.scale(s, s); por(g, im.p, 0, 0); g.restore();
}
function pilha(g, x, y, v, t) { const n = Math.min(18, 1 + Math.floor(v / 16)); bloco(g, x - 22, y - 9, 44, 24, 6, '#10241f22', 0); for (let i = 0; i < n; i++) por(g, movel('nota'), x + (i % 2 ? 11 : -11), y + 5 - Math.floor(i / 2) * 4.2); const a = y - 14 - Math.floor((n - 1) / 2) * 4.2; texto(g, real(v), x, a - Math.sin(t * 3) * 1.5, 13, '#fff8e8', { borda: 2.4 }); }
let ditas = []; // balões já desenhados neste quadro: o que encostaria em outro espera a vez
const balao = (g, x, y, tx) => { g.font = `700 12.5px ${FONTE}`; const w = g.measureText(tx).width + 18; x = Math.max(cam.x - L / 2 / cam.z + w / 2 + 4, Math.min(cam.x + L / 2 / cam.z - w / 2 - 4, x)); if (ditas.some(b => Math.abs(b.x - x) < (b.w + w) / 2 + 3 && Math.abs(b.y - y) < 27)) return; ditas.push({ x, y, w }); linha(g, [x - 5, y - 2], [x, y + 6], [x + 5, y - 2]); pinta(g, '#fff8e8', 2); bloco(g, x - w / 2, y - 21, w, 21, 9, '#fff8e8', 2); g.fillStyle = '#fff8e8'; g.fillRect(x - 4, y - 4, 8, 4); texto(g, tx, x, y - 10.5, 12.5, '#1d3f39', { peso: 700 }); };
function anel(g, x, y, r, k, cor, t, cheio) { g.lineWidth = 3.4; g.strokeStyle = '#10241f40'; bola(g, x, y + 2, r, r * .58); g.stroke(); g.strokeStyle = '#fff8e8'; g.setLineDash(cheio ? [] : [9, 7]); g.lineDashOffset = -t * 14; bola(g, x, y, r, r * .58); g.globalAlpha = .9; g.stroke(); g.setLineDash([]); g.globalAlpha = .22; g.fillStyle = cor; g.fill(); g.globalAlpha = 1; if (k > 0) { g.strokeStyle = cor; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r, r * .58, 0, -1.57, -1.57 + Math.min(1, k) * 6.283); g.stroke(); } }
function carga(tipo, n) { return g => { for (let i = 0; i < n; i++) tipo === 'cantina' ? por(g, movel('copo'), (i % 2 ? 6 : -6), -20 - Math.floor(i / 2) * 9) : por(g, movel('pacote'), 0, -14 - i * 11); }; }

export function quadro(g, M, t, dt, ui) {
  const z = cam.z, H = M.heroi, s = M.s, x0 = cam.x - L / 2 / z - 80, x1 = cam.x + L / 2 / z + 80, y0 = cam.y - A / 2 / z - 30, y1 = cam.y + A / 2 / z + 170, ve = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  const e = dpr * z, tx = Math.round((-cam.x * z + L / 2) * dpr), ty = Math.round((-cam.y * z + A / 2) * dpr); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#7fb65d'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(e, 0, 0, e, tx, ty); if (chao) g.drawImage(chao.c, -chao.ox, -chao.oy, chao.W, chao.H);
  // telas da nave mostram o culto
  if (M.tem.has('midia')) for (const l of [-1, 1]) { const txt = ui.telao || 'Bem-vindo'; g.fillStyle = M.culto ? '#1f6f5f' : '#16544f'; g.fillRect(l * 180 - 30, P.NAVE.y0 - 68, 60, 34); texto(g, txt, l * 180, P.NAVE.y0 - 51, 10, '#fff8e8', { max: 54 }); }
  // círculos no chão
  const pc = podeCulto(M); if (!M.culto) { const q = P.PONTOS.pulpito; if (!pc) anel(g, q.x, q.y - 14, 27, M.sobe || 0, C.laranja, t); }
  const rq = P.PONTOS.recepcao; if (!M.tem.has('recepcao') && (M.filas.porta.length || s.recebidos || s.convites >= 3)) { anel(g, rq.x, rq.y, 38, M.naPorta ? M.recebe : 0, '#2f8a6b', t, M.naPorta); if (!M.naPorta) texto(g, 'RECEBER', rq.x, rq.y, 11, '#fff8e8', { borda: 2 }); }
  if (s.agenda.fase === 'convidar') for (const q of s.agenda.tarefas || []) { const o = TAREFAS[q.id]; if (o.chao && !q.feita) { const a = P.altura(o.x, o.y); anel(g, o.x, o.y - a, 36, q.v / q.meta, C.laranja, t, M.fazendo === q.id); if (M.fazendo !== q.id) texto(g, o.chao, o.x, o.y - a, 11, '#fff8e8', { borda: 2 }); } }
  for (const [f, q] of [['cantina', P.PONTOS.cafe], ['loja', P.PONTOS.estoque]]) if (M.tem.has(f)) anel(g, q.x, q.y + 6, 32, 0, '#f6c650', t, H.maos === f);
  const ab = abertas(M); if (!M.culto) for (const k of ab) { const q = P.PLACAS[k]; if (ve(q.x, q.y)) { const a = P.altura(q.x, q.y); if (a) { g.save(); g.translate(0, -a); placa(g, M, k, t); g.restore(); } else placa(g, M, k, t); } }
  // ordem de profundidade
  const l = []; for (const m of moveis) if (ve(m.x, m.y)) l.push(m); const gp = H.y < 345 && H.y > P.NAVE.y0 - 80 && !(H.y > 300 && Math.abs(H.x) > 70); alfaPortal += ((gp ? .16 : 1) - alfaPortal) * Math.min(1, dt * 7); l.push({ y: 331, portal: true });
  for (const p of M.gente) if (ve(p.x, p.y)) l.push({ y: p.y + (p.estado === 'sentado' ? 2 : 0), p }); l.push({ y: H.y, p: H }); for (const k of Object.keys(P.PILHAS)) if (s.pilhas[k] > 0) l.push({ y: P.PILHAS[k].y + 4, pilha: k });
  for (const b of biblias(M)) l.push({ y: b.y + 13, b }); for (const c of M.carros) { const v = P.VAGAS[c.vaga], k = c.fase === 'chega' ? c.t / 3 : c.fase === 'sai' ? c.t / 3 : 1; if (c.fase === 'parado') l.push({ y: v.y, x: v.x, id: 'carroTras' + c.cor }); else if (c.fase === 'chega') { if (k < .6) l.push({ y: 640, x: -640 + (v.x + 640) * suave(k / .6), id: 'carroLado' + c.cor }); else l.push({ y: 640 - (640 - v.y) * suave((k - .6) / .4), x: v.x, id: 'carroTras' + c.cor }); } else if (k < .4) l.push({ y: v.y + (640 - v.y) * k / .4, x: v.x, id: 'carroTras' + c.cor }); else l.push({ y: 640, x: v.x + (720 - v.x) * ((k - .4) / .6) ** 1.6, id: 'carroLado' + c.cor }); }
  for (const c of ui.transito) l.push({ y: c.y, x: c.x, id: 'carroLado' + c.cor, flip: c.v < 0 });
  l.sort((a, b) => a.y - b.y); for (const o of l) {
    if (o.p) pessoa(g, M, o.p, t, ui); else if (o.portal) { if (alfaPortal > .02) { g.globalAlpha = alfaPortal; por(g, portal(s.igreja, s.marca), 0, 331); g.globalAlpha = 1; } } else if (o.pilha) { const q = P.PILHAS[o.pilha]; pilha(g, q.x, q.y, s.pilhas[o.pilha], t); } else if (o.b) por(g, movel('bibliaAberta'), o.b.x, o.b.y - 6 - Math.abs(Math.sin(t * 2.6 + o.b.x)) * 3);
    else { const a = P.altura(o.x, o.y), n = o.de && nasceu[o.de] !== undefined ? t - nasceu[o.de] : 9; if (n < .7) { const k = Math.max(.02, mola(n / .7)); g.save(); g.translate(o.x, o.y - a + (o.dy || 0)); g.scale(2 - k > 0 ? Math.min(1.3, 2 - k) : 1, k); por(g, movel(o.id), 0, 0); g.restore(); } else if (o.flip) { g.save(); g.translate(o.x, o.y); g.scale(-1, 1); por(g, movel(o.id), 0, 0); g.restore(); } else por(g, movel(o.id), o.x, o.y - a + (o.dy || 0)); if (o.id === 'balcao' || o.id === 'balcaoLoja') estoque(g, M, o); }
  }
  ceu(g, M, x0, x1, y0, y1); luzes(g, M, t, dt, x0, x1, y0, y1); falas(g, M, t, ui, ve); particulas(g, M, dt); seta(g, M, t, ui);
}
// a tarde cai: do lado de fora escurece; dentro fica a luz acesa
let noite = 0;
function ceu(g, M, x0, x1, y0, y1) {
  const d = M.s.agenda, alvo = d.fase === 'convidar' ? 0 : d.fase === 'chegada' ? .5 * Math.min(1, d.t / DIA.chegada.dura) : 1; noite += (alvo - noite) * .03; if (noite < .02) return; const fora = () => { g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); const sala = (a, b, c, e) => g.rect(a, b, c - a, e - b); sala(-244, P.NAVE.y0 - 84, 244, 331); for (const [id, q] of Object.entries(P.SALAS)) if (M.tem.has(id)) sala(q.lado < 0 ? q.x0 - 12 : 244, q.y0 - 84, q.lado < 0 ? -244 : q.x1 + 12, q.y1 + (q.y1 > 0 ? 81 : 0)); };
  fora(); g.fillStyle = `rgba(255,140,60,${.2 * Math.max(0, 1 - Math.abs(noite - .45) * 2.2)})`; g.fill('evenodd'); g.fillStyle = `rgba(18,28,74,${.44 * noite})`; g.fill('evenodd');
  for (const x of [-124, 84]) { const h = g.createRadialGradient(x, 390, 4, x, 410, 105); h.addColorStop(0, `rgba(255,214,130,${.5 * noite})`); h.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = h; g.fillRect(x - 110, 300, 220, 220); }
}
function estoque(g, M, o) { const f = o.id === 'balcao' ? 'cantina' : 'loja', n = M.s.est[f]; for (let i = 0; i < n; i++) { const x = o.x - 78 + (i % 6) * 25 + (f === 'cantina' ? 14 : 8), y = o.y - 36 - Math.floor(i / 6) * 7; por(g, movel(f === 'cantina' ? 'copo' : ['biblia', 'pacote', 'camisetaDobrada'][i % 3]), x, y); } if (!n) texto(g, 'VAZIO', o.x + 10, o.y - 39, 11, '#7d3b1d'); void ESTOQUE; }
function pessoa(g, M, p, t, ui) {
  const a = P.altura(p.x, p.y); let y = p.y - a, op = { modo: ui.modo?.(p) }; if (p.heroi) { const c = M.culto; p.ap = ui.ap; p.bracos = p.n ? 'leva' : ui.bracosHeroi || 'solto'; op.carga = p.n ? carga(p.maos, p.n) : null; if (!c) { g.globalAlpha = .5 + Math.sin(t * 4) * .1; g.strokeStyle = C.laranja; g.lineWidth = 3; bola(g, p.x, y, 20, 8.5); g.stroke(); g.globalAlpha = 1; } desenhar(g, p, p.x, y, t, op); return; }
  if (p.estado === 'sentado') { const k = M.culto && ui.dePe ? Math.min(1, (p.pe = Math.min(1, (p.pe || 0) + .05))) : (p.pe = Math.max(0, (p.pe || 0) - .05)); y += 9 - k * 9; p.bracos = M.culto ? (ui.dePe ? ((p.id * 7) % 5 < ui.animo * 5 ? 'alto' : 'palma') : ui.orando ? 'ora' : 'solto') : p.id % 4 === 0 ? 'ora' : 'solto'; op.mexe = M.culto && ui.dePe ? Math.sin(t * ui.ritmo + p.id) * 2 : 0; op.semSombra = true; }
  else if (p.n) { p.bracos = 'leva'; op.carga = carga(p.maos, p.n); } else if (p.estado === 'comPai' || p.estado === 'brinca') { p.bracos = p.pula ? 'alto' : 'solto'; if (p.pula) { y -= Math.abs(Math.sin(t * 7 + p.id)) * 7; op.modo = 'feliz'; } } else if (p.toca && p.toca !== 'voz') { p.bracos = { violao: 'violao', bateria: 'toca', teclado: 'toca' }[p.toca]; p.ritmo = p.canta ? (p.toca === 'bateria' ? 11 : 7) : 0; op.modo = 'feliz'; if (p.canta) op.mexe = Math.sin(t * 5 + p.id) * 1.5; if (p.toca === 'violao') op.carga = violaoNaMao; } else if (p.toca === 'voz') { p.bracos = p.canta ? (Math.sin(t * .7 + p.id) > .3 ? 'alto' : 'palma') : 'solto'; op.modo = p.canta && Math.sin(t * 5) > 0 ? 'canta' : 'feliz'; op.mexe = p.canta ? Math.sin(t * 4) * 2 : 0; }
  else if (p.area === 'louvor') { p.bracos = p.canta ? 'aceno' : 'solto'; op.modo = p.canta && Math.sin(t * 5) > 0 ? 'canta' : 'feliz'; } else if (p.area === 'recepcao' && M.filas.porta.length) { p.bracos = 'aceno'; op.modo = 'feliz'; } else p.bracos = p.copo ? 'leva' : p.falaT > 0 && p.estado !== 'fila' ? 'aceno' : 'solto';
  if (p.copo) op.carga = q => por(q, movel('copo'), 0, -18); if (p.sacola && p.estado === 'indo') op.carga = q => por(q, movel(p.sacola === 'biblia' ? 'biblia' : 'sacolinha'), 9, -6); desenhar(g, p, p.x, y, t, op);
  if (p.convite > 0 && p.estado === 'passeio') anel(g, p.x, p.y, 24, p.convite, C.laranja, t, true);
}
const violaoNaMao = g => { g.save(); g.translate(8, -12); g.rotate(-1.05); g.scale(.78, .78); por(g, movel('violao'), 0, 12); g.restore(); };
function falas(g, M, t, ui, ve) {
  ditas = []; let n = 0; for (const p of M.gente) if (p.falaT > 0 && p.fala && ve(p.x, p.y) && n++ < 5) balao(g, p.x, p.y - P.altura(p.x, p.y) - (p.crianca ? 54 : 76), p.fala); if (ui.balao && ui.balao.t > 0) { ui.balao.t -= 1 / 60; balao(g, M.heroi.x, M.heroi.y - P.altura(M.heroi.x, M.heroi.y) - 78, ui.balao.x); }
  for (const p of M.gente) if (p.area && p.area !== 'prof' && p.falaT <= 0 && ve(p.x, p.y)) texto(g, p.nome, p.x, p.y - P.altura(p.x, p.y) + 11, 11, '#fff8e8', { borda: 2 });
}
function luzes(g, M, t, dt, x0, x1, y0, y1) {
  luz += ((M.culto ? 1 : 0) - luz) * Math.min(1, dt * 2.4); if (luz < .02) return; g.save(); g.globalAlpha = luz; const e = g.createRadialGradient(0, -710 - P.recuo / .62, 120, 0, -710 - P.recuo / .62, 760 + P.recuo * .6); e.addColorStop(.28, '#14284a00'); e.addColorStop(.6, '#14284a52'); e.addColorStop(1, '#101f3a8c'); g.save(); g.scale(1, .62); g.fillStyle = e; g.fillRect(x0, y0 / .62, x1 - x0, (y1 - y0) / .62); g.restore(); g.globalCompositeOperation = 'lighter';
  const som = M.tem.has('som'), nf = M.tem.has('luzes') ? 7 : som ? 4 : 1, cores = ['#ffcf70', '#ff9a5a', '#7fd6c0', '#ffcf70', '#c9a0ff', '#7fb8ff', '#ff9a5a']; for (let i = 0; i < nf; i++) { const f = feixe(cores[i]), x = nf > 1 ? -150 + i * 300 / (nf - 1) : 0; g.globalAlpha = luz * .3; g.save(); g.translate(x, P.NAVE.y0 - 90); g.rotate(Math.sin(t * .9 + i * 1.8) * (som ? .32 : 0)); por(g, f, 0, 0); g.restore(); } g.restore();
}
const feixe = cor => assar('feixe' + cor, 180, 250, 90, 0, g => { const q = g.createLinearGradient(0, 0, 0, 240); q.addColorStop(0, cor + 'aa'); q.addColorStop(1, cor + '00'); g.fillStyle = q; linha(g, [-7, 0], [7, 0], [80, 240], [-80, 240]); g.closePath(); g.fill(); });
function particulas(g, M, dt) {
  const H = M.heroi; for (const p of efeitos) { p.t += dt; if (p.t < 0) continue; const k = p.t / p.d; if (k >= 1) continue;
    if (p.tipo === 'voa') { const a = suave(k), tx = p.para ? p.para.x : H.x, ty = p.para ? p.para.y : H.y - 34, x = p.x + (tx - p.x) * a, y = p.y + (ty - p.y) * a - Math.sin(k * 3.14) * 46; g.globalAlpha = k > .85 ? (1 - k) / .15 : 1; por(g, movel(p.im || 'nota'), x, y); } else if (p.tipo === 'texto') { g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; texto(g, p.tx, p.x, p.y - suave(k) * 38, p.tam || 16, p.cor || '#fff8e8', { borda: 2.8 }); }
    else if (p.tipo === 'papel') { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; g.save(); g.translate(p.x, p.y); g.rotate(p.g + p.t * 7); g.globalAlpha = k > .7 ? (1 - k) / .3 : 1; g.fillStyle = p.cor; g.fillRect(-4, -2.6 * Math.abs(Math.cos(p.t * 9)), 8, 5.2 * Math.abs(Math.cos(p.t * 9)) + .8); g.restore(); } else if (p.tipo === 'po') { p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = (1 - k) * .8; g.fillStyle = '#fff3d9'; bola(g, p.x, p.y, 5 + k * 8); g.fill(); }
    else if (p.tipo === 'sobe') { g.globalAlpha = k > .6 ? (1 - k) / .4 : Math.min(1, k * 6); por(g, movel(p.im), p.x + Math.sin(p.t * 4 + p.x) * 5, p.y - k * 52); } g.globalAlpha = 1; }
  efeitos = efeitos.filter(p => p.t < p.d);
}
function seta(g, M, t, ui) {
  if (ui.semSeta) return; const a = alvo(M); if (!a) return; const H = M.heroi; const m = 40 / cam.z, xa = cam.x - L / 2 / cam.z + m, xb = cam.x + L / 2 / cam.z - m, ya = cam.y - A / 2 / cam.z + (ui.topo + 34) / cam.z, yb = cam.y + A / 2 / cam.z - (ui.base + 30) / cam.z, al = P.altura(a.x, a.y);
  if (a.x > xa - 20 && a.x < xb + 20 && a.y - 30 > ya - 20 && a.y < yb + 20) { if (Math.hypot(a.x - H.x, a.y - H.y) > 34) por(g, movel('seta'), a.x, a.y - al - 30 - Math.abs(Math.sin(t * 5)) * 9); return; }
  const x = Math.max(xa, Math.min(xb, a.x)), y = Math.max(ya, Math.min(yb, a.y)), an = Math.atan2(a.y - H.y, a.x - H.x); g.save(); g.translate(x + Math.cos(an) * Math.sin(t * 6) * 4, y + Math.sin(an) * Math.sin(t * 6) * 4); g.rotate(an); por(g, movel('setaLado'), 0, 0); g.restore();
}
// câmera: segue com folga; no culto, mostra altar e bancos acima do painel
export function seguir(M, dt, ui) { const c = M.culto, H = M.heroi, w = L / 2 / cam.z, h = A / 2 / cam.z; let x = H.x, y = H.y - 30 + (ui.base - ui.topo) / 2 / cam.z * .5; if (c) { x = 0; y = P.NAVE.y0 - 85 + h - (ui.topo * .55) / cam.z; } else { x = w > 640 ? 0 : Math.max(-640 + w, Math.min(640 - w, x)); y = h > 660 ? 110 : Math.max(P.NAVE.y0 - 130 + h - ui.topo / cam.z, Math.min(790 - h, y)); } const k = ui.corta ? 1 : 1 - Math.exp(-dt * (c ? 4 : 6.5)); ui.corta = false; cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k; }
// retrato usado na criação da personagem e no armário: a pessoa na frente da própria igreja
export function retrato(cv, ap, nome, marca, t, zoom = 1.25) { const w = cv.clientWidth, h = cv.clientHeight, d = dpr; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const g = cv.getContext('2d'), e = d * cam.z; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#bfe3d4'; g.fillRect(0, 0, w, h); g.fillStyle = '#93c86f'; g.fillRect(0, h * .74, w, h); g.setTransform(d, 0, 0, d, w / 2 * d, h * d); void e; const k = Math.min(w / 250, h / 205) * .98; g.save(); g.scale(k, k); for (const [id, x, y] of [['arvore', -150, -36], ['ipe', 152, -36]]) por(g, movel(id), x, y); g.fillStyle = '#ffe3b8'; g.strokeStyle = T; g.lineWidth = 2.4; g.fillRect(-160, -104, 320, 84); g.strokeRect(-160, -104, 320, 84); g.fillStyle = '#2f7d6b'; g.fillRect(-160, -42, 320, 22); g.fillStyle = '#17574b'; g.fillRect(-55, -84, 110, 64); por(g, portal(nome || ' ', marca), 0, -20); g.fillStyle = '#ead9ba'; g.beginPath(); g.ellipse(0, -2, 82, 18, 0, 0, 7); g.fill(); g.stroke(); for (const x of [-98, 98]) por(g, movel('canteiro'), x, -4); g.scale(zoom, zoom); g.scale(.94, .94); desenhar(g, { dir: 'baixo', fase: 0, id: 3, ap: aparenciaDoHeroi(ap), bracos: Math.sin(t * .8) > .5 ? 'aceno' : 'solto' }, 0, 1, t, { modo: Math.sin(t * .8) > .5 ? 'feliz' : undefined }); g.restore(); }
