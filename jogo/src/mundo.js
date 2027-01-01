// Cena 3D: sala, móveis, luz e câmera.
import * as T from '../vendor/three.js';
import { planta, caixaDe } from './regras.js';
import { ITENS } from './dados.js';
import { MOVEIS, pulpito, mesa, armario, unir, B } from './modelos.js';
import { tempo, materia, tex, reboco, gastar, criarCeu, reflexos, acabamento, autoNivel, poeira } from './visual.js';
import { deitada, empilhada, simbolo, valida, CORES } from './marca.js';
const duplo = materia({ side: 2 }), soSombra = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

export { T };
export const cena = new T.Scene(); cena.fog = new T.Fog('#d9c3a2', 14, 60);
export const camera = new T.PerspectiveCamera(55, 1, .1, 160);
export let render, pos;
let nivel = 2, auto = null, larg = 1, alt = 1;
export function iniciar(tela) {
  render = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap; render.toneMapping = T.ACESFilmicToneMapping;
  tela.addEventListener('webglcontextrestored', () => { for (const k in reflexo) delete reflexo[k]; clima(climaAtual); teto_(); });
  pos = acabamento(render); auto = autoNivel(2);
}
// ---------- qualidade: 2 completa, 1 média, 0 leve ----------
function aplicarNivel() { render.setPixelRatio(Math.min(devicePixelRatio, [1, 1.35, 1.75][nivel])); render.setSize(larg, alt, false); const r = render.getPixelRatio(); pos.tamanho(Math.round(larg * r), Math.round(alt * r)); sol.castShadow = nivel > 0; teto.castShadow = nivel > 1; teto_(); sol.intensity = CLIMA[climaAtual].k * (nivel ? 1 : .28); }
export function tamanho(w, h) { larg = w; alt = h; aplicarNivel(); }
export const qualidade = () => nivel;
// a sombra das luminárias só é refeita quando um móvel muda; as pessoas têm sombra própria no chão
let tetoVelho = true;
function teto_() { tetoVelho = true; }
function sombraDoTeto() { teto.shadow.autoUpdate = false; sol.shadow.autoUpdate = true; if (!tetoVelho) return () => {}; tetoVelho = false; const g = []; cena.traverse(o => { if (o.isSkinnedMesh && o.castShadow) { o.castShadow = false; g.push(o); } }); teto.shadow.needsUpdate = true; if (sol.shadow.map && g.length > 1) sol.shadow.autoUpdate = false; return () => g.forEach(o => { o.castShadow = true; }); }
const limpar = o => o.traverse(x => { if (x.geometry) x.geometry.dispose(); const t = x.material?.map; if (t && o.userData.tela) { t.dispose(); x.material.dispose(); } });
export function fixarNivel(n) { auto = n < 0 ? autoNivel(2) : null; nivel = n < 0 ? 2 : n; aplicarNivel(); }
export function desenhar(dt, real) {
  if (auto && document.visibilityState === 'visible' && auto.quadro(real)) { nivel = auto.nivel; aplicarNivel(); }
  tempo.value += dt; const dentro = camera.position.y < ALT - .05; if (forro) forro.visible = dentro;
  const volta = sombraDoTeto();
  nivel === 2 ? pos.desenhar(cena, camera) : render.render(cena, camera); volta();
}
const ceu = criarCeu(); cena.add(ceu);
const amb = new T.HemisphereLight('#fff1dc', '#8a6f55', .5); cena.add(amb);
const sol = new T.DirectionalLight('#ffe0b0', 4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0005; sol.shadow.normalBias = .02; sol.shadow.radius = 3; cena.add(sol, sol.target);
// luz das luminárias: desce do teto e dá a sombra suave embaixo de tudo
const teto = new T.DirectionalLight('#ffd9a6', 1); teto.castShadow = true; teto.shadow.mapSize.set(1024, 1024); teto.shadow.bias = -.001; teto.shadow.normalBias = .03; teto.shadow.radius = 5; cena.add(teto, teto.target);
const coloridas = [-1, 1].map(() => { const l = new T.PointLight('#fff', 0, 12, 1.4); cena.add(l); return l; });
const SOL = new T.Vector3(.83, .52, .2).normalize(); ceu.material.uniforms.sol.value.copy(SOL);

const ALT = 3.5, LISTRA = 1.05;
// ladrilho hidráulico: cor e relevo do rejunte
const desenhoPiso = relevo => tex(1024, 1024, (g, w) => {
  g.fillStyle = relevo ? '#c8c8c8' : '#d8cbb2'; g.fillRect(0, 0, w, w);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = ((i * 7 + j * 13) % 5) / 5; g.save(); g.translate(i * 256 + 128, j * 256 + 128); g.scale(2, 2);
    if (!relevo) { g.fillStyle = `hsl(${38 + k * 5} ${30 + k * 6}% ${76 + k * 5}%)`; g.fillRect(-64, -64, 128, 128);
      g.fillStyle = '#5f7f74'; for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(26, -34, 0, -54); g.quadraticCurveTo(-26, -34, 0, -12); g.fill(); }
      g.fillStyle = '#a05f45'; g.rotate(Math.PI / 4); g.fillRect(-10, -10, 20, 20); g.rotate(-Math.PI / 4); for (const [a, b] of [[-64, -64], [64, -64], [-64, 64], [64, 64]]) { g.beginPath(); g.arc(a, b, 20, 0, 7); g.fill(); g.strokeStyle = '#5f7f74'; g.lineWidth = 3; g.beginPath(); g.arc(a, b, 27, 0, 7); g.stroke(); } }
    g.strokeStyle = relevo ? '#303030' : '#9c8c72'; g.lineWidth = 1.6; g.strokeRect(-64, -64, 128, 128); g.restore(); }
  if (!relevo) g.fillStyle = 'rgba(222,208,182,.3)'; g.fillRect(0, 0, w, w); gastar(g, w, w, .14);
}, relevo);
const piso = desenhoPiso(false), pisoR = desenhoPiso(true); for (const p of [piso, pisoR]) p.wrapS = p.wrapT = T.RepeatWrapping;

