// O bairro em 3D: a rua fechada para lazer, a igreja, a cantina, as casas, a praça e quem passa.
import * as T from '../vendor/three.js';
import { unir, B as BQ } from './modelos.js';
import { ARVORES } from './arvores.js';
import { materia, tex, reboco, gastar } from './visual.js';
import { aparencia } from './gente.js';
import * as BR from './bairro.js';
import * as C from './cantina.js';
import * as M from './mundo.js';
import { patio, LOTE } from './patio.js';

const B = (w, h, d) => new T.BoxGeometry(w, h, d); // caixa simples: a rua tem muitas peças
const cil = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), MAD = '#9a6236', ESC = '#6d4223', FERRO = '#2c2f36';
const CALCADA = 2.8, RUA = 8.8; // z: calçada da igreja até 2,8; rua até 8,8; depois a outra calçada e a praça
const duplo = materia({ side: T.DoubleSide });
const fosco = [.9, 0, 0], vidro = [.08, .25, 0];
// copa de árvore e arbusto: bola irregular
const copa = (r, k = 1, d = 2) => { const g = new T.IcosahedronGeometry(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, v = 1 + .13 * Math.sin(x * 7 + k) * Math.sin(y * 6 + k * 2) + .1 * Math.sin(z * 9 + k) * Math.cos(x * 8); p.setXYZ(i, x * r * v, y * r * v * .86, z * r * v); const n = [x + Math.cos(x * 7 + k) * .35, y + .15 + Math.cos(y * 6 + k) * .3, z + Math.cos(z * 9 + k) * .35], q = Math.hypot(...n) || 1; g.attributes.normal.setXYZ(i, n[0] / q, n[1] / q, n[2] / q); } return g; };
// folhas: cartões cruzados com um ramo desenhado, todos numa malha só
function ramo() {
  return tex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); const q = (i, k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1 + 1) % 1;
    for (let i = 0; i < 150; i++) { const a = q(i, 1) * 6.283, r = Math.sqrt(q(i, 2)) * w * .41, x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r, l = 13 + q(i, 3) * 9; g.save(); g.translate(x, y); g.rotate(a + (q(i, 4) - .5) * 1.8); g.fillStyle = `hsl(${88 + q(i, 5) * 26} ${34 + q(i, 6) * 16}% ${24 + i / 150 * 20 + q(i, 7) * 7}%)`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .62, l, 0); g.quadraticCurveTo(0, l * .62, -l, 0); g.fill(); g.strokeStyle = 'rgba(225,240,170,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-l * .8, 0); g.lineTo(l * .8, 0); g.stroke(); g.restore(); } });
}
function folhagem(L) {
  const P = [], N = [], U = [], C = [], I = [], c = new T.Color(), m = new T.Matrix4(), e = new T.Euler(), v = new T.Vector3(), n = new T.Vector3(); let k = 0;
  for (const [ax, az, giro, esc, f] of L) for (let i = 0; i < f.length; i += 4, k++) {
    const co = Math.cos(giro), se = Math.sin(giro), fx = f[i] / 100, fz = f[i + 2] / 100, x = (fx * co + fz * se) * esc, y = f[i + 1] / 100 * esc, z = (-fx * se + fz * co) * esc, t = f[i + 3] / 200 * esc * 1.08, luz = .72 + Math.min(.4, Math.max(0, (y - 3) * .13)) + (k * 7 % 10) * .012;
    for (let a = 0; a < 2; a++) { m.makeRotationFromEuler(e.set(Math.sin(k * 3.1) * .7, k * 1.9 + a * 1.57, Math.cos(k * 2.3) * .6)); const o = P.length / 3;
      for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(u * t, w * t, 0).applyMatrix4(m); P.push(ax + x + v.x, y + v.y, az + z + v.z); n.set(x + v.x * .8, (y - 3.9) + v.y * .8 + .5, z + v.z * .8).normalize(); N.push(n.x, n.y, n.z); U.push((u + 1) / 2, (w + 1) / 2); c.setScalar(luz); C.push(c.r, c.g, c.b); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } }
  const g = new T.BufferGeometry(); for (const [a, d, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(a, new T.Float32BufferAttribute(d, s)); g.setIndex(I);
  const q = new T.Mesh(g, new T.MeshStandardMaterial({ map: ramo(), vertexColors: true, alphaTest: .42, side: T.DoubleSide, shadowSide: T.DoubleSide, roughness: .85 })); q.castShadow = q.receiveShadow = true;
  // folhas entre a câmera e quem joga somem em pontinhos; a sombra delas continua
  q.alvo = { value: new T.Vector3(0, 1, 0) }; q.material.onBeforeCompile = h => { h.uniforms.alvo = q.alvo; h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.)).xyz;');
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; uniform vec3 alvo;').replace('#include <map_fragment>', `vec3 rumo = alvo - cameraPosition; float ao = clamp(dot(vMundo - cameraPosition, rumo) / dot(rumo, rumo), 0., 1.); float vao = distance(vMundo, cameraPosition + rumo * ao);
      if (ao < .97 && vao < .75 + .5 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))))) discard;\n#include <map_fragment>`); };
  return q;
}
// telhado de barro ondulado; a cor muda por telha
function telhado(l, prof, alto, x, y, z, giro = 0) {
  const nx = Math.round(l / .24), comp = Math.hypot(prof, alto), g = new T.PlaneGeometry(l, comp, nx * 2, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(Math.sin((p.getX(i) / l + .5) * nx * Math.PI)) * .07 + ((i / (nx * 2 + 1) | 0) % 2) * .012);
  g.computeVertexNormals(); g.rotateX(-Math.PI / 2 + Math.atan2(alto, prof)); const cores = ['#b5603c', '#a85535', '#c06a44', '#9c4d30'];
  return [g, (a, b, c) => cores[Math.abs(Math.floor((a + 50) / .24) * 7 + Math.floor((c + 50) * 2.2) * 3) % 4], x, y, z, 0, giro, 0, [.85, 0, 0]];
}
const janela = (x, y, w, h, grade = true) => [[B(w + .16, h + .16, .1), '#efe6d4', x, y, .02], [B(w, h, .03), '#33454d', x, y, .075, 0, 0, 0, vidro], [B(w + .3, .06, .2), '#efe6d4', x, y - h / 2 - .1, .09], [B(.035, h, .04), '#efe6d4', x, y, .09], ...(grade ? Array.from({ length: Math.round(w / .16) - 1 }, (_, i) => [cil(.009, .009, h, 5), FERRO, x - w / 2 + (i + 1) * w / Math.round(w / .16), y, .125]) : [])];
const portaDe = (x, cor, w = .95) => [[B(w + .2, 2.3, .1), '#efe6d4', x, 1.15, .02], [B(w, 2.15, .05), cor, x, 1.1, .065, 0, 0, 0, [.5, 0, 1]], ...[.55, 1.55].map(y => [B(w * .68, .7, .02), cor, x, y, .1, 0, 0, 0, [.5, 0, 1]]), [cil(.025, .025, .05), '#c9a45a', x + w * .38, 1.05, .13, 1.57], [B(w + .3, .07, .5), '#b3a792', x, .03, .28]];
// casa com a frente na calçada, virada para +z; (0,0) é o meio da frente
function casa(l, cor, corP, tipo, fundos) {
  const h = tipo === 1 ? 3.3 : 3, px = tipo === 2 ? 0 : -l * .28, barra = new T.Color(cor).multiplyScalar(.62).getStyle();
  const p = [[B(l, h, 5), cor, 0, h / 2, -2.5, 0, 0, 0, fosco], [B(l + .03, .75, .06), barra, 0, .375, 0, 0, 0, 0, fosco], ...portaDe(px, corP), telhado(l + .5, 3, 1.05, 0, h + .55, -1.2), [B(l + .5, .07, .07), ESC, 0, h + .01, .3]];
  if (tipo === 2) p.push(...janela(-l * .33, 1.65, 1.1, 1.1), ...janela(l * .33, 1.65, 1.1, 1.1)); else p.push(...janela(l * .14, 1.65, 1.3, 1.15), ...(l > 5.5 ? janela(l * .37, 1.65, .8, 1.15) : []));
  if (tipo === 1) p.push([B(1.9, .1, 1.1), '#efe6d4', px, 2.62, .5], ...[-1, 1].map(k => [cil(.05, .05, 2.6), '#efe6d4', px + k * .85, 1.3, .95]));
  // casa b: a lateral aparece do lote, então tem oitão, telhado de trás e janela
  if (fundos) { const o = new T.Shape([[-5, 0], [0, 0], [0, .03], [-2.72, 1], [-5, .03]].map(a => new T.Vector2(...a))); p.push([new T.ExtrudeGeometry(o, { depth: l, bevelEnabled: false }).rotateY(-Math.PI / 2), cor, l / 2, h - .01, 0, 0, 0, 0, fosco], telhado(l + .5, 2.75, 1.05, 0, h + .55, -4.02, Math.PI), [B(.02, .75, 5), barra, l / 2 + .01, .375, -2.5, 0, 0, 0, fosco]); }
  // vaso com flor e número
  p.push([cil(.17, .12, .3), '#c2622f', px + .95, .15, .3], [copa(.24, l), '#3f8f4c', px + .95, .45, .3], ...[0, 1, 2].map(i => [new T.SphereGeometry(.05, 8, 6), ['#d9543a', '#e0a72e', '#f4e9ef'][i], px + .95 + Math.cos(i * 2.1) * .15, .58, .3 + Math.sin(i * 2.1) * .15]), [B(.3, .2, .02), '#2f5f7a', px + .78, 1.85, .05]);
  return p;
}
// janela em arco da igreja
const arco = (x, y) => [[B(1, 1.5, .1), '#efe6d4', x, y, .02], [cil(.5, .5, .1, 24), '#efe6d4', x, y + .75, .02, 1.57], [B(.8, 1.45, .03), '#33454d', x, y, .075, 0, 0, 0, vidro], [cil(.4, .4, .03, 24), '#3b6f78', x, y + .72, .075, 1.57, 0, 0, vidro], [B(.03, 1.9, .04), '#efe6d4', x, y + .15, .1], [B(.8, .03, .04), '#efe6d4', x, y + .3, .1]];
function igreja(s) {
  const gr = s.espaco !== 'sala', h = gr ? 5 : 4.1, l = 8, cor = '#eadfca';
  const fr = new T.Shape([[-l / 2, 0], [l / 2, 0], [l / 2, h - .9], [1.6, h], [0, h + .9], [-1.6, h], [-l / 2, h - .9]].map(a => new T.Vector2(...a)));
  return [[new T.ExtrudeGeometry(fr, { depth: .25, bevelEnabled: false }), cor, 0, 0, -.25, 0, 0, 0, fosco], [B(l, h - 1, 6), cor, 0, (h - 1) / 2, -3.2, 0, 0, 0, fosco], [B(l + .03, .95, .06), '#3f6a5d', 0, .475, 0, 0, 0, 0, fosco], telhado(l + .2, 5.8, .5, 0, h - .65, -3.1),
    [B(2.3, 2.65, .12), ESC, 0, 1.3, .02], [B(2, 2.5, .05), '#2a1c12', 0, 1.25, .07], ...[-1, 1].flatMap(k => [[B(.94, 2.44, .06), MAD, k * 1.6, 1.24, .12], [B(.7, .9, .03), ESC, k * 1.6, 1.75, .15], [B(.7, .9, .03), ESC, k * 1.6, .7, .15], [B(.03, .5, .05), '#c9a45a', k * 1.98, 1.25, .18]]), [B(2.9, .09, .7), '#b3a792', 0, .03, .4],
    ...arco(-2.95, 1.9), ...arco(2.95, 1.9), [B(.13, 1.1, .1), ESC, 0, h + 1.35, -.12], [B(.66, .13, .1), ESC, 0, h + 1.55, -.12]];
}
const loja = (aberta) => [[B(6.2, 3.7, 5), '#d9a679', 0, 1.85, -2.5, 0, 0, 0, fosco], [B(6.24, .8, .06), '#a8583a', 0, .4, 0, 0, 0, 0, fosco], [B(6.4, .16, .3), '#efe6d4', 0, 3.72, 0], ...portaDe(-1.3, '#8f3f2a', 1.1), ...janela(1.15, 1.7, 2.3, 1.3, false),
  ...Array.from({ length: 12 }, (_, i) => [B(.47, .025, 1.25), i % 2 ? '#fbf3e2' : aberta ? '#c8472f' : '#8a8378', -2.6 + i * .472, 2.66, .6, .32, 0, 0, [.9, 0, 2]]), [B(5.7, .03, .03), FERRO, 0, 2.45, 1.18],
  ...(aberta ? [[B(.62, .9, .05), ESC, 2.6, .5, .75, -.2], [B(.52, .74, .03), '#22302c', 2.6, .52, .785, -.2], ...[0, 1, 2].map(i => [B(.3 - i * .05, .03, .01), '#f4efe2', 2.58, .7 - i * .14, .765 + i * .028, -.2])] : [[B(1.6, .7, .04), '#fbf3e2', 1.15, 1.75, .14]])];
