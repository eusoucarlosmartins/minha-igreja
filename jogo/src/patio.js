// O lote ao lado da igreja: à venda, comprado e, por fim, estacionamento. Só desenho: as regras ficam em regras.js.
import * as T from '../vendor/three.js';
import { tex, reboco, gastar } from './visual.js';

export const LOTE = { x0: -12, x1: -4.1, fundo: -15.2 }; // da casa vizinha até a igreja
const { x0, x1, fundo } = LOTE, L = x1 - x0, MX = (x0 + x1) / 2, PORTAO = [-8.2, -4.5], PASSO = 2.35, VAGA = 4.4, ORDEM = [1, 3, 0, 4, 2];
const B = (w, h, d) => new T.BoxGeometry(w, h, d), cil = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n);
const FERRO = '#2c2f36', MAD = '#9a6236', fosco = [.9, 0, 0], vidro = [.07, .3, 0], tinta = [.22, .35, 0], preto = [.7, 0, 5];
const sorte = (i, k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1 + 1) % 1, zVaga = i => -3.4 - PASSO * (i + .5);
// quantos carros aparecem: cresce com a igreja e nunca enche tudo
export const carrosDe = membros => Math.max(1, Math.min(5, Math.round(membros / 9)));

// ---------- carro sem marca: m é meio comprimento, t a altura do teto; a frente olha para -x ----------
const TIPOS = [{ m: 1.85, t: 1.47, e: 1.2, a: [-.95, -.3, 1.2, 1.72] }, { m: 2.08, t: 1.42, e: 1.3, a: [-.9, -.2, .85, 1.5] }, { m: 2.05, t: 1.66, e: 1.27, a: [-1.02, -.42, 1.45, 1.9] }];
function carro(cor, tipo) {
  const { m, t, e, a } = TIPOS[tipo], alto = tipo === 2 ? .1 : 0, c = .88 + alto, S = l => new T.Shape(l.map(p => new T.Vector2(...p)));
  const afina = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > c) p.setZ(i, p.getZ(i) * (1 - .2 * Math.min(1.1, (y - c) / (t - c)))); } g.computeVertexNormals(); return g; };
  const faz = (f, d, b = 0) => afina(new T.ExtrudeGeometry(f, { depth: d, bevelEnabled: !!b, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -d / 2));
  const corpo = new T.Shape(), y0 = .27 + alto; corpo.moveTo(-m + .06, y0); corpo.lineTo(-m, .5 + alto); corpo.quadraticCurveTo(-m + .02, .74 + alto, -m + .28, .79 + alto); corpo.quadraticCurveTo(-m + .7, c, a[0], c); corpo.lineTo(a[3], c); corpo.quadraticCurveTo(m - .04, c - .02, m, .7 + alto); corpo.lineTo(m - .05, y0);
  for (const x of [e, -e]) { corpo.lineTo(x + .37, y0); corpo.absarc(x, .33, .375, .0, Math.PI, false); corpo.lineTo(x - .37, y0); } corpo.closePath();
  const cab = new T.Shape(); cab.moveTo(a[0], c - .03); cab.quadraticCurveTo((a[0] + a[1]) / 2 - .03, (c + t) / 2 + .06, a[1], t - .03); cab.quadraticCurveTo((a[1] + a[2]) / 2, t + .03, a[2], t - .05); cab.quadraticCurveTo((a[2] + a[3]) / 2 + .05, (c + t) / 2 + .05, a[3], c - .03); cab.closePath();
  const mx = (a[1] + a[2]) / 2 - .05, h0 = c + .03, h1 = t - .11, v = k => a[0] + (a[1] - a[0]) * k, w = k => a[3] + (a[2] - a[3]) * k; // janelas dos lados, para-brisa e vidro de trás
  const lados = [S([[v(.12) + .1, h0], [v(.86) + .07, h1], [mx - .04, h1], [mx - .04, h0]]), S([[mx + .04, h0], [mx + .04, h1], [w(.84) - .08, h1], [w(.12) - .1, h0]])];
  // vidro da frente e de trás: acompanha a curva da cabine, um pouco para fora
  const faixa = (p0, pc, p1, k) => { const l = Array.from({ length: 9 }, (_, i) => { const q = .07 + i * .105, r = 1 - q, x = r * r * p0[0] + 2 * r * q * pc[0] + q * q * p1[0], y = r * r * p0[1] + 2 * r * q * pc[1] + q * q * p1[1], dx = r * (pc[0] - p0[0]) + q * (p1[0] - pc[0]), dy = r * (pc[1] - p0[1]) + q * (p1[1] - pc[1]), n = Math.hypot(dx, dy); return [x, y, k * dy / n, -k * dx / n]; }); return S([...l.map(([x, y, a, b]) => [x + a * .042, y + b * .042]), ...l.reverse().map(([x, y]) => [x, y])]); };
  const frente = faixa([a[0], c - .03], [(a[0] + a[1]) / 2 - .03, (c + t) / 2 + .06], [a[1], t - .03], -1), tras = faixa([a[3], c - .03], [(a[2] + a[3]) / 2 + .05, (c + t) / 2 + .05], [a[2], t - .05], 1);
  const P = [[faz(corpo, 1.5, .07), cor, 0, 0, 0, 0, 0, 0, tinta], [faz(cab, 1.42, .03), cor, 0, 0, 0, 0, 0, 0, tinta], ...lados.map(f => [faz(f, 1.5), '#1c262b', 0, 0, 0, 0, 0, 0, vidro]), [faz(frente, 1.3), '#1c262b', 0, 0, 0, 0, 0, 0, vidro], [faz(tras, 1.24), '#1c262b', 0, 0, 0, 0, 0, 0, vidro],
    [B(m * 2 - .1, .16, 1.5), '#17181b', 0, y0 + .02, 0, 0, 0, 0, preto], [B(.07, .2, 1.34), '#1b1c1f', -m - .045, .42 + alto, 0, 0, 0, 0, preto], [B(.07, .2, 1.4), '#1b1c1f', m + .045, .42 + alto, 0, 0, 0, 0, preto], [B(.02, .11, .36), '#dfe2e0', -m - .085, .43 + alto, 0], [B(.02, .11, .36), '#dfe2e0', m + .075, .58 + alto, 0], [B(.05, .09, .62), '#1b1c1f', -m - .05, .63 + alto, 0, 0, 0, 0, preto]];
  for (const k of [-1, 1]) { P.push([B(.16, .13, .34), '#f3efe2', -m + .0, .68 + alto, k * .6, 0, k * -.22, .12, [.1, .3, 0]], [B(.12, .17, .24), '#a3222b', m + .025, .68 + alto, k * .62, 0, k * .12, 0, [.16, .1, 0]], [B(.1, .11, .17), cor, v(.2) + .2, c + .07, k * .86, 0, 0, 0, tinta]);
    for (const x of [v(0) + .22, mx, w(.1) - .42]) P.push([B(.012, .42, .012), '#17181b', x, c - .25, k * .818, 0, 0, 0, preto]); for (const x of [mx - .2, w(.3) - .5]) P.push([B(.15, .025, .03), '#c9ced6', x, c - .1, k * .828]);
    for (const x of [-e, e]) P.push([cil(.325, .325, .21, 22), '#1a1b1d', x, .325, k * .71, 1.57, 0, 0, fosco], [cil(.215, .215, .22, 18), '#b9bec6', x, .325, k * .712, 1.57, 0, 0, [.35, .8, 0]], ...[0, 1, 2, 3, 4].map(j => [B(.07, .225, .09), '#4b4f57', x + Math.cos(j * 1.257 + .3) * .14, .325 + Math.sin(j * 1.257 + .3) * .14, k * .712, 1.57, j * -1.257 - .3, 0, [.6, .3, 0]]), [cil(.05, .05, .235, 8), '#c9ced6', x, .325, k * .712, 1.57]); }
  return P;
}
const CORES = [['#e4e3dd', 0], ['#8e2f2f', 1], ['#35475c', 2], ['#9a9fa3', 0], ['#2b2d31', 1]];