// parede pintada em dois tons, com sombra nos cantos e no rodapé
function pintura(largura, barra = '#3f6a5d', fundo = '#eadfca') {
  return tex(1024, 512, (g, w, h) => { const y = v => h - v / ALT * h;
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = barra; g.fillRect(0, y(LISTRA), w, h);
    gastar(g, w, h, .07);
    const s = (x0, y0, x1, y1, a) => { const d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, `rgba(30,16,8,${a})`); d.addColorStop(1, 'rgba(30,16,8,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }, m = w / largura;
    s(0, 0, .9 * m, 0, .32); s(w, 0, w - .9 * m, 0, .32); s(0, 0, 0, h * .2, .3); s(0, h, 0, h * .82, .35); });
}
// placa com o nome da igreja em letras de metal, com espessura
export function letreiro(nome, largura) {
  const h = .62, t = tex(1024, Math.round(1024 * h / largura), (g, w, hh) => { let s = hh * .74; do { g.font = `800 ${s}px "Baloo 2", sans-serif`; s -= 2; } while (g.measureText(nome).width > w * .96 && s > 10); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(nome, w / 2, hh * .54); }), G = new T.Group();
  for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.PlaneGeometry(largura, h), new T.MeshStandardMaterial({ map: t, alphaTest: .35, alphaToCoverage: true, color: i === 6 ? '#d9b36a' : '#7c5a28', metalness: .9, roughness: i === 6 ? .32 : .5 })); m.position.z = .02 + i * .006; m.castShadow = i === 6; m.receiveShadow = true; G.add(m); } return G;
}

// clima: dia, noite (vigília) ou jovem (luzes coloridas)
const CLIMA = {
  dia:   { alto: '#5d93c4', baixo: '#f6dfbb', sol: '#ffdca6', k: 6, teto: 1.1, ct: '#ffe2b8', amb: .5, env: 1, janela: '#ffeccb', lamp: 1.6, cor: [0, 0], expo: 1.15, feixe: .05, luz: [1.05, 1, .93], som: [.95, .99, 1.07], sat: 1.12 },
  noite: { alto: '#060b1c', baixo: '#1c2b4d', sol: '#7e9fe6', k: 1.6, teto: 1.25, ct: '#ffb970', amb: .22, env: .4, janela: '#33508c', lamp: 5, cor: [9, 9], luzes: ['#ffb066', '#ffb066'], expo: 1.1, feixe: .03, luz: [1.08, .99, .88], som: [.9, .97, 1.16], sat: 1.08 },
  jovem: { alto: '#140c2c', baixo: '#3a2358', sol: '#8f7be0', k: .8, teto: .7, ct: '#ffc2a0', amb: .16, env: .3, janela: '#5a3a92', lamp: 3, cor: [13, 11], luzes: ['#a04bff', '#ff7a2e'], expo: 1.12, feixe: .03, luz: [1.06, .98, 1], som: [.98, .93, 1.15], sat: 1.2 },
};
const rb = reboco.clone(); rb.repeat.set(5, 2.5); rb.needsUpdate = true; // relevo das paredes, usado por todas as salas
CLIMA.rua = { ...CLIMA.dia, alto: '#4f8fca', baixo: '#e9dcc4', sol: '#ffe6bd', k: 4.6, teto: 0, amb: 1.15, env: .75, expo: 1.02, feixe: 0, luz: [1.04, 1, .96] };
const MODERNO = { dia: { teto: 1.15, amb: .6, cor: [5, 5], raio: .07, expo: 1.2 }, noite: { raio: .2, cor: [11, 11], amb: .3 }, jovem: { raio: .3, cor: [16, 14], amb: .4, teto: 1.1 } };
const reflexo = {}; let climaAtual = 'dia';
export function clima(n = 'dia') {
  climaAtual = n; const mo = moderno && n !== 'rua', c = mo ? { ...CLIMA[n], ...MODERNO[n], luzes: n === 'jovem' ? CLIMA.jovem.luzes : [luzPalco, '#ffe2c0'] } : CLIMA[n], u = ceu.material.uniforms; u.alto.value.set(c.alto); u.baixo.value.set(c.baixo); u.corSol.value.set(c.sol); cena.fog.color.set(c.baixo).lerp(new T.Color(c.alto), .3);
  sol.color.set(c.sol); sol.intensity = c.k * (nivel ? 1 : .28); teto.color.set(c.ct); teto.intensity = c.teto; amb.intensity = c.amb; coloridas.forEach((l, i) => { l.intensity = c.cor[i]; if (c.luzes) l.color.set(c.luzes[i]); });
  raioMat.opacity = c.raio || 0; cena.environment = reflexo[n + mo] ||= reflexos(render, { janela: c.janela, lampada: c.ct, parede: mo ? '#4a4a50' : n === 'dia' || n === 'rua' ? '#d9c6a2' : '#6b5948', chao: n === 'dia' || n === 'rua' ? '#a08a6c' : '#40352c' }); cena.environmentIntensity = c.env; render.toneMappingExposure = c.expo;
  lampMat.color.set(c.ct).multiplyScalar(c.lamp); feixeMat.opacity = c.feixe; feixeMat.color.set(c.sol); pos.u.luz.value.set(...c.luz); pos.u.som.value.set(...c.som); pos.u.sat.value = c.sat;
}
const lampMat = new T.MeshBasicMaterial(), feixeMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });

let linhaTela = '', nomeTela = '', sala, P, porta, forro, grupoItens = new T.Group(); cena.add(grupoItens);
// some quando a câmera está do lado de fora, para não tapar o personagem
export const portaVisivel = () => { porta.visible = camera.position.z < P.z; };
export const plantaAtual = () => P;
export const malhas = new Map(); // item -> malha
export const altura = z => P.alt ? P.alt(z) : (z < P.palcoZ ? P.palcoY : 0);

// janelas ao longo das paredes laterais: [centro z, meia largura, base, topo, em arco]
function janelas(s) { const arco = s.espaco !== 'sala', n = arco ? 4 : 3, l = []; for (let i = 0; i < n; i++) l.push([-P.z + 2.1 + i * (P.z * 2 - 4.6) / (n - 1), arco ? .5 : .62, 1.25, arco ? 2.35 : 2.65, arco]); return l; }
function contorno([z, m, y0, y1, arco], d = 0) { const p = []; p.push([z - m - d, y0 - d], [z + m + d, y0 - d]); if (arco) for (let i = 0; i <= 12; i++) p.push([z + Math.cos(i / 12 * Math.PI) * (m + d), y1 + Math.sin(i / 12 * Math.PI) * (m + d)]); else p.push([z + m + d, y1 + d], [z - m - d, y1 + d]); return p.map(a => new T.Vector2(...a)); }