function carro(cor) { const f = new T.Shape(); f.moveTo(-1.95, .35); f.lineTo(-2, .72); f.quadraticCurveTo(-1.9, .9, -1.2, .95); f.lineTo(-.72, 1.38); f.quadraticCurveTo(0, 1.5, .82, 1.4); f.lineTo(1.45, .98); f.quadraticCurveTo(2, .92, 2, .7); f.lineTo(1.95, .35); f.closePath();
  const v = new T.Shape([[-1.08, .97], [-.66, 1.33], [.76, 1.34], [1.28, .98]].map(a => new T.Vector2(...a)));
  return [[new T.ExtrudeGeometry(f, { depth: 1.5, bevelEnabled: true, bevelSize: .07, bevelThickness: .09, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -.75), cor, 0, 0, 0, 0, 0, 0, [.25, .35, 0]], [new T.ExtrudeGeometry(v, { depth: 1.7, bevelEnabled: false }).translate(0, 0, -.85), '#26343a', 0, 0, 0, 0, 0, 0, vidro], ...[-1.25, 1.25].flatMap(x => [-.8, .8].flatMap(z => [[cil(.33, .33, .2, 20), '#1b1c1f', x, .33, z, 1.57, 0, 0, fosco], [cil(.17, .17, .22, 12), '#c9ced6', x, .33, z, 1.57]])), ...[-.55, .55].flatMap(z => [[B(.05, .14, .32), '#fff4dd', -2.05, .7, z], [B(.05, .14, .3), '#b32e35', 2.05, .74, z]])]; }

// ---------- lugares ----------
// casas onde dá para bater: x da porta e lado da rua (1: lado da igreja, -1: lado da praça)
const FRENTES = [['c', -21.6, 5.6, '#8fb3a5', '#35594f', 1], ['b', -15.4, 6.6, '#e3b96a', '#6d4223', 2], ['a', 14.3, 6, '#c98a78', '#2f5f7a', 0]], FUNDO = [['d', -13, 6.6, '#a9bcd0', '#8f2f33', 2], ['e', 13, 6.6, '#e6d3a8', '#35594f', 1]], ZP = 11.4, PONTA = -7.5; // entre a casa b e a igreja fica o lote (patio.js); por isso a rua tem 7,5 m a mais deste lado
const desloca = (l, t) => (t === 2 ? 0 : -l * .28);
export const PORTAS = Object.fromEntries([...FRENTES.map(([id, x, l, , , t]) => [id, { x: x + desloca(l, t), z: .75, y: 2.75 }]), ...FUNDO.map(([id, x, l, , , t]) => [id, { x: x - desloca(l, t), z: ZP - .75, y: 2.75 }])]);
const IGREJA = { x: 0, z: .8 }, CANTINA = { x: 7.3 - 1.3, z: .8 }, CESTAS = { x: 2.9, z: .75 };
const LIXO = [[-5.5, 13.4], [-2.2, 15.6], [3.1, 13.2], [6.3, 15.2], [-6.6, 18.2], [1.3, 19.3], [5.4, 19.1], [-3.4, 20.6]];
const lixo = i => unir([[[cil(.045, .045, .15), '#c8472f', 0, .05, 0, 1.57, 0, .4, [.3, .6, 0]], [B(.2, .01, .15), '#f1ecdf', .14, .01, .1, .1, .5, .1]], [[copa(.15, 3), '#3a4046', 0, .11, 0, 0, 0, 0, [.35, 0, 5]], [cil(.02, .05, .07, 7), '#3a4046', 0, .25, 0]], [[cil(.04, .035, .2), '#7fb5c4', 0, .045, 0, 1.57, 0, 1, [.12, 0, 5]], [cil(.018, .018, .03), '#2f5f9a', .11, .045, .065, 1.57, 0, 1], [B(.13, .012, .1), '#dcc390', -.1, .01, -.12, 0, .8, .1]]][i % 3]);
const cesta = () => unir([[BQ(.44, .24, .32), '#c98d58', 0, .13, 0, 0, 0, 0, [.8, 0, 1]], [B(.47, .05, .35), '#9a6236', 0, .25, 0], ...[[-.13, '#e0a72e', .16], [0, '#c8472f', .2], [.12, '#f1ecdf', .18]].map(([x, c, h]) => [cil(.055, .055, h), c, x, .25 + h / 2, -.04]), [copa(.09, 2), '#3f8f4c', .06, .34, .09], [copa(.07, 4), '#d9913f', -.08, .31, .09]]);
const texto = (linhas, w, h, fundo, cor = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ roughness: .7, map: tex(512, Math.round(512 * h / w), (g, a, b) => { g.fillStyle = fundo; g.fillRect(0, 0, a, b); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = b / (linhas.length + .5); let f = s * .8; do g.font = `700 ${f -= 2}px "Baloo 2", sans-serif`; while (linhas.some(l => g.measureText(l).width > a * .9) && f > 10); linhas.forEach((l, i) => g.fillText(l, a / 2, s * (i + .8))); }) })); m.receiveShadow = true; return m; };

