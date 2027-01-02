// A planta da igreja: medidas, paredes, lugares e o caminho de quem anda. Sem tela, testado em Node.
// Unidade: 1 = um ponto de tela no iPhone. y cresce para baixo (para a rua).

import { etapaDaObra } from './dados.js';

export const PAREDE = 84;  // altura da face das paredes do fundo
export const NAVE = { x0: -220, x1: 220, y0: -464, y1: 250 }; // y0 recua a cada ampliação
export const FACHADA = { y0: 250, y1: 330, porta: 50 };
export const PALCO = { y1: -310, degrau: 60, alt: 14 };
export const RUA = { calcada0: 474, calcada1: 548, fim: 760 };
export const MUNDO = { x0: -600, x1: 600, y0: -604, y1: 790 };
const oeste = { x0: -544, x1: -244 }, leste = { x0: 244, x1: 544 };
// porta = trecho da parede da nave que abre
export const SALAS = {
  cantina: { ...oeste, y0: -40, y1: 250, porta: [92, 184], lado: -1 },
  kids:    { ...oeste, y0: -420, y1: -130, porta: [-298, -206], lado: -1 },
  loja:    { ...leste, y0: -40, y1: 250, porta: [92, 184], lado: 1 },
  escritorio: { ...leste, y0: -420, y1: -130, porta: [-298, -206], lado: 1 },
};
export const aberta = (tem, id) => id === 'escritorio' || tem.has(id); // o escritório do pastor existe desde o primeiro dia
export const ESTAC = { x0: 124, x1: 570, y0: 348, y1: 452 };
export const VAGAS = [166, 250, 334, 418, 502].map(x => ({ x, y: 440 }));

// bancos: dois por fileira, três pessoas em cada um
export const AMPLIA = 156, OBRAS = ['ampliar1', 'ampliar2', 'ampliar3']; // cada obra leva o palco para trás e abre duas fileiras
export const BANCOS = [0, 1, 2, 3, -1, -2, -3, -4, -5, -6].flatMap(l => [-1, 1].map(s => ({ x: s * 120, y: -176 + l * 78 })));
export const ASSENTOS = BANCOS.flatMap((b, i) => [0, 1, 2].map(k => ({ banco: i, x: b.x + Math.sign(b.x) * (46 - k * 46), y: b.y })));

export const PONTOS = {
  pulpito: { x: 0, y: -376, r: 28 }, recepcao: { x: -92, y: 372, r: 46 }, gazo: { x: 128, y: -262 }, entrega: { x: 128, y: -236 },
  ensaio: { x: 0, y: -258 }, computador: { x: 424, y: -290, r: 34 }, estudo: { x: 330, y: -186 }, cafe: { x: -470, y: 8, r: 40 }, balcaoCafe: { x: -452, y: 84 }, estoque: { x: 470, y: 8, r: 40 }, balcaoLoja: { x: 452, y: 84 },
};
// dinheiro no chão só onde se vende; no salão do culto, nunca
export const ENTREGA = { x: 280, y: 484, r: 46 }; // as compras chegam na frente do estacionamento
export const PILHAS = { cantina: { x: -338, y: 88 }, loja: { x: 338, y: 88 } };
export const JARDIM = [[-190, 404], [-320, 404], [-480, 404]]; // canteiros
export const MESAS = [{ x: -486, y: 196 }, { x: -392, y: 214 }, { x: -298, y: 224 }];

// onde fica a placa de cada compra
const P = (x, y) => ({ x, y });
export const PLACAS = {
  ...Object.fromEntries(BANCOS.map((b, i) => ['banco' + (i + 1), P(b.x, b.y)])),
  som: P(-172, -352), musica: P(-110, -366), bateria: P(-84, -374), recepcao: P(84, 404), louvor: P(-54, -254), ampliar1: P(-54, -254), ampliar2: P(-54, -254), ampliar3: P(-54, -254), coral: P(122, -372), luzes: P(-152, -250),
  cantina: P(-178, 138), loja: P(178, 138), kids: P(-178, -252), midia: P(140, 206),
  aCantina: P(-330, 20), bolo: P(-400, 20), aLoja: P(330, 20), aMidia: P(140, 138), estac: P(176, 412),
};