const CANTINA = { x: 4, z: 5, palcoZ: -99, palcoY: 0 };
// placa nas cores da igreja, com símbolo e nome em relevo
export function placaDaMarca(nome, m, largura) {
  const c = CORES[m.cor], h = .78, G = new T.Group(), t = tex(1024, Math.round(1024 * h / largura), (g, w, hh) => deitada(g, m, nome, w, hh, '#fff'));
  const base = unir([[B(largura + .12, h, .05, .02), c.fundo, 0, 0, .03, 0, 0, 0, [.55, .1, 0]]]); G.add(base);
  for (let i = 0; i < 5; i++) { const q = new T.Mesh(new T.PlaneGeometry(largura, h), new T.MeshStandardMaterial({ map: t, alphaTest: .35, alphaToCoverage: true, color: i === 4 ? c.tinta : new T.Color(c.tinta).multiplyScalar(.6), roughness: .45, metalness: .1 })); q.position.z = .058 + i * .005; q.receiveShadow = true; G.add(q); } return G;
}
export const nomeNaParede = (s, max, k) => { const m = valida(s.marca), l = Math.min(max, 1.1 + s.igreja.length * k); return m ? placaDaMarca(s.igreja, m, Math.min(max, l + .5)) : letreiro(s.igreja, l); };
let marcaTela = null; export const marcaNaTela = m => { marcaTela = valida(m); };
export const refazerSombra = teto_;
function tirarSala() { if (sala) { const fixas = new Set([piso, pisoR, reboco, rb, lampMat, feixeMat, cimento, brilho, raioMat]); sala.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m && !fixas.has(m) && m.map) { for (const t of [m.map, m.bumpMap]) if (t && !fixas.has(t)) t.dispose(); m.dispose(); } }); cena.remove(sala); } }
function rumoDoSol(x, y, z) { SOL.set(x, y, z).normalize(); ceu.material.uniforms.sol.value.copy(SOL); }
// troca a sala por um lugar ao ar livre: G é a cena pronta, planta diz os limites e a altura do chão
export function montarFora(G, planta_) {
  tirarSala(); P = planta_; sala = G; cena.add(G); forro = null; porta = new T.Object3D(); malhas.forEach(limpar); malhas.clear(); grupoItens.clear(); rumoDoSol(.5, .62, .6);
  cena.fog.near = 24; cena.fog.far = 85; const R = P.sombra; Object.assign(sol.shadow.camera, { left: -R, right: R, top: R * .8, bottom: -R * .8, near: 1, far: 80 }); sol.shadow.camera.updateProjectionMatrix(); sol.target.position.set(0, 0, P.meio); sol.position.copy(SOL).multiplyScalar(40); sol.position.z += P.meio; clima('rua'); teto_();
}
// ---------- ambiente moderno: paredes escuras, painel de LED, ripas de madeira e luzes de palco ----------
let trelica = null; // some quando fica entre a câmera e quem ela mostra
export function vigiarLuzes(c, a) { if (!trelica) return; const k = (trelica.userData.z - c.z) / (a.z - c.z || 1e-3), y = c.y + (a.y - c.y) * k; trelica.visible = !((k > 0 && k < 1 && y > 2.5) || (c.y > 2.4 && Math.abs(c.z - trelica.userData.z) < .5)); }
let moderno = 0, paredao = null, luzPalco = '#ffb45e';
const ESCURO = { '#efe6d4': '#1b1c20', '#7a5030': '#1f2025', '#6d4223': '#17181b', '#9a6236': '#1d1e22', '#b57a48': '#2a2b30', '#c98d58': '#303238', '#35594f': '#141518', '#7a4a35': '#222328' };
const cimento = tex(1024, 1024, (g, w) => { g.fillStyle = '#8b8883'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const x = (i * 397) % w, y = (i * 211) % w, r = 40 + (i * 37) % 150, d = g.createRadialGradient(x, y, 0, x, y, r), k = i % 2 ? '255,250,240' : '30,28,26'; d.addColorStop(0, `rgba(${k},.05)`); d.addColorStop(1, `rgba(${k},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(40,38,36,.55)'; g.lineWidth = 3; g.strokeRect(0, 0, w, w); });
cimento.wrapS = cimento.wrapT = T.RepeatWrapping;
const brilho = new T.MeshBasicMaterial(), raioMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
function pulpitoModerno(luz) { brilho.color.set(luz).multiplyScalar(1.7); const g = unir([[B(.52, .05, .36), '#17181b', 0, .025, 0], [B(.3, .95, .12, .01), '#202126', 0, .52, 0], [B(.34, .95, .03), '#a8744a', 0, .52, .075, 0, 0, 0, [.5, 0, 1]], [B(.62, .035, .44), '#17181b', 0, 1.02, 0, .2], [B(.3, .012, .2), '#fbfaf3', 0, 1.05, .0, .2]]); const f = new T.Mesh(B(.02, .9, .008), brilho); f.position.set(0, .52, .095); g.add(f); return g; }
function palcoModerno(L, luz) {
  luzPalco = luz; brilho.color.set(luz).multiplyScalar(1.7); const G = new T.Group(), zf = -P.z, ripas = [], w = Math.min(L * .6, 6.4), h = 1.85, y = 1.94;
  for (let x = -P.x + .07; x < P.x; x += .115) if (Math.abs(x) > w / 2 + .1) ripas.push([B(.055, 3.2, .05), '#a8744a', x, 1.75, zf + .03, 0, 0, 0, [.55, 0, 1]]);
  sala.add(G); if (moderno > 2) ripas.push([B(w + .1, h + .1, .05), '#0c0d0f', 0, y, zf + .035]); if (moderno < 2) { G.add(unir(ripas)); return; } // moldura do painel; luzes só na segunda etapa
  const tr = [], pz = P.palcoZ + .15; for (const d of [0, .22]) tr.push([new T.CylinderGeometry(.022, .022, L, 8), '#2a2b30', 0, 3.14 - d, pz, 0, 0, Math.PI / 2, [.4, .8, 0]]); for (let x = -P.x + .2; x < P.x; x += .4) tr.push([new T.CylinderGeometry(.01, .01, .3, 5), '#2a2b30', x, 3.03, pz, 0, 0, .75, [.4, .8, 0]]);
  const n = 6, pos_ = [], cor = [], bocas = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * L * .8 / (n - 1), ax = x * .55, az = -P.z + 1.5, a = new T.Vector3(x, 2.84, pz), b = new T.Vector3(ax, P.palcoY + .02, az), d = b.clone().sub(a), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), d.clone().normalize());
    const e = new T.Euler().setFromQuaternion(q), k = new T.Color(i % 2 ? '#fff0da' : luz).multiplyScalar((i % 2 ? .5 : 1) * (Math.abs(x) < L * .2 ? .55 : 1)); tr.push([new T.CylinderGeometry(.06, .085, .2, 14), '#141518', x, 2.84, pz, e.x, e.y, e.z]); bocas.push([new T.CircleGeometry(.07, 14).rotateX(Math.PI / 2).translate(0, -.105, 0), '#fff', x, 2.84, pz, e.x, e.y, e.z]);
    for (let m = 0; m < 14; m++) { const u = m / 14 * 6.2832, v = (m + 1) / 14 * 6.2832, T0 = new T.Vector3(Math.cos(u) * .07, 0, Math.sin(u) * .07).applyQuaternion(q).add(a), T1 = new T.Vector3(Math.cos(v) * .07, 0, Math.sin(v) * .07).applyQuaternion(q).add(a), B0 = new T.Vector3(Math.cos(u) * .5, 0, Math.sin(u) * .5).applyQuaternion(q).add(b), B1 = new T.Vector3(Math.cos(v) * .5, 0, Math.sin(v) * .5).applyQuaternion(q).add(b); for (const [p, l] of [[T0, 1], [B0, 0], [T1, 1], [T1, 1], [B0, 0], [B1, 0]]) { pos_.push(p.x, Math.max(P.palcoY, p.y), p.z); cor.push(k.r * l, k.g * l, k.b * l); } } }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(pos_, 3)); rg.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); const ra = new T.Mesh(rg, raioMat); ra.renderOrder = 6; const bo = unir(bocas, brilho); bo.castShadow = false; trelica = new T.Group(); trelica.add(unir(tr), bo); trelica.userData.z = pz; G.add(unir(ripas), trelica, ra);
  for (const [a, b, d, x, yy, z] of [[L - .1, .03, .02, 0, P.palcoY - .05, P.palcoZ + .012], [.025, .025, P.z * 2 - 3.2, -P.x + .03, 3.3, 1.5], [.025, .025, P.z * 2 - 3.2, P.x - .03, 3.3, 1.5]]) { const f = new T.Mesh(B(a, b, d), brilho); f.position.set(x, yy, z); G.add(f); } // fitas de luz
  if (moderno < 3) return;
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const t = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx })); t.position.set(0, y, zf + .066); G.add(t); paredao = { c, tx };
}
export function montarSala(s, cantina = false) {
  tirarSala(); rumoDoSol(.83, .52, .2); moderno = !cantina && s.ambiente === 'moderno' ? s.moderno : 0; const mc = valida(s.marca), luz = mc ? CORES[mc.cor].luz : '#ffb45e'; paredao = trelica = null;
  const junta = (l, ...a) => unir(moderno ? l.map(([g, c, ...r]) => [g, ESCURO[c] || c, ...r]) : l, ...a); cena.fog.near = 14; cena.fog.far = 60; if (climaAtual === 'rua') climaAtual = 'dia';
  P = cantina ? CANTINA : planta(s); sala = new T.Group(); cena.add(sala); forro = new T.Group(); sala.add(forro);
  const L = P.x * 2, D = P.z * 2, std = o => new T.MeshStandardMaterial(o), poe = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0) => { const p = new T.Mesh(g, m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; sala.add(p); return p; };
  // chão
  const pisoG = new T.PlaneGeometry(L, D); pisoG.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? D : L) / 1.6; });
  poe(pisoG, moderno ? std({ map: cimento, roughness: .32 }) : std({ map: piso, bumpMap: pisoR, bumpScale: 1.2, roughness: .36, roughnessMap: null }), 0, 0, 0, -Math.PI / 2);
  poe(new T.PlaneGeometry(160, 160), std({ color: '#6f6252', roughness: 1, bumpMap: reboco }), 0, -.08, 0, -Math.PI / 2); poe(new T.PlaneGeometry(160, 2), std({ color: '#b3a792', roughness: .9 }), 0, -.05, P.z + 1.1, -Math.PI / 2); poe(new T.PlaneGeometry(160, 7), std({ color: '#3e3c3c', roughness: .95, bumpMap: reboco }), 0, -.06, P.z + 5.6, -Math.PI / 2);
  // paredes só têm o lado de dentro: a câmera enxerga através delas quando está fora, mas o sol não passa
  const parede = (largura, furos) => { const f = new T.Shape([[-largura / 2, 0], [largura / 2, 0], [largura / 2, ALT], [-largura / 2, ALT]].map(a => new T.Vector2(...a))); for (const c of furos) f.holes.push(new T.Path(c)); const g = new T.ShapeGeometry(f, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / largura + .5, p.getY(i) / ALT); return g; };
  const tinta = l => std({ map: moderno ? pintura(l, '#2b2d33', '#34363d') : pintura(l, cantina ? '#a8583a' : undefined), bumpMap: rb, bumpScale: .8, roughness: .8 });
  const J = janelas(cantina ? { espaco: 'sala' } : s), esp = (v, k) => v.map(([z, ...r]) => [z * k, ...r]);
  const par = [poe(parede(L, []), tinta(L), 0, 0, -P.z), poe(parede(D, esp(J, -1).map(j => contorno(j))), tinta(D), -P.x, 0, 0, 0, Math.PI / 2), poe(parede(D, J.map(j => contorno(j))), tinta(D), P.x, 0, 0, 0, -Math.PI / 2), poe(parede(L, [[[-1, .001], [1, .001], [1, 2.5], [-1, 2.5]].map(a => new T.Vector2(...a))]), tinta(L), 0, 0, P.z, 0, Math.PI)]; // a sombra vem de uma cópia sem pintura: a parede pintada prenderia a imagem da sala antiga na memória
  par.forEach(p => { const q = new T.Mesh(p.geometry, soSombra); q.castShadow = true; p.add(q); });
  // esquadrias, peitoris, rodapés e roda-meio
  const mol = [], br = '#efe6d4', R0 = [.5, 0, 0], caixa = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0, sp) => mol.push([B(w, h, d), c, x, y, z, rx, ry, rz, sp]);
  for (const l of [-1, 1]) for (const [z, m, y0, y1, arco] of J) { const x = l * (P.x + .05);
    for (const q of [-1, 1]) caixa(.16, y1 - y0, .05, br, x, (y0 + y1) / 2, z + q * m, 0, 0, 0, R0); caixa(.3, .045, m * 2 + .22, br, l * (P.x - .02), y0 - .02, z, 0, 0, 0, R0); if (!arco) caixa(.16, .05, m * 2 + .05, br, x, y1, z, 0, 0, 0, R0);
    if (arco) { for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI; caixa(.16, .05, m * .29, br, x, y1 + Math.sin(a) * m, z + Math.cos(a) * m, Math.PI / 2 - a, 0, 0, R0); } caixa(.03, m, .025, br, x, y1 + m / 2, z, 0, 0, 0, R0); }
    const nv = arco ? 1 : 3, nh = 3; for (let i = 1; i <= nv; i++) caixa(.03, y1 - y0, .025, br, x, (y0 + y1) / 2, z - m + i * 2 * m / (nv + 1), 0, 0, 0, R0); for (let i = 1; i <= (arco ? nh : nh - 1); i++) caixa(.03, .025, m * 2, br, x, y0 + i * (y1 - y0) / nh, z, 0, 0, 0, R0); }
  for (const l of [-1, 1]) { caixa(.035, .13, D, br, l * (P.x - .015), .065, 0, 0, 0, 0, R0); caixa(.045, .06, D, '#7a5030', l * (P.x - .018), LISTRA, 0); caixa(P.x - 1, .13, .035, br, l * (1 + (P.x - 1) / 2), .065, P.z - .015, 0, 0, 0, R0); caixa(P.x - 1, .06, .045, '#7a5030', l * (1 + (P.x - 1) / 2), LISTRA, P.z - .018); caixa(.12, 2.56, .16, '#7a5030', l * 1.02, 1.28, P.z - .03); }
  caixa(L, .06, .045, '#7a5030', 0, LISTRA, -P.z + .018); caixa(2.2, .12, .17, '#7a5030', 0, 2.55, P.z - .03); caixa(1.5, .025, .8, '#7a4a35', 0, .012, P.z - .62);
  sala.add(junta(mol));
  // porta de enrolar recolhida
  const rolo = junta([[new T.CylinderGeometry(.17, .17, 1.94, 20), '#a8b0b5', 0, 2.35, P.z - .12, 0, 0, Math.PI / 2], ...Array.from({ length: 4 }, (_, i) => [B(1.94, .05, .02), '#a8b0b5', 0, 2.2 - i * .052, P.z - .02])]); sala.add(rolo); porta = rolo;
  // palco de tábuas
  if (!cantina) { const tab = [], nt = Math.round(L / .2); for (let i = 0; i < nt; i++) tab.push([B(L / nt - .004, .05, 2.86, .006), i % 3 ? '#b57a48' : '#c98d58', -P.x + (i + .5) * L / nt, P.palcoY - .025, -P.z + 1.43]); tab.push([B(L, P.palcoY - .05, .05), '#6d4223', 0, (P.palcoY - .05) / 2, P.palcoZ - .05], [B(L, .055, .07), '#6d4223', 0, P.palcoY - .027, P.palcoZ - .03]); sala.add(junta(tab)); }
  // forro de madeira, vigas e luminárias
  const tb = [], nf = Math.round(D / .32); for (let i = 0; i < nf; i++) tb.push([new T.PlaneGeometry(L, D / nf - .012).rotateX(Math.PI / 2), i % 4 ? '#9a6236' : '#7a5030', 0, ALT, -P.z + (i + .5) * D / nf]); tb.push([new T.PlaneGeometry(L, D).rotateX(Math.PI / 2), '#22160d', 0, ALT + .012, 0]); const vigas = [], lus = [], fios = [], linhas = P.z > 9 ? 5 : P.z > 6.5 ? 4 : 3;
  for (let i = 0; i < linhas; i++) { const z = -P.z + 2.6 + i * (D - 4.6) / (linhas - 1); vigas.push([B(L, .2, .13), '#6d4223', 0, ALT - .1, z - .9]); for (const x of [-P.x * .5, P.x * .5]) { fios.push([new T.CylinderGeometry(.006, .006, .5, 5), '#22252b', x, ALT - .25, z], [new T.CylinderGeometry(.05, .2, .16, 24, 1, true), '#35594f', x, ALT - .56, z, 0, 0, 0, [.35, .3, 0]], [new T.CylinderGeometry(.05, .05, .05, 16), '#c9a45a', x, ALT - .47, z]); lus.push([new T.SphereGeometry(.07, 14, 10), '#fff', x, ALT - .6, z]); } }
  forro.add(junta(vigas), junta(tb), junta(fios, duplo)); const lu = junta(lus, lampMat); forro.add(lu); forro.traverse(o => { o.castShadow = false; });
  const tampa = poe(new T.PlaneGeometry(L + .4, D + .4), soSombra, 0, ALT + .05, 0, Math.PI / 2); tampa.castShadow = true; tampa.receiveShadow = false;
  const le = cantina ? letreiro('Cantina', 2.6) : nomeNaParede(s, L * .74, .24); le.position.set(0, moderno === 2 ? 2.2 : 2.72, -P.z); if (moderno < 3) sala.add(le);
  if (!cantina) { const pu = moderno ? pulpitoModerno(luz) : pulpito(); pu.position.set(0, P.palcoY, P.pulpito.z); const me = mesa(); me.position.set(P.mesa.x + .3, 0, P.mesa.z); const ar = armario(); ar.position.set(P.armario.x - .2, 0, P.armario.z); sala.add(pu, me, ar); }
  // fora: verde e muro que aparecem pelas janelas
  const verde = [], mu = []; for (const l of [-1, 1]) { mu.push([new T.BoxGeometry(.2, 2, D + 16), l < 0 ? '#b98d6a' : '#c9b08a', l * (P.x + 6.5), .9, 0, 0, 0, 0, [.95, 0, 0]]); for (let i = 0; i < 9; i++) { const a = i * 2.4 + l, r = .7 + (i % 3) * .35; verde.push([new T.IcosahedronGeometry(r, 2), i % 2 ? '#3f6b3a' : '#557d42', l * (P.x + 4.6 + Math.sin(a) * .9), (i % 3) * .9 + .5, -P.z + i * D / 8, a, a, 0, [.95, 0, 7]]); } } const fora = junta([...verde, ...mu]); fora.castShadow = false; sala.add(fora);
  // feixes de luz que entram pela janela do lado do sol
  const fp = [], fc = []; for (const [z, m, y0, y1] of J) for (let i = 0; i < 5; i++) { const q = z - m * .8 + i * m * .4, c = (y, d) => [P.x - SOL.x / SOL.y * d, y - d, q - SOL.z / SOL.y * d], A = c(y0, 0), E = c(y1, 0), a = c(y0, y0), b = c(y1, y1), v = [[A, 1], [a, 0], [E, 1], [E, 1], [a, 0], [b, 0]]; for (const [p, k] of v) { fp.push(...p); fc.push(k, k, k); } }
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); const fe = new T.Mesh(fg, feixeMat); fe.renderOrder = 5; sala.add(fe); sala.add(poeira(170, P.x, ALT, P.z));
  const R = Math.hypot(P.x, P.z) + 1.2; Object.assign(sol.shadow.camera, { left: -R, right: R, top: R * .75, bottom: -R * .75, near: 1, far: 44 }); sol.shadow.camera.updateProjectionMatrix(); sol.position.copy(SOL).multiplyScalar(20).setY(SOL.y * 20 + 1); sol.target.position.set(0, 1, 0);
  Object.assign(teto.shadow.camera, { left: -P.z - 2.5, right: P.z + 2.5, top: P.z + 2.5, bottom: -P.z - 2.5, near: .02, far: 5 }); teto.shadow.camera.updateProjectionMatrix(); teto.position.set(-.03, ALT - .15, -.02); teto.target.position.set(0, 0, 0);
  if (moderno) palcoModerno(L, luz); coloridas.forEach((l, i) => l.position.set((i ? 1 : -1) * P.x * .7, 2.9, cantina ? 0 : P.palcoZ + .4)); clima(climaAtual);
  nomeTela = s.igreja; linhaTela ||= s.igreja; malhas.forEach(limpar); malhas.clear(); grupoItens.clear(); if (!cantina) s.itens.forEach(porItem); if (paredao) telas(linhaTela); teto_();
}
export function porItem(i) { const m = MOVEIS[i.t](); m.userData.item = i; malhas.set(i, m); grupoItens.add(m); mover(i); if (m.userData.tela) telas(linhaTela); return m; }
// um móvel alto some enquanto estiver entre a câmera e a pessoa
export function sumirNaFrente(t, a, b) { for (const [i, m] of malhas) if (i.t === t) { let v = true; if (a) { const dx = b.x - a.x, dz = b.z - a.z, k = Math.max(0, Math.min(1, ((i.x - a.x) * dx + (i.z - a.z) * dz) / (dx * dx + dz * dz || 1))); v = Math.hypot(a.x + dx * k - i.x, a.z + dz * k - i.z) > 1; } m.visible = v; } }
export const mostrarItem = (i, v) => { const m = malhas.get(i); if (m) m.visible = v; };
export function trocarItem(i) { const m = malhas.get(i); if (m) { m.removeFromParent(); limpar(m); malhas.delete(i); porItem(i); } }
export function mover(i) { const m = malhas.get(i); if (m) { m.position.set(i.x, altura(i.z), i.z); m.rotation.y = -i.r * Math.PI / 2; teto_(); } }
export function tirarItem(i) { const m = malhas.get(i); if (m) { m.removeFromParent(); limpar(m); teto_(); } malhas.delete(i); }

// chão verde/vermelho que mostra onde o móvel vai ficar
const base = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#35c26b', transparent: true, opacity: .55, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.visible = false; cena.add(base);
export function marcar(i, ok) { base.visible = !!i; if (!i) return; const c = caixaDe(i); base.scale.set(c.w + .12, c.d + .12, 1); base.position.set(c.x, altura(c.z) + .035, c.z); base.material.color.set(ok ? '#35c26b' : '#e5352b'); }

// seta que aponta o objetivo
export const seta = unir([[new T.ConeGeometry(.17, .32, 4), '#e2552b', 0, 0, 0, Math.PI]], new T.MeshBasicMaterial({ vertexColors: true })); seta.castShadow = false; seta.visible = false; cena.add(seta);

const ray = new T.Raycaster(), pt = new T.Vector2(), chao = new T.Plane(new T.Vector3(0, 1, 0), 0), alvo = new T.Vector3();
function mirar(x, y) { const r = render.domElement.getBoundingClientRect(); pt.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); ray.setFromCamera(pt, camera); }
export function pontoNoChao(x, y) { mirar(x, y); return ray.ray.intersectPlane(chao, alvo); }
export function itemEm(x, y) { mirar(x, y); let o = ray.intersectObjects(grupoItens.children, true)[0]?.object; while (o && !o.userData.item) o = o.parent; return o?.userData.item; }

export function telas(linha) {
  linhaTela = linha; const mc = marcaTela && CORES[marcaTela.cor];
  for (const t of [...[...malhas.values()].map(m => m.userData.tela), paredao]) { if (!t) continue; const g = t.c.getContext('2d'), H = 310, W = H * t.c.width / t.c.height, h = g.createLinearGradient(0, 0, W, H); g.setTransform(t.c.height / H, 0, 0, t.c.height / H, 0, 0); h.addColorStop(0, mc ? mc.fundo : '#14544f'); h.addColorStop(1, mc ? mc.fundo : '#2f9a8c'); g.fillStyle = h; g.fillRect(0, 0, W, H); t.tx.needsUpdate = true; const largo = W > 520;
    if (largo) { g.globalAlpha = .1; g.fillStyle = mc ? mc.tinta : '#fff'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * (.1 + i * .2), H); g.lineTo(W * (.02 + i * .24), 0); g.lineTo(W * (.1 + i * .24), 0); g.fill(); } g.globalAlpha = 1; }
    if (mc) { if (linha === nomeTela) { largo ? (g.save(), g.translate(W * .07, H * .06), deitada(g, marcaTela, linha, W * .86, H * .5, mc.tinta), g.restore()) : empilhada(g, marcaTela, linha, W, H, mc.tinta); continue; } g.globalAlpha = .9; simbolo(g, marcaTela.simbolo, W - 64, 250, 46, mc.tinta); g.globalAlpha = 1; }
    const f = largo ? (linha === nomeTela ? 74 : 62) : 44, meio = largo ? 118 : 170; g.fillStyle = mc ? mc.tinta : '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `700 ${f}px "Baloo 2", sans-serif`; const ls = ['']; for (const p of linha.split(' ')) { if (g.measureText(ls.at(-1) + p).width > W * .86) ls.push(''); ls[ls.length - 1] += p + ' '; } ls.forEach((l, i) => g.fillText(l.trim(), W / 2, meio + (i - (ls.length - 1) / 2) * f * 1.22)); }
}
export const fracoes = i => ITENS[i.t];