// ---------- chão ----------
function chao(n) {
  const e = 80, W = Math.round(L * e), H = Math.round(-fundo * e), X = x => (x - x0) * e, Z = z => (z - fundo) * e;
  return tex(W, H, (g, w, h) => {
    if (n < 2) {
      g.fillStyle = n ? '#a5825c' : '#97805a'; g.fillRect(0, 0, w, h); const q = (i, k) => sorte(i, k + n);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${28 + q(i, 1) * 10} ${24 + q(i, 2) * 14}% ${34 + q(i, 3) * 26}%)`; g.globalAlpha = .5; const r = 1 + q(i, 4) * 2.5; g.fillRect(q(i, 5) * w, q(i, 6) * h, r, r); }
      for (let i = 0; i < (n ? 26 : 90); i++) { const borda = n ? (i % 2 ? .02 : .98) : q(i, 7), cx = borda * w, cy = q(i, 8) * h, r = 30 + q(i, 9) * 60; for (let k = 0; k < 130; k++) { const a = k * 2.4, d = r * Math.sqrt(k / 130); g.globalAlpha = .65; g.fillStyle = `hsl(${62 + q(k, i) * 30} 32% ${28 + q(k, i + 5) * 18}%)`; g.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, 2, 6); } }
      if (n) { g.globalAlpha = .16; g.strokeStyle = '#4d3a26'; g.lineWidth = 15; for (const k of [0, 105]) { g.beginPath(); g.moveTo(X(-7.1) + k, h); g.bezierCurveTo(X(-7.4) + k, h * .6, X(-5.8) + k, h * .5, X(-7.6) + k, 60); g.stroke(); } }
      g.globalAlpha = 1; return gastar(g, w, h, .3);
    }
    // blocos de concreto encaixados
    g.fillStyle = '#6f6d69'; g.fillRect(0, 0, w, h); for (let y = 0, j = 0; y < h; y += 8, j++) for (let x = -(j % 2) * 8, i = 0; x < w; x += 16, i++) { g.fillStyle = `hsl(${34 + sorte(i, j) * 8} 4% ${54 + sorte(j, i + 3) * 10}%)`; g.fillRect(x + .6, y + .6, 14.8, 6.8); }
    gastar(g, w, h, .22); g.globalAlpha = .88; const ta = '#f1eee4', f = .1 * e, xv = X(x0 + .12), cv = VAGA * e;
    // vaga reservada, com a faixa de acesso
    g.fillStyle = '#2f6fa8'; g.fillRect(xv, Z(-3.4), cv, 2.35 * e); g.save(); g.translate(X(x0 + 2.5), Z(-2.22)); g.rotate(-Math.PI / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(-8, -58, 10, 0, 7); g.fill(); g.beginPath(); g.moveTo(-8, -38); g.lineTo(-6, 2); g.lineTo(24, 2); g.lineTo(36, 38); g.lineTo(48, 34); g.moveTo(-7, -20); g.lineTo(20, -20); g.stroke(); g.beginPath(); g.arc(-4, 16, 32, .5, 3.9); g.stroke(); g.restore();
    g.fillStyle = ta; for (const z of [-1.05, -3.4, ...[1, 2, 3, 4, 5].map(i => -3.4 - PASSO * i + (i > 4 ? .06 : 0))]) g.fillRect(xv, Z(z) - f / 2, cv, f);
    g.font = '700 52px "Baloo 2", sans-serif'; g.textAlign = 'center'; for (let i = 0; i < 5; i++) { g.save(); g.translate(X(x0 + VAGA - .22), Z(zVaga(i))); g.rotate(-Math.PI / 2); g.fillText(i + 1, 0, 18); g.restore(); }
    for (const z of [-5.2, -11]) { const x = X(-5.9), y = Z(z); g.beginPath(); g.moveTo(x - 9, y + 60); g.lineTo(x + 9, y + 60); g.lineTo(x + 9, y - 10); g.lineTo(x + 27, y - 10); g.lineTo(x, y - 62); g.lineTo(x - 27, y - 10); g.lineTo(x - 9, y - 10); g.fill(); }
    g.globalAlpha = 1; for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(110,106,100,${.25 + sorte(i, 3) * .4})`; g.fillRect(sorte(i, 1) * w, sorte(i, 2) * h, 2 + sorte(i, 4) * 3, 2); } // tinta gasta
    for (let i = 0; i < 5; i++) { const x = X(-9.6 + sorte(i, 8)), y = Z(zVaga(i)) + 8, d = g.createRadialGradient(x, y, 0, x, y, 34); d.addColorStop(0, 'rgba(28,26,24,.34)'); d.addColorStop(1, 'rgba(28,26,24,0)'); g.fillStyle = d; g.fillRect(x - 34, y - 34, 68, 68); }
  });
}