// fila: lugares em ordem, do primeiro para trás
export const FILAS = {
  porta: [[-26, 352], [-26, 386], [-26, 420], [-26, 454], [-26, 488], [-66, 496], [-106, 496], [-146, 496]].map(([x, y]) => ({ x, y })),
  gazo: [0, 1, 2, 3, 4, 5].map(i => ({ x: 128 - i * 40, y: -234 })),
  cantina: [0, 1, 2, 3, 4].map(i => ({ x: -504 + i * 40, y: 124 })),
  loja: [0, 1, 2, 3, 4].map(i => ({ x: 504 - i * 40, y: 124 })),
};
export const POSTOS = { recepcao: P(-92, 366), aMidia: P(140, 234), louvor: P(-78, -354), professora: P(-366, -366), gerente: P(492, -318), faxina: P(-196, 196), auxiliar: P(322, -326), teclado: P(-166, -430), violao: P(-136, -350), bateria: P(-82, -440), coral1: P(76, -400), coral2: P(118, -412), coral3: P(160, -412), coral4: P(200, -400) };
// quem fica em pé quando a igreja lota: primeiro o fundo, depois as laterais, sem fechar o corredor nem as portas
export function emPe(tem, solidos) {
  const portas = Object.entries(SALAS).filter(([id]) => aberta(tem, id)).map(([, q]) => q), l = [], poe = (x, y, l2 = 15) => { const s = Math.sign(x); if (Math.abs(x) > 140 && portas.some(q => q.lado === s && y > q.porta[0] - 24 && y < q.porta[1] + 24)) return; if (solidos.some(q => x + l2 > q.x0 && x - l2 < q.x1 && y + 10 > q.y0 && y - 10 < q.y1)) return; l.push({ pe: true, x, y }); };
  for (const y of [122, 158, 194]) for (const x of [84, -84, 124, -124, 164, -164, 202, -202]) poe(x, y); BANCOS.forEach((b, i) => { if (i < 2 || tem.has('banco' + (i + 1))) poe(Math.sign(b.x) * 207, b.y - 6, 12); }); return l;
}
// tudo o que fica no altar anda junto quando a igreja cresce
const ALTAR = [NAVE, MUNDO].map(q => [q, 'y0']).concat([[PALCO, 'y1']], [PONTOS.pulpito, PONTOS.gazo, PONTOS.entrega, PONTOS.ensaio, ...['som', 'musica', 'bateria', 'louvor', 'coral', 'luzes', ...OBRAS].map(k => PLACAS[k]), ...FILAS.gazo, ...['louvor', 'teclado', 'violao', 'bateria', 'coral1', 'coral2', 'coral3', 'coral4'].map(k => POSTOS[k])].map(q => [q, 'y'])).map(([q, k]) => [q, k, q[k]]);
export let recuo = 0;
export function mede(tem) { recuo = OBRAS.filter(k => tem.has(k)).length * AMPLIA; for (const [q, k, v] of ALTAR) q[k] = v - recuo; if (OBRAS.some(k => tem.obras?.[k])) MUNDO.y0 -= 190; } // com obra atrás do palco, dá para ver um pouco mais