// calçada de pedra portuguesa em ondas
const pedra = tex(512, 512, (g, w) => { g.fillStyle = '#8b8477'; g.fillRect(0, 0, w, w); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const k = (x * 73 + y * 151) % 17, onda = ((y * 16 + Math.sin(x / 32 * Math.PI * 4) * 44) / 128 | 0) % 2; g.fillStyle = onda ? `hsl(30 6% ${30 + k * .6}%)` : `hsl(40 18% ${74 + k * .7}%)`; g.fillRect(x * 16 + 1 + k % 3 * .5, y * 16 + 1 + k % 2 * .6, 14, 14); } gastar(g, w, w, .2); });
pedra.wrapS = pedra.wrapT = T.RepeatWrapping;

export function criarRua(s, { criar, seguir, virar, balao, fx, heroi, mudou, conversa }) {
  const G = new T.Group(), b = BR.semanaDe(s), pes = [], fixos = [], predios = [], longe = [], std = o => new T.MeshStandardMaterial(o);
  const fixo = (x, z, w, d) => fixos.push({ x, z, w, d }), predio = (x, z, w, d) => { fixo(x, z, w, d); predios.push({ x, z, w, d }); };
  const plano = (w, d, x, y, z, m, rep) => { const g = new T.PlaneGeometry(w, d); if (rep) g.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? d : w) / rep; }); const p = new T.Mesh(g, m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; G.add(p); return p; };
  // chão: terra ao fundo, calçadas, rua e meio-fio
  plano(160, 120, 0, -.16, 10, std({ color: '#8d8468', roughness: 1, bumpMap: reboco })); const mp = std({ map: pedra, roughness: .8, bumpMap: reboco }); plano(81, 3.4, PONTA, 0, CALCADA - 1.7, mp, 2.4); plano(81, ZP - RUA, PONTA, 0, (RUA + ZP) / 2, mp, 2.4);
  plano(81, RUA - CALCADA, PONTA, -.13, (RUA + CALCADA) / 2, std({ color: '#4b4a4a', roughness: .95, bumpMap: reboco, bumpScale: 3 }), 3);
  const est = [], emp = (l, x, z, giro = 0, lista = est) => { const c = Math.cos(giro), n = Math.sin(giro); for (const [g, k, a = 0, y = 0, d = 0, rx = 0, ry = 0, rz = 0, sp] of l) { const q = g.clone().applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))); lista.push([q, k, x + a * c + d * n, y, z - a * n + d * c, 0, giro, 0, sp]); } };
  for (const z of [CALCADA, RUA]) est.push([B(81, .16, .14), '#c9c2b2', PONTA, -.07, z, 0, 0, 0, fosco]);
  for (let i = 0; i < 7; i++) est.push([B(.45, .012, 4.6), '#e9e4d6', -1.9 + i * .64, -.125, (RUA + CALCADA) / 2, 0, 0, 0, fosco]);
  // igreja, cantina e casas
  emp(igreja(s), 0, 0); for (const z of [-1.9, -4.5]) emp(arco(0, 1.9), -4, z, -Math.PI / 2); est.push([B(.03, .95, 6), '#3f6a5d', -4.01, .475, -3.2, 0, 0, 0, fosco]); predio(0, -3, 8, 6.1); const le = M.nomeNaParede(s, 6.4, .2); le.position.set(0, s.espaco === 'sala' ? 3.35 : 4.1, .02); G.add(le);
  emp(loja(!!s.cantina), 7.3, 0); predio(7.3, -2.5, 6.2, 5); if (s.cantina) { const c = M.letreiro('Cantina', 2.4); c.position.set(7.3, 3.2, .02); G.add(c); fixo(9.9, .75, .7, .4); } else { const p = texto(['ALUGA-SE', 'ponto para cantina'], 1.5, .62, '#fbf3e2', '#a8402a'); p.position.set(8.45, 1.75, .17); G.add(p); }
  for (const [id, x, l, c, p, t] of FRENTES) { emp(casa(l, c, p, t, id === 'b'), x, 0); predio(x, -2.5, l, 5); } for (const [, x, l, c, p, t] of FUNDO) { emp(casa(l, c, p, t), x, ZP, Math.PI); predio(x, ZP + 2.5, l, 5); }
  // quarteirões que continuam além da rua de lazer
  [[-27.5, 5.8, '#d0b9a0', 1], [-33.6, 6, '#b9c4a2', 2], [20.6, 5.8, '#d9c3cf', 2], [26.8, 6, '#c7a98a', 0]].forEach(([x, l, c, t]) => { emp(casa(l, c, '#6d4223', t), x, 0, 0, longe); predio(x, -2.5, l, 5); }); [[-19.8, 6.2, '#dcc48f', 0], [-26.2, 6, '#c9958a', 2], [-32.5, 6, '#b7c0a0', 1], [19.8, 6.2, '#9fb9b4', 2], [26.2, 6, '#d8cdb5', 1]].forEach(([x, l, c, t]) => { emp(casa(l, c, '#35594f', t), x, ZP, Math.PI, longe); predio(x, ZP + 2.5, l, 5); });
  // colunas das varandas e muros que fecham o fundo da praça
  for (const [l, z, g] of [[FRENTES, .95, 1], [FUNDO, ZP - .95, -1]]) for (const [, x, w, , , t] of l) if (t === 1) for (const k of [-1, 1]) fixo(x + g * desloca(w, t) + k * .85, z, .12, .12);
  for (const k of [-1, 1]) { est.push([B(.16, 1.2, 6.6), '#d9c7a6', k * 9.5, .6, 19.6, 0, 0, 0, fosco], [B(.26, .07, 6.7), '#b3674a', k * 9.5, 1.23, 19.6, 0, 0, 0, fosco]); fixo(k * 9.5, 19.6, 1.5, 6.6); } predios.push({ x: 0, z: 30, w: 90, d: 11 });
  // cavaletes que fecham a rua para os carros, e carros parados depois deles
  for (const k of [-1, 1]) { for (const z of [4.3, 7.3]) emp([...[-.9, .9].flatMap(x => [-.22, .22].map(d => [B(.06, 1.05, .05), '#efe6d4', x, .38, d * .9, d * 1.5])), ...[.62, .85].flatMap(y => Array.from({ length: 6 }, (_, i) => [B(.34, .16, .035), i % 2 ? '#fbf3e2' : '#d9543a', -.85 + i * .34, y, .03])) ], k < 0 ? PONTA - 17.6 : 17.6, z, Math.PI / 2); }
  emp(carro('#6f8fa8'), 21.5, 7.6, 0, longe); emp(carro('#a34a3c'), -30, 4, 0, longe); emp(carro('#d8d4c8'), -35, 7.6, Math.PI, longe);
  const faixa = texto(['RUA DE LAZER'], 1.9, .34, '#2f5f7a'); faixa.position.set(PONTA - 17.5, 1.25, 5.8); faixa.rotation.y = Math.PI / 2; const f2 = texto(['RUA DE LAZER'], 1.9, .34, '#2f5f7a'); f2.position.set(17.5, 1.25, 5.8); f2.rotation.y = -Math.PI / 2; G.add(faixa, f2); for (const x of [PONTA - 17.55, 17.55]) for (const z of [4.9, 6.7]) est.push([cil(.03, .03, 1.5), FERRO, x, .62, z]);
  // postes com fio
  for (const x of [-30.5, -17.2, -4.1, 11.1, 23]) { est.push([cil(.09, .13, 6.2), '#a39d92', x, 3.1, 2.5, 0, 0, 0, fosco], [B(1.3, .1, .1), ESC, x, 5.8, 2.5], [cil(.03, .03, 1.2), FERRO, x, 5.1, 3, 1.2], [B(.26, .1, .45), '#8e96a3', x, 5.3, 3.6]); fixo(x, 2.5, .24, .24); } for (const d of [-.5, 0, .5]) for (const [a, c] of [[-30.5, -17.2], [-17.2, -4.1], [-4.1, 11.1], [11.1, 23]]) { const q = new T.QuadraticBezierCurve3(new T.Vector3(a + d * .1, 5.9, 2.5 + d * .6), new T.Vector3((a + c) / 2, 5.1, 2.5 + d * .6), new T.Vector3(c, 5.9, 2.5 + d * .6)); est.push([new T.TubeGeometry(q, 14, .012, 4), '#1b1c1f']); }
  // fundo verde e prédios ao longe
  for (let i = -2; i < 16; i++) { longe.push([copa(1.9 + (i % 3) * .6, i, 1), i % 2 ? '#4d7a44' : '#5f8a4c', -30 + i * 4, 1.2, 28.5 + (i % 3) * 1.4, 0, 0, 0, [.95, 0, 7]]); if (i % 2) longe.push([new T.BoxGeometry(5, 7 + (Math.abs(i) * 7 % 5), 4), ['#cbbfae', '#b7b3ad', '#d3c3a8'][Math.abs(i) % 3], -34 + i * 4.6, 3, 40 + (i % 3) * 5, 0, 0, 0, fosco], [new T.BoxGeometry(5, 6 + (i * 5 % 4), 4), '#c6b8a4', -32 + i * 4.4, 3, -16 - (i % 3) * 4, 0, 0, 0, fosco], ...(i < 0 ? [] : [-1.5, 0, 1.5].flatMap(x => [2.6, 4.3].map(y => [new T.BoxGeometry(.8, .9, .06), '#56646b', -32 + i * 4.4 + x, y, -13.98 - (i % 3) * 4, 0, 0, 0, vidro])))); }

  // ---------- praça ----------
  const praca = new T.Group(); G.add(praca); const arvores = [[-7.2, 14.2], [7.2, 13.6], [-7.6, 20.8], [7.4, 21], [0, 21.8]];
  const gTronco = ARVORES.map(a => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a.p.map(v => v / 100), 3)); g.setIndex(a.i); g.computeVertexNormals(); return g; });
  const verde = folhagem(arvores.map(([x, z], i) => [x, z, i * 2.1, 1 + (i % 3) * .06, ARVORES[i % 2].f])); G.add(verde);
  arvores.forEach(([x, z], i) => { const e = 1 + (i % 3) * .06; est.push([gTronco[i % 2].clone().scale(e, e, e), '#6b4f38', x, 0, z, 0, i * 2.1, 0, [.9, 0, 1]]); fixo(x, z, .5, .5); });
  fixo(0, 16.4, 2.5, 2.5); fixo(CESTAS.x, .5, 1.3, .6); let pracaNivel = -1;
  // só para a câmera: troncos e muros laterais. Só para quem anda: as frestas entre as casas
  for (const [x, z] of arvores) predios.push({ x, z, w: .04, d: .04 }); for (const k of [-1, 1]) { fixo(k * 16.5, 11.9, 2.4, .7); }
  { const p = patio(s, { texto, copa }); est.push(...p.pecas); G.add(...p.malhas); fixos.push(...p.fixos); predios.push(...p.predios); }
  const BANCOS = [[-3.3, 14.6, .9], [3.3, 14.6, -.9], [-3.3, 18.3, 2.3], [3.3, 18.3, -2.3]];
  function montarPraca() {
    const n = BR.nivel(b); if (n === pracaNivel) return; pracaNivel = n; praca.traverse(o => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); praca.clear(); fixos.splice(nFixos); predios.splice(nPredios);
    const L = [];
    // gramado: seco e com falhas no começo, verde depois
    const chao = new T.Mesh(new T.PlaneGeometry(18.4, 12), std({ roughness: .96, bumpMap: reboco, bumpScale: 2, map: tex(1024, 668, (g, w, h) => { const e = w / 18.4, X = x => (x + 9.2) * e, Y = z => (z - ZP) * e, q = (i, k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1 + 1) % 1; g.fillStyle = n ? '#6f9a4a' : '#a09a66'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = n ? `hsl(${84 + q(i, 1) * 22} ${36 + q(i, 2) * 14}% ${34 + q(i, 3) * 16}%)` : `hsl(${46 + q(i, 1) * 18} ${24 + q(i, 2) * 14}% ${42 + q(i, 3) * 20}%)`; g.globalAlpha = .55; g.fillRect(q(i, 4) * w, q(i, 5) * h, 2, 3 + q(i, 6) * 4); } g.globalAlpha = 1;
      const mancha = (x, y, r0, k, c) => { g.fillStyle = c; g.beginPath(); for (let a = 0; a < 26; a++) { const t = a / 26 * 6.283, r = r0 * (1 + .22 * Math.sin(t * 3 + k) + .1 * Math.sin(t * 7 + k * 2)); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r * .75); } g.closePath(); g.fill(); };
      if (!n) for (let i = 0; i < 16; i++) mancha(q(i, 7) * w, q(i, 8) * h, 22 + q(i, 9) * 38, i, '#b39b70');
      const trilha = (c, m) => { g.fillStyle = c; g.beginPath(); for (let y = 0; y <= h; y += 12) g.lineTo(X(-1.05 - m) + Math.sin(y * .05) * 3, y); for (let y = h; y >= 0; y -= 12) g.lineTo(X(1.05 + m) + Math.sin(y * .06 + 2) * 3, y); g.fill(); g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, Y(15.55 - m) + Math.sin(x * .05) * 3); for (let x = w; x >= 0; x -= 12) g.lineTo(x, Y(17.25 + m) + Math.sin(x * .06 + 1) * 3); g.fill(); g.beginPath(); g.arc(X(0), Y(16.4), (2.7 + m) * e, 0, 7); g.fill(); };
      trilha(n ? '#55783a' : '#8d8558', .07); trilha('#cdb88f', 0); for (let i = 0; i < 2600; i++) { const x = q(i, 11) * w, y = q(i, 12) * h; if (Math.abs(x - X(0)) < 1.05 * e || Math.abs(y - Y(16.4)) < .85 * e || Math.hypot(x - X(0), y - Y(16.4)) < 2.6 * e) { g.fillStyle = i % 2 ? 'rgba(120,98,66,.35)' : 'rgba(240,226,196,.4)'; g.fillRect(x, y, 2, 2); } } gastar(g, w, h, .18); }) })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, .004, ZP + 6); chao.receiveShadow = true; praca.add(chao);
    for (const k of [-1, 1]) L.push([B(8.2, .14, .12), '#c9c2b2', k * 5.1, .05, ZP + .06, 0, 0, 0, fosco]);
    // canteiro redondo do meio
    L.push([new T.TorusGeometry(1.15, .13, 8, 36), '#c9c2b2', 0, .2, 16.4, 1.57, 0, 0, fosco], [cil(1.15, 1.15, .3, 32), '#c9c2b2', 0, .1, 16.4, 0, 0, 0, fosco], [cil(1.05, 1.05, .05, 24), '#5f4630', 0, .26, 16.4, 0, 0, 0, fosco]);
    if (!n) L.push(...[0, 1, 2].map(i => [new T.ConeGeometry(.05, .4, 4), '#8d8550', Math.cos(i * 2) * .5, .42, 16.4 + Math.sin(i * 2) * .5]));
    if (n > 0) { const fl = (x, z, k) => [[copa(.2, k, 1), '#3f8f4c', x, .38, z, 0, 0, 0, [.9, 0, 7]], ...[0, 1, 2, 3].map(i => [new T.SphereGeometry(.055, 7, 5), ['#d9543a', '#f0b93a', '#f4e3ee', '#a86bb0'][(k + (i >> 1)) % 4], x + Math.cos(i * 1.6 + k) * .14, .52 + (i % 2) * .05, z + Math.sin(i * 1.6 + k) * .14])]; for (let i = 0; i < 15; i++) { const r = .25 + (i % 3) * .28; L.push(...fl(Math.cos(i * 2.4) * r, 16.4 + Math.sin(i * 2.4) * r, i)); } for (const k of [-1, 1]) for (let i = 0; i < 9; i++) L.push(...fl(k * (1.9 + i * .8), ZP + .5, i).map(p => { p[3] -= .2; return p; })); for (const k of [-1, 1]) fixos.push({ x: k * 5.1, z: ZP + .45, w: 8, d: .5 }); }
    if (n > 1) { for (const [x, z, g] of BANCOS) { const c = Math.cos(g), q = Math.sin(g), pc = (geo, cor, a, y, d, rx = 0) => L.push([geo.rotateX(rx), cor, x + a * c + d * q, y, z - a * q + d * c, 0, g]); for (const d of [-.17, 0, .17]) pc(B(1.5, .04, .14), MAD, 0, .45, d); for (const y of [.66, .84]) pc(B(1.5, .13, .035), MAD, 0, y, -.27, -.15); for (const a of [-.6, .6]) { pc(B(.06, .45, .44), FERRO, a, .22, 0); pc(B(.05, .5, .05), FERRO, a, .68, -.27, -.15); } fixos.push({ x, z, w: 1.25, d: 1.1 }); }
      for (const k of [-1, 1]) for (const d of [-.45, .45]) L.push([cil(.04, .04, 2.4), '#d9543a', 6 + k * 1.3, 1.1, 17.4 + d, d * .75]); L.push([cil(.04, .04, 2.7), '#d9543a', 6, 2.22, 17.4, 0, 0, 1.57]); for (const x of [5.4, 6.6]) { L.push([B(.45, .04, .22), '#2f5f7a', x, .5, 17.4]); for (const d of [-.2, .2]) L.push([cil(.008, .008, 1.7, 5), FERRO, x + d, 1.36, 17.4]); } fixos.push({ x: 6, z: 17.4, w: 2.9, d: 1.2 }); }
    if (n > 2) { const P4 = [[-4.6, 13.4], [4.6, 13.4], [4.6, 19.6], [-4.6, 19.6]], lam = []; for (const [i, [x, z]] of P4.entries()) { L.push([cil(.035, .05, 3.3), FERRO, x, 1.65, z]); fixos.push({ x, z, w: .15, d: .15 }); const [u, v] = P4[(i + 1) % 4], cv = new T.QuadraticBezierCurve3(new T.Vector3(x, 3.25, z), new T.Vector3((x + u) / 2, 2.7, (z + v) / 2), new T.Vector3(u, 3.25, v)); L.push([new T.TubeGeometry(cv, 12, .01, 4), '#1b1c1f']); for (let k = 1; k < 9; k++) { const q = cv.getPoint(k / 9); lam.push([new T.SphereGeometry(.06, 8, 6), '#fff', q.x, q.y - .07, q.z]); } }
      const m = unir(lam, new T.MeshBasicMaterial({ color: new T.Color('#ffd98f').multiplyScalar(2.2) })); m.castShadow = false; praca.add(m);
      L.push([B(5.2, 2.2, .18), '#efe6d4', -4.6, 1.1, 22.7, 0, 0, 0, fosco]); const mural = new T.Mesh(new T.PlaneGeometry(5, 2), std({ roughness: .8, map: tex(1024, 410, (g, w, h) => { const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#f6c650'); c.addColorStop(.6, '#f0935a'); c.addColorStop(1, '#3f8f7c'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff1c9'; g.beginPath(); g.arc(w * .76, h * .42, 62, 0, 7); g.fill(); g.fillStyle = '#2f7a66'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 130, h + 40, 120, 0, 7); g.fill(); } ['#e9c8a6', '#a8683f', '#5f3a25', '#c98d63', '#7c4d31'].forEach((p, i) => { const x = 130 + i * 92; g.fillStyle = ['#c8472f', '#2f5f9a', '#f4efe2', '#77527f', '#e0a72e'][i]; g.beginPath(); g.ellipse(x, h - 52, 40, 74, 0, 0, 7); g.fill(); g.fillStyle = p; g.beginPath(); g.arc(x, h - 148, 27, 0, 7); g.fill(); }); g.fillStyle = '#fff'; g.font = '800 76px "Baloo 2", sans-serif'; g.fillText('Nossa praça', 60, 108); gastar(g, w, h, .1); }) })); mural.position.set(-4.6, 1.15, 22.6); mural.rotation.y = Math.PI; mural.receiveShadow = true; praca.add(mural); predios.push({ x: -4.6, z: 22.9, w: 5.4, d: .3 }); }
    praca.add(unir(L)); M.refazerSombra();
  }
  const nFixos = fixos.length, nPredios = predios.length, corpo = unir(est, duplo), fundo = unir(longe, duplo); fundo.castShadow = false; G.add(corpo, fundo); for (const g of [...est, ...longe]) g[0].dispose();

  // ---------- o que muda na semana ----------
  const sujeira = new T.Group(), pilha = new T.Group(), nasMaos = new T.Group(), luzes = new T.Group(); G.add(sujeira, pilha, luzes); heroi.g.add(nasMaos);
  const mesinha = unir([[B(1.3, .05, .6), MAD, 0, .72, 0], ...[-.58, .58].flatMap(x => [-.22, .22].map(z => [B(.05, .7, .05), ESC, x, .35, z]))]); mesinha.position.set(CESTAS.x, 0, .5); G.add(mesinha);
  const gl = new T.OctahedronGeometry(.13), ml = new T.MeshBasicMaterial({ color: '#ffd45e' }), larga = o => { o.traverse(x => x.geometry?.dispose()); o.clear(); };
  function arrumar() {
    larga(sujeira); for (const i of b.lixo) { const m = lixo(i); m.position.set(LIXO[i][0], .01, LIXO[i][1]); m.rotation.y = i; m.scale.setScalar(1.35); m.userData.i = i; sujeira.add(m); }
    larga(pilha); for (let i = 0; i < BR.faltam(b); i++) { const m = cesta(); m.position.set(CESTAS.x + (i - 1) * .42, .745, .5); m.scale.setScalar(.85); m.rotation.y = 1.5; pilha.add(m); }
    larga(nasMaos); for (let i = 0; i < b.cestas; i++) { const m = cesta(); m.scale.setScalar(.68); m.position.set(0, .98 + i * .2, -.4); nasMaos.add(m); } heroi.leva = b.cestas ? 'caixa' : false;
    luzes.clear(); for (const c of BR.CASAS) if (BR.querCesta(b, c) || (!b.cestas && BR.querVisita(b, c))) { const m = new T.Mesh(gl, ml), p = PORTAS[c]; m.position.set(p.x, p.y, p.z + (p.z < 5 ? -.25 : .25)); luzes.add(m); }
    montarPraca();
  }

  // ---------- quem passa ----------
  const FAIXAS = [[1.35, 1, 1.05], [2.05, -1, 1.2], [9.3, 1, 1.1], [9.9, -1, 1]];
  const fim = l => (l > 0 ? 24 : PONTA - 24);
  FAIXAS.forEach(([z, l, v], f) => { for (let k = 0; k < 2; k++) { const p = criar(aparencia(), l * (f * 5.3 + k * 24 - 28) + PONTA / 2, z); Object.assign(p, { z, l, v, rota: [[fim(l), z]], para: 0 }); pes.push(p); } });
  // na praça, duas pessoas conversando
  for (const k of [-1, 1]) { const p = criar(aparencia(900 + k), 2.1 + k * .5, 12.9, k > 0 ? Math.PI / 2 : -Math.PI / 2); Object.assign(p, { fica: true, giro: p.g.rotation.y, para: 0 }); pes.push(p); }
  function passo(dt, t) {
    const h = heroi.g.position; for (const p of pes) { const g = p.g.position, dx = h.x - g.x, dz = h.z - g.z, d = Math.hypot(dx, dz);
      if (p.para > 0) { p.para -= dt; p.modo = p.para > 1 ? (d < 1.05 ? 'apertar' : 'acenar') : 'parado'; virar(p, Math.atan2(-dx, -dz), dt); continue; }
      if (p.fica) { p.modo = 'parado'; virar(p, p.giro, dt); continue; }
      if (pes.some(q => q !== p && q.z === p.z && !q.fica && (q.g.position.x - g.x) * p.l > 0 && (q.g.position.x - g.x) * p.l < .85)) { p.modo = 'parado'; continue; }
      if (d < .75 && dx * p.l > -.1) { p.modo = 'parado'; continue; } // espera quem está na frente
      if (Math.abs(fim(p.l) - g.x) < .3 && pes.some(q => q !== p && q.z === p.z && Math.abs(q.g.position.x - fim(-p.l)) < 1.2)) { p.modo = 'parado'; continue; }
      if (seguir(p, dt, p.v)) { g.x = fim(-p.l); p.rota = [[fim(p.l), p.z]]; p.ola = false; } }
    for (const m of luzes.children) { m.rotation.y = t * 2; m.position.y = 2.75 + Math.sin(t * 3 + m.position.x) * .07; }
  }

  // ---------- o que dá para fazer aqui ----------
  const pronto = (r, fala) => { if (r.erro) return r.erro; fx.bom(); arrumar(); mudou(r.novo); return fala || ''; };
  const CONVITES = ['Vou sim!', 'Que horas é o culto?', 'Posso levar as crianças?', 'Obrigado pelo convite'];
  function contexto(g) {
    const d = (o, r) => Math.hypot(o.x - g.x, o.z - g.z) < r;
    if (d(IGREJA, 1.5)) return ['Entrar na igreja', null, 'igreja']; if (d(CANTINA, 1.6)) return [s.cantina ? 'Entrar na cantina' : `Abrir a cantina (R$ ${C.ABRIR})`, null, 'cantina'];
    if (BR.faltam(b) > 0 && d(CESTAS, 1.6)) return [`Montar cestas (R$ ${BR.custoCestas(b)})`, () => pronto(BR.pegarCestas(s), 'Leve uma cesta a cada casa com luz dourada.')];
    for (const c of BR.CASAS) if (d(PORTAS[c], 1.7)) { if (BR.querCesta(b, c)) return ['Entregar cesta', () => pronto(BR.entregar(s, c), b.cestas > 1 ? '“Chegou na hora certa. Obrigado!”' : 'Todas as cestas foram entregues!')]; if (!b.cestas && BR.querVisita(b, c)) return ['Visitar a família', () => { const r = BR.visitar(s, c); if (r.erro) return r.erro; fx.toque(); arrumar(); mudou(); conversa(r.conversa, boa => pronto(BR.responder(s, boa), boa ? 'A visita fez muito bem. Comunhão +10' : 'A família agradeceu. Comunhão +5')); }]; }
    const l = b.lixo.map(i => [Math.hypot(LIXO[i][0] - g.x, LIXO[i][1] - g.z), i]).sort((x, y) => x[0] - y[0])[0]; if (l && l[0] < 1.2) return b.cestas ? ['Mãos ocupadas', () => 'Entregue as cestas antes de limpar a praça.'] : [b.lixo.length === BR.LIXO ? 'Começar o mutirão' : 'Recolher', () => { const r = BR.catar(s, l[1]); return pronto(r, r.fim ? 'A praça ficou limpa! Comunhão e confiança subiram.' : ''); }];
    const p = b.conversas < BR.CONVERSAS && pes.filter(p => !p.ola && p.para <= 0).map(p => [p.g.position.distanceTo(g), p]).sort((x, y) => x[0] - y[0])[0]; if (p && p[0] < 1.6) return ['Convidar para o culto', () => { const r = BR.conversar(s); if (r.erro) return r.erro; p[1].ola = true; p[1].para = 2.6; heroi.acena = 1.6; heroi.gesto = p[0] < 1.05 ? 'apertar' : 'acenar'; virar(heroi, Math.atan2(g.x - p[1].g.position.x, g.z - p[1].g.position.z), 1); balao(p[1], CONVITES[b.conversas - 1]); return pronto(r, r.fim ? 'Você convidou bastante gente nesta semana!' : ''); }];
    return null;
  }
  const perto = l => { const g = heroi.g.position; return l.sort((x, y) => Math.hypot(x.x - g.x, x.z - g.z) - Math.hypot(y.x - g.x, y.z - g.z))[0] || null; };
  // para onde a seta aponta e o que falta fazer
  function guia() {
    if (b.cestas) return [`Entregue as cestas nas casas com luz dourada. Faltam ${b.cestas}.`, perto(b.pedem.map(c => PORTAS[c]))];
    if (s.cantina?.aberto?.semana === s.semana) return ['A cantina ficou aberta. Volte para lá.', CANTINA];
    if (b.lixo.length && b.lixo.length < BR.LIXO) return [`Mutirão na praça: faltam ${b.lixo.length}.`, perto(b.lixo.map(i => ({ x: LIXO[i][0], z: LIXO[i][1], y: -1.1 })))];
    if (b.conversas && b.conversas < BR.CONVERSAS) return [`Convide quem passa: ${b.conversas} de ${BR.CONVERSAS}.`, null];
    if (s.acoes < 1) return ['Sem tarefas livres. Volte para a igreja e faça o culto.', IGREJA];
    if (s.cansaco >= 85) return ['Cansaço alto demais. Volte à igreja e descanse na mesa de estudo.', IGREJA];
    if (!C.podeAbrir(s)) return ['Abra a cantina ao lado da igreja, ou ajude o bairro com convites, cestas, visitas e mutirão.', CANTINA];
    return [`Tarefas livres: ${s.acoes}. Convide quem passa, leve cestas, visite uma casa ou limpe a praça.`, null];
  }
  // a câmera para antes de entrar em um prédio
  function camera(de, para) { verde.alvo.value.copy(heroi.g.position).setY(heroi.g.position.y + 1); let k = 1; for (const p of predios) { let a = 0, z = 1; for (const [e, m, t] of [['x', p.x, p.w / 2 + .3], ['z', p.z, p.d / 2 + .3]]) { const v = para[e] - de[e], o = de[e] - m; if (Math.abs(v) < 1e-5) { if (Math.abs(o) > t) { a = 2; break; } continue; } let t0 = (-t - o) / v, t1 = (t - o) / v; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); z = Math.min(z, t1); } if (a < z && a <= 1) k = Math.min(k, a); } if (k < 1) { para.lerpVectors(de, para, Math.max(.1, k)); para.y += (1 - k) * .55; }
    // passa por baixo das copas em vez de entrar nelas
    const vx = para.x - de.x, vz = para.z - de.z, q = vx * vx + vz * vz || 1; for (const [x, z] of arvores) { const k = Math.max(0, Math.min(1, ((x - de.x) * vx + (z - de.z) * vz) / q)); if (Math.hypot(de.x + vx * k - x, de.z + vz * k - z) < 2.2) para.y = Math.min(para.y, 1.9); }
    if (Math.abs(para.x) > 9.15 && Math.abs(de.x) < 9.5 && para.z > 16 && de.z > 16) { para.x = Math.sign(para.x) * 9.15; para.y = Math.max(para.y, 2.9); } } // do lado de dentro do muro
  const planta = { x: 17, z: 99, palcoZ: -999, palcoY: 0, lim: [PONTA - 17, 17, LOTE.fundo + .35, 21.5], alt: z => (z > CALCADA + .05 && z < RUA - .05 ? -.13 : 0), sombra: 27, meio: 7 };
  const entrar = () => { M.montarFora(G, planta); arrumar(); };
  const some = () => { pes.forEach(p => p.some()); larga(nasMaos); nasMaos.removeFromParent(); heroi.leva = false; gl.dispose(); verde.material.map.dispose(); verde.material.dispose(); gTronco.forEach(g => g.dispose()); praca.traverse(o => { if (o.material?.map) o.material.map.dispose(); }); };
  return { lugares: { ...PORTAS, lixo: LIXO, cestas: CESTAS, igreja: IGREJA, cantina: CANTINA }, b, pes, passo, contexto, guia, camera, entrar, arrumar, some, obstaculos: () => fixos };
}