// devolve peças para a malha da rua, malhas prontas e o que segura quem anda e a câmera
export function patio(s, { texto, copa }) {
  const n = s.estacionamento || 0, pecas = [], malhas = [], fixos = [], predios = [], fixo = (x, z, w, d) => fixos.push({ x, z, w, d });
  const por = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; malhas.push(m); }, em = (l, x, z, giro = 0) => { const c = Math.cos(giro), q = Math.sin(giro); for (const [g, k, a = 0, y = 0, d = 0, rx = 0, ry = 0, rz = 0, sp] of l) pecas.push([g.clone().applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))), k, x + a * c + d * q, y, z - a * q + d * c, 0, giro, 0, sp]); };
  const piso = new T.Mesh(new T.PlaneGeometry(L, -fundo), new T.MeshStandardMaterial({ map: chao(n), roughness: n > 1 ? .86 : 1, bumpMap: reboco, bumpScale: n > 1 ? .6 : 2.5 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; por(piso, MX, .012, fundo / 2);
  // muros do lado e do fundo: crus antes da obra, pintados depois
  const mc = n > 1 ? '#e6dcc6' : '#b9a78e', A = 1.9; for (const [x, z, w, d] of [[x0 - .08, (fundo - 5) / 2, .16, -fundo - 5], [x1 + .06, (fundo - 6.2) / 2, .16, -fundo - 6.2], [MX, fundo - .08, L + .2, .16]]) { pecas.push([B(w, A, d), mc, x, A / 2, z, 0, 0, 0, fosco], [B(w + .1, .07, d + .1), n > 1 ? '#3f6a5d' : '#8f8372', x, A + .03, z, 0, 0, 0, fosco]); predios.push({ x, z, w, d }); if (n > 1) pecas.push([B(w + .02, .5, d + .02), '#3f6a5d', x, .25, z, 0, 0, 0, fosco]); }
  for (const [x, r] of [[-10.6, 1.7], [-7.4, 2], [-5, 1.5]]) pecas.push([copa(r, x, 3), '#44683a', x, 2.1, fundo - 2.3, 0, 0, 0, [.95, 0, 7]]);
  // fora do lote nada muda: quem anda continua parando na frente das casas
  const lado = (a, b) => fixo((a + b) / 2, -9.85, b - a, 20.3); lado(-40, x0); lado(x1, 40);
  const [g0, g1] = PORTAO;
  if (!n) { // à venda: cerca de arame, mato alto e placa
    fixo(MX, 0, L, .5); for (let i = 0; i < 6; i++) pecas.push([B(.1, 1.35, .1), '#a9a293', x0 + .15 + i * (L - .3) / 5, .67, .1, 0, 0, i % 2 ? .03 : -.02, fosco]); for (const y of [.35, .7, 1.05, 1.28]) pecas.push([cil(.008, .008, L - .3, 4), '#6f6a62', MX, y, .16, 0, 0, 1.57]);
    for (let i = 0; i < 90; i++) { const x = x0 + .4 + sorte(i, 1) * (L - .8), z = i < 30 ? -.25 - sorte(i, 2) * .7 : -.8 - sorte(i, 2) * 13.8; for (let k = 0; k < 6; k++) { const h = .22 + sorte(i, k + 4) * .5; pecas.push([new T.ConeGeometry(.022, h, 3, 1, true), ['#7d8a48', '#8f8d4e', '#6b7f42', '#a3985a'][(i + k) % 4], x + Math.cos(k * 1.05) * .07, h / 2, z + Math.sin(k * 1.05) * .07, Math.sin(k * 1.05) * .32, 0, -Math.cos(k * 1.05) * .32, [.95, 0, 7]]); } }
    for (const x of [-9, -7.1]) pecas.push([B(.08, 2.1, .08), MAD, x, 1.05, .28]); por(texto(['VENDE-SE', 'terreno de 120 m²'], 2.1, .95, '#fbf3e2', '#a8402a'), -8.05, 1.62, .33); pecas.push([B(2.16, 1.01, .03), '#efe6d4', -8.05, 1.62, .31]);
  } else {
    fixo((x0 + g0) / 2, .05, g0 - x0, .2); fixo(-4.28, .05, .4, .2);
    if (n < 2) { // comprado: cerca nova, terra limpa e material da obra
      const cerca = (a, b, z) => { const k = Math.max(1, Math.round((b - a) / 1.8)); for (let i = 0; i <= k; i++) pecas.push([cil(.055, .06, 1.25, 8), '#7a5030', a + (b - a) * i / k, .62, z]); for (const y of [.35, .72, 1.08]) pecas.push([B(b - a + .1, .13, .035), '#b57a48', (a + b) / 2, y, z + .065]); };
      cerca(x0 + .1, g0, .05); pecas.push([cil(.065, .07, 1.35, 8), '#7a5030', g1, .67, .05]);
      em([...[.3, .62, .94, 1.18].map(y => [B(3.2, .1, .035), '#c98d58', 1.6, y, 0]), ...[.05, 1.6, 3.15].map(x => [B(.1, 1, .04), '#b57a48', x, .74, .03]), [B(3.25, .09, .03), '#b57a48', 1.6, .74, -.03, 0, 0, .28]], g0 + .08, -.05, Math.PI / 2); fixo(g0 + .08, -1.65, .1, 3.2); // porteira aberta para dentro
      for (const x of [-11.3, -9.1]) pecas.push([B(.08, 2.3, .08), MAD, x, 1.15, .18]); por(texto([s.igreja, 'Futuro estacionamento'], 2.7, 1, '#1f5a52', '#f4ead2'), -10.2, 1.85, .24); pecas.push([B(2.78, 1.08, .03), '#efe6d4', -10.2, 1.85, .215]);
      for (let i = 0; i < 4; i++) { const z = -5.2 - i * PASSO; for (const x of [x0 + .5, x0 + 4.6]) pecas.push([B(.05, .5, .05), '#c98d58', x, .25, z]); pecas.push([cil(.006, .006, 4.1, 4), '#e9e4d6', x0 + 2.55, .42, z, 0, 0, 1.57]); } // vagas marcadas com barbante
      pecas.push([copa(1, 4, 3).scale(1.15, .72, 1), '#c9ae7c', -10.6, 0, -2.6, 0, 0, 0, [1, 0, 0]]); fixo(-10.6, -2.6, 2, 1.7);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) if (j < 4 || i < 3) pecas.push([B(.19, .1, .37), ['#98958f', '#8b8883', '#a5a29b'][(i * 5 + j * 3 + k) % 3], -5.4 + i * .2, .19 + j * .105, -13.9 + k * .39, 0, 0, 0, fosco]); for (const z of [-14, -13.5, -13]) pecas.push([B(1.3, .13, .1), '#b57a48', -4.9, .065, z]); fixo(-4.9, -13.5, 1.4, 1.3);
    } else { // pronto: mureta, canteiro, vagas, postes e carros
      const a = x0 + .05, w = g0 - a, mx = a + w / 2; pecas.push([B(w, .9, .18), '#eadfca', mx, .45, .05, 0, 0, 0, fosco], [B(w + .02, .24, .2), '#3f6a5d', mx, .12, .05, 0, 0, 0, fosco], [B(w + .08, .06, .26), '#efe6d4', mx, .93, .05, 0, 0, 0, fosco]); for (const x of [g0, g1 + .1]) pecas.push([B(.3, 1.5, .3), '#eadfca', x, .75, .05, 0, 0, 0, fosco], [B(.38, .07, .38), '#3f6a5d', x, 1.53, .05, 0, 0, 0, fosco]);
      pecas.push([B(w - .3, .2, .12), '#c9c2b2', mx - .1, .1, -.72, 0, 0, 0, fosco]); for (let i = 0; i < 7; i++) pecas.push([copa(.34, i, 2), i % 2 ? '#3f7d45' : '#4a8a4a', a + .35 + i * (w - .8) / 6, .5, -.34, 0, 0, 0, [.9, 0, 7]]); fixo(mx, -.35, w - .1, .9);
      // portão de correr aberto, atrás do canteiro
      em([[B(3, .05, .05), FERRO, 0, 1.3, 0], [B(3, .05, .05), FERRO, 0, .16, 0], ...Array.from({ length: 21 }, (_, i) => [B(.022, 1.15, .022), FERRO, -1.5 + i * .15, .73, 0])], mx + .1, -.1);
      const plc = texto([s.igreja, 'Estacionamento'], 2.3, .58, '#1f5a52', '#f4ead2'); por(plc, mx - .05, .57, .155);
      pecas.push([cil(.04, .05, 2.75), '#8e96a3', g0 + .02, 1.4, .24], [B(.66, .66, .035), '#f1eee4', g0 + .02, 2.5, .285]); por(texto(['P'], .6, .6, '#2f6fa8'), g0 + .02, 2.5, .306);
      for (let i = -1; i < 5; i++) { const z = i < 0 ? -2.22 : zVaga(i); for (const k of [-.45, .45]) pecas.push([B(.14, .11, .62), i < 0 ? '#2f6fa8' : '#d8b24a', x0 + .5, .06, z + k, 0, 0, 0, fosco]); }
      pecas.push([cil(.03, .03, 1.9), '#8e96a3', x0 + .2, .95, -2.22]); const pc = texto(['Vaga', 'reservada'], .5, .5, '#2f6fa8'); por(pc, x0 + .24, 1.75, -2.22, Math.PI / 2); pecas.push([B(.03, .54, .54), '#f1eee4', x0 + .215, 1.75, -2.22]);
      for (const [x, z, k] of [[x1 - .28, -7.1, -1], [x1 - .28, -14.3, -1], [x0 + .25, -.45, 1]]) { pecas.push([cil(.05, .08, 4.7), '#4a4f59', x, 2.35, z, 0, 0, 0, [.45, .6, 0]], [cil(.15, .17, .2), '#b9b3a6', x, .1, z, 0, 0, 0, fosco], [B(1.1, .06, .07), '#4a4f59', x + k * .5, 4.66, z, 0, 0, k * .06, [.45, .6, 0]], [B(.55, .06, .24), '#4a4f59', x + k * 1.2, 4.7, z, 0, 0, k * .06, [.45, .6, 0]], [B(.46, .02, .18), '#fffbe8', x + k * 1.2, 4.665, z, 0, 0, k * .06, [.3, 0, 0]]); fixo(x, z, .25, .25); }
      for (let k = 0, q = carrosDe(s.membros); k < q; k++) { const i = ORDEM[k], z = zVaga(i) + (sorte(i, 5) - .5) * .18, x = x0 + .62 + TIPOS[CORES[i][1]].m; em(carro(...CORES[i]), x, z, (i % 3 === 1 ? Math.PI : 0) + (sorte(i, 6) - .5) * .05); fixo(x, z, TIPOS[CORES[i][1]].m * 2 + .1, 1.75); }
    }
  }
  return { pecas, malhas, fixos, predios };
}