// onde fica cada móvel, conforme o que já foi comprado. A tela desenha esta mesma lista
export function arranjo(compras) {
  mede(compras); const r = -recuo, l = [], p = (id, x, y, de, dy = 0) => l.push({ id, x, y, de, dy }), tem = k => compras.has(k), ob = k => !!compras.obras?.[k], et = k => etapaDaObra(k, compras.obras[k].falta);
  BANCOS.forEach((b, i) => { const k = 'banco' + (i + 1); if (i < 2 || tem(k)) { p('bancoAtras', b.x, b.y - 8, k); p('banco', b.x, b.y + 12, k); } });
  p('pulpito', 0, r - 345); p('gazo', PONTOS.gazo.x, PONTOS.gazo.y + 2); p('estante', -186, 236); p('escrivaninha', 424, -322); p('estante', 292, -392); p('estante', 352, -392); p('poltrona', 388, -176); p('vaso', 516, -388); p('vaso', 268, -146); p('flores', -40, r - 322); p('flores', 66, r - 322); if (!tem('midia')) p('vaso', 198, 236); if (!tem('loja')) p('vaso', 198, 84);
  if (tem('som')) { p('caixaSom', -196, r - 324, 'som'); p('caixaSom', 196, r - 324, 'som'); } if (tem('musica')) p('teclado', -166, r - 404, 'musica'); if (tem('louvor')) p('microfone', -78, r - 350, 'louvor'); if (tem('bateria')) p('bateria', -82, r - 408, 'bateria');
  if (tem('cantina')) { p('cozinha', -394, -10, 'cantina'); p('balcao', -452, 98, 'cantina'); MESAS.forEach(m => p('mesa', m.x, m.y + 6, 'cantina')); p('vaso', -528, 242, 'cantina'); if (tem('bolo')) { p('bolo', -508, 99, 'bolo', -40); p('bolo', -300, -9, 'bolo', -44); } }
  if (tem('loja')) { p('estoqueLoja', 394, -10, 'loja'); p('balcaoLoja', 452, 98, 'loja'); p('livros', 366, 212, 'loja'); p('arara', 486, 212, 'loja'); p('vaso', 528, 168, 'loja'); }
  if (tem('kids')) { p('escorrega', -506, -302, 'kids'); p('mesinha', -310, -162, 'kids'); p('nichos', -470, -390, 'kids'); p('vaso', -262, -378, 'kids'); } if (tem('midia')) { p('mesaMidia', 140, 210, 'midia'); p('camera', 190, 78, 'midia'); }
  // terrenos ainda vazios
  // o que há no canteiro muda com a etapa: material, andaime e, por fim, tinta
  const canteiro = (k, x, y, s) => { const e = et(k); if (e < 3) p('tijolos', x - s * 82, y + 126); if (e < 2) p('betoneira', x + s * 46, y + 110); if (e === 1 || e === 2) p('andaime', x + s * 76, y + 22); if (e === 3) { p('tintas', x - s * 82, y + 126); p('tintas', x + s * 60, y + 60); } };
  if (ob('cantina')) canteiro('cantina', -394, 66, -1); else if (!tem('cantina')) { p('arvore', -470, 150); p('obra', -330, 200); p('arbusto', -380, 60); }
  if (ob('loja')) canteiro('loja', 394, 66, 1); else if (!tem('loja')) { p('ipe', 470, 150); p('tijolos', 330, 200); p('arbusto', 390, 70); }
  if (ob('kids')) canteiro('kids', -394, -314, -1); else if (!tem('kids')) { p('arvore', -340, -230); p('arbusto', -480, -190); p('ipe', -500, -300); }
  if (OBRAS.some(ob)) { p('andaime', -196, r - 452); p('andaime', 196, r - 452); p('obra', -176, 222); }
  JARDIM.forEach(([x, y]) => p('canteiro', x, y + 6)); p('arvore', -560, 400); p('ipe', -256, 352); p('bancoPraca', -400, 410); p('poste', -124, 462); p('poste', 84, 462); p('arbusto', -400, 352); p('arbusto', -520, 352); if (tem('estac')) p('placaEstac', 122, 440, 'estac'); else if (ob('estac')) { p('obra', 250, 444); p('obra', 380, 444); p('obra', 510, 444); if (et('estac') < 3) { p('betoneira', 330, 400); p('tijolos', 470, 396); } else p('tintas', 470, 400); } else { p('canteiro', 300, 410); p('arvore', 430, 420); p('arbusto', 200, 356); p('arbusto', 540, 380); p('ipe', 566, 440); }
  for (const x of [-560, -380, -190, -95, 210, 390, 560]) p(x % 3 ? 'arbusto' : 'arvore', x, 786); for (const x of [-600, -300, 300, 600]) p('arvore', x, -528); p('ipe', -430, -524); p('ipe', 450, -524); if (!OBRAS.some(ob)) { p('arbusto', -150, r - 572); p('arbusto', 140, r - 572); }  if (recuo) for (let y = -520; y > r - 470; y -= 104) { p(y % 208 ? 'arvore' : 'ipe', -300, y - 60); p(y % 208 ? 'arbusto' : 'arvore', 300, y - 70); }
  return l;
}
const PE = { obra: [72, 12], estante: [54, 18], vaso: [26, 14], flores: [18, 10], poste: [14, 10], bancoPraca: [72, 16], placaEstac: [12, 8], arvore: [22, 14], ipe: [22, 14], arbusto: [52, 16], camera: [34, 14], luzMidia: [30, 12] }; // o que também barra o caminho
const caixa = (x, y, w, d) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - d, y1: y });
// tudo o que ninguém atravessa. tem = conjunto de compras feitas
export function solidos(tem) {
  mede(tem); const r = -recuo, l = [], R = (x0, y0, x1, y1) => l.push({ x0, y0, x1, y1 });
  R(-700, -1300, 700, NAVE.y0); if (recuo) { R(-700, -1300, -220, -464); R(220, -1300, 700, -464); } R(-700, FACHADA.y0, -FACHADA.porta, FACHADA.y1); R(FACHADA.porta, FACHADA.y0, 700, FACHADA.y1);
  R(-700, 548, 700, 900); R(-800, -1300, -614, 900); R(614, -1300, 800, 900);
  for (const s of [-1, 1]) {
    R(s < 0 ? -244 : 220, NAVE.y0, s < 0 ? -220 : 244, -420); const x0 = s < 0 ? -244 : 220, portas = Object.entries(SALAS).filter(([id, q]) => q.lado === s && aberta(tem, id)).map(([, q]) => q.porta).sort((a, b) => a[0] - b[0]);
    let y = -420; for (const [a, b] of portas) { R(x0, y, x0 + 24, a); y = b; } R(x0, y, x0 + 24, 250);
    R(s < 0 ? -700 : 244, -130, s < 0 ? -244 : 700, -40); R(s < 0 ? -700 : 544, -700, s < 0 ? -544 : 700, 250);
    for (const [id, q] of Object.entries(SALAS)) if (q.lado === s && !aberta(tem, id)) R(q.x0, q.y0, q.x1, q.y1);
  }
  R(-220, r - 314, -PALCO.degrau, r - 300); R(PALCO.degrau, r - 314, 220, r - 300); // beira do palco
  l.push(caixa(0, r - 346, 44, 12)); // púlpito
  l.push(caixa(PONTOS.gazo.x, PONTOS.gazo.y + 4, 44, 22));
  BANCOS.forEach((b, i) => { if (i < 2 || tem.has('banco' + (i + 1))) l.push(caixa(b.x, b.y + 15, 148, 26)); });
  if (tem.has('som')) for (const s of [-1, 1]) l.push(caixa(s * 196, r - 326, 44, 24));
  if (tem.has('musica')) l.push(caixa(-166, r - 406, 62, 20));
  if (tem.has('bateria')) l.push(caixa(-82, r - 410, 84, 24));
  if (tem.has('cantina')) { l.push(caixa(-394, -16, 300, 26), caixa(-452, 96, 184, 26)); MESAS.forEach(m => l.push(caixa(m.x, m.y + 8, 44, 24))); }
  if (tem.has('loja')) { l.push(caixa(394, -16, 300, 26), caixa(452, 96, 184, 26), caixa(486, 214, 84, 30), caixa(366, 214, 84, 30)); }
  if (tem.has('kids')) l.push(caixa(-506, -300, 64, 70), caixa(-310, -160, 70, 34), caixa(-470, -388, 110, 28));
  if (tem.has('midia')) l.push(caixa(140, 212, 130, 26)); l.push(caixa(424, -318, 124, 28), caixa(388, -174, 46, 24));
  if (tem.has('estac') || tem.obras?.estac) R(ESTAC.x0, ESTAC.y0 - 20, ESTAC.x1 + 30, ESTAC.y1);
  for (const [x, y] of JARDIM) l.push(caixa(x, y + 8, 60, 20));
  for (const m of arranjo(tem)) if (PE[m.id]) l.push(caixa(m.x, m.y + 3, ...PE[m.id]));
  return l;
}
// altura do chão (palco e degrau), só para desenhar
export function altura(x, y) { y += recuo; if (y > -286 || Math.abs(x) > 220 || y < -464) return 0; if (y < -310) return PALCO.alt; return Math.abs(x) <= PALCO.degrau ? PALCO.alt * Math.min(1, (-286 - y) / 24) : 0; }

// ---- caminho (A* em uma grade) ----
const C = 12, X0 = -600, Y0 = -948, LX = 100, LY = 127, RAIO = 13.5;
const cel = (x, y) => Math.max(0, Math.min(LX - 1, Math.floor((x - X0) / C))) + LX * Math.max(0, Math.min(LY - 1, Math.floor((y - Y0) / C)));
const cx = i => X0 + (i % LX + .5) * C, cy = i => Y0 + (Math.floor(i / LX) + .5) * C;
export function bate(l, x, y, r) { for (const q of l) { const dx = x - Math.max(q.x0, Math.min(q.x1, x)), dy = y - Math.max(q.y0, Math.min(q.y1, y)); if (dx * dx + dy * dy < r * r) return true; } return false; }
// só vale o chão ligado à rua: um vão fechado entre móveis conta como parede, e ninguém é mandado para lá
export function grade(l) {
  const g = new Uint8Array(LX * LY); for (let i = 0; i < g.length; i++) g[i] = bate(l, cx(i), cy(i), RAIO) ? 1 : 2; const f = [cel(0, 505)]; g[f[0]] = 0;
  while (f.length) { const i = f.pop(), x = i % LX; for (const j of [x ? i - 1 : -1, x < LX - 1 ? i + 1 : -1, i - LX, i + LX]) if (g[j] === 2) { g[j] = 0; f.push(j); } } return g;
}
// quem ficou preso em um vão, ou embaixo de um móvel novo, volta para o chão livre mais próximo
export function solta(g, e) { const a = cel(e.x, e.y); if (!g[a]) return false; const b = livrePerto(g, a); if (g[b]) return false; e.x = cx(b); e.y = cy(b); return true; }
export const avista = (g, a, b) => reta(g, a.x, a.y, b.x, b.y);
function livrePerto(g, i) { if (!g[i]) return i; const x = i % LX, y = Math.floor(i / LX); for (let r = 1; r < 9; r++) { let m = -1, d = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= LX || v >= LY || g[u + v * LX]) continue; const q = a * a + b * b; if (q < d) { d = q; m = u + v * LX; } } if (m >= 0) return m; } return i; }
const custo = new Float64Array(LX * LY), de = new Int32Array(LX * LY), visto = new Int32Array(LX * LY); let volta = 0;
const VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]];
const reta = (g, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5); for (let k = 0; k <= n; k++) if (g[cel(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)]) return false; return true; };
// devolve os pontos até o destino, já sem os zigue-zagues; null quando não há caminho
export function caminho(g, x0, y0, x1, y1) {
  const a = livrePerto(g, cel(x0, y0)), b = livrePerto(g, cel(x1, y1)), bx = b % LX, by = Math.floor(b / LX), fila = [[0, a]]; volta++; custo[a] = 0; de[a] = -1; visto[a] = volta;
  const sobe = v => { fila.push(v); let i = fila.length - 1; while (i && fila[(i - 1) >> 1][0] > v[0]) { fila[i] = fila[(i - 1) >> 1]; i = (i - 1) >> 1; } fila[i] = v; };
  const tira = () => { const t = fila[0], v = fila.pop(); if (fila.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= fila.length) break; if (k + 1 < fila.length && fila[k + 1][0] < fila[k][0]) k++; if (fila[k][0] >= v[0]) break; fila[i] = fila[k]; i = k; } fila[i] = v; } return t[1]; };
  let achou = false; while (fila.length) { const i = tira(); if (i === b) { achou = true; break; } const x = i % LX, y = Math.floor(i / LX);
    for (const [dx, dy, c] of VIZ) { const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= LX || v >= LY) continue; const j = u + v * LX; if (g[j] || (dx && dy && (g[x + dx + y * LX] || g[x + v * LX]))) continue; const n = custo[i] + c; if (visto[j] === volta && custo[j] <= n) continue; visto[j] = volta; custo[j] = n; de[j] = i; sobe([n + Math.hypot(u - bx, v - by), j]); } }
  if (!achou) return null;
  const p = []; for (let i = b; i >= 0; i = de[i]) p.push({ x: cx(i), y: cy(i) }); p.reverse(); if (!g[cel(x1, y1)]) p.push({ x: x1, y: y1 });
  const s = []; let k = 0, px = x0, py = y0; while (k < p.length) { let m = k; for (let j = Math.min(p.length - 1, k + 40); j > k; j--) if (reta(g, px, py, p[j].x, p[j].y)) { m = j; break; } s.push(p[m]); px = p[m].x; py = p[m].y; k = m + 1; } return s;
}
// empurra para fora dos sólidos
export function desgruda(l, e, r) {
  for (let v = 0; v < 4; v++) for (const q of l) {
    const nx = Math.max(q.x0, Math.min(q.x1, e.x)), ny = Math.max(q.y0, Math.min(q.y1, e.y)); let dx = e.x - nx, dy = e.y - ny; const d2 = dx * dx + dy * dy; if (d2 >= r * r) continue;
    if (d2 > 1e-6) { const d = Math.sqrt(d2); e.x = nx + dx / d * r; e.y = ny + dy / d * r; continue; }
    const s = [[e.x - q.x0 + r, -1, 0], [q.x1 - e.x + r, 1, 0], [e.y - q.y0 + r, 0, -1], [q.y1 - e.y + r, 0, 1]].sort((a, b) => a[0] - b[0])[0]; e.x += s[1] * s[0]; e.y += s[2] * s[0];
  }
}
