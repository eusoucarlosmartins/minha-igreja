// Cena 3D: sala, móveis, luz e câmera.
import * as T from '../vendor/three.js';
import { planta, caixaDe } from './regras.js';
import { ITENS } from './dados.js';
import { MOVEIS, pulpito, mesa, armario, unir } from './modelos.js';

export { T };
export const cena = new T.Scene();
cena.background = new T.Color('#f0b98a'); cena.fog = new T.Fog('#f0b98a', 20, 46);
export const camera = new T.PerspectiveCamera(55, 1, .1, 80);
export let render;
export function iniciar(tela) {
  render = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true; render.shadowMap.type = T.PCFShadowMap;
}
const ceu = new T.HemisphereLight('#fff6e6', '#d6b594', 2.5); cena.add(ceu);
const sol = new T.DirectionalLight('#ffe6bd', 1.9); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; cena.add(sol, sol.target);

const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
// ladrilho hidráulico
const piso = tex(256, 256, (g, w) => {
  g.fillStyle = '#f1e6cf'; g.fillRect(0, 0, w, w);
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.save(); g.translate(x * 128 + 64, y * 128 + 64);
    g.fillStyle = '#a9c4b4'; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(26, -34, 0, -54); g.quadraticCurveTo(-26, -34, 0, -12); g.fill(); }
    g.fillStyle = '#d9a184'; g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.rotate(-Math.PI / 4);
    for (const [a, b] of [[-64, -64], [64, -64], [-64, 64], [64, 64]]) { g.beginPath(); g.arc(a, b, 20, 0, 7); g.fill(); }
    g.strokeStyle = '#e0d4ba'; g.lineWidth = 2; g.strokeRect(-64, -64, 128, 128); g.restore(); }
});
piso.wrapS = piso.wrapT = T.RepeatWrapping;
const ALT = 3.1;
function parede(larg, nome, cobogo) {
  return tex(1024, Math.round(1024 * ALT / larg), (g, w, h) => {
    const m = w / larg; // pixels por metro
    g.fillStyle = '#f4cf7c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f7a72'; g.fillRect(0, h - 1.15 * m, w, 1.15 * m); g.fillStyle = '#fff4d6'; g.fillRect(0, h - 1.2 * m, w, .05 * m);
    g.fillStyle = '#14544f'; g.fillRect(0, h - .12 * m, w, .12 * m);
    if (cobogo) for (let c = 1; c < larg - 1; c += 3) { const q = .32 * m, x0 = (c + .3) * m, y0 = h - 2.5 * m;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = x0 + i * q, y = y0 + j * q; g.fillStyle = '#e8ddc6'; g.fillRect(x, y, q, q); g.fillStyle = '#fbd9a5'; g.beginPath(); g.arc(x + q / 2, y + q / 2, q * .38, 0, 7); g.fill(); g.fillStyle = '#e8ddc6'; g.beginPath(); g.arc(x + q / 2, y + q / 2, q * .15, 0, 7); g.fill(); } }
    if (nome) { g.textAlign = 'center'; g.textBaseline = 'middle'; let s = .58 * m; do { g.font = `800 ${s}px "Baloo 2", sans-serif`; s -= 2; } while (g.measureText(nome).width > w * .86 && s > 12);
      const y = h - 2.45 * m; g.fillStyle = '#c04a26'; g.fillText(nome, w / 2 + 3, y + 4); g.fillStyle = '#14544f'; g.fillText(nome, w / 2, y); }
  });
}

// clima: dia, noite (vigília) ou jovem (luzes coloridas)
const CLIMA = { dia: ['#f0b98a', '#fff6e6', 2.5, '#ffe6bd', 1.9], noite: ['#1c2547', '#8ea3e6', 1.15, '#ffc476', 1.1], jovem: ['#3a2150', '#c59bff', 1.5, '#ff9a6b', 1.6] };
export function clima(n = 'dia') { const c = CLIMA[n]; cena.background.set(c[0]); cena.fog.color.set(c[0]); ceu.color.set(c[1]); ceu.intensity = c[2]; sol.color.set(c[3]); sol.intensity = c[4]; }

let sala, P, porta, grupoItens = new T.Group(); cena.add(grupoItens);
// some quando a câmera está do lado de fora, para não tapar o personagem
export const portaVisivel = () => { porta.visible = camera.position.z < P.z; };
export const plantaAtual = () => P;
export const malhas = new Map(); // item -> malha
export const altura = z => (z < P.palcoZ ? P.palcoY : 0);

export function montarSala(s) {
  if (sala) { sala.traverse(o => { o.geometry?.dispose(); if (o.material?.map && o.material.map !== piso) o.material.map.dispose(); }); cena.remove(sala); }
  P = planta(s.espaco); sala = new T.Group(); cena.add(sala);
  const L = P.x * 2, D = P.z * 2, lam = o => new T.MeshLambertMaterial(o);
  const plano = (w, h, m, x, y, z, rx, ry) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; sala.add(p); return p; };
  const pp = piso.clone(); pp.repeat.set(L / 1.6, D / 1.6); pp.needsUpdate = true;
  plano(L, D, lam({ map: pp }), 0, 0, 0, -Math.PI / 2, 0);
  plano(120, 120, lam({ color: '#b98d70' }), 0, -.06, 0, -Math.PI / 2, 0);
  plano(120, 2, lam({ color: '#d8c6ad' }), 0, -.03, P.z + 1.05, -Math.PI / 2, 0);
  plano(120, 6, lam({ color: '#6b6462' }), 0, -.04, P.z + 5, -Math.PI / 2, 0);
  // paredes só têm o lado de dentro: a câmera enxerga através delas quando está fora
  plano(L, ALT, lam({ map: parede(L, s.igreja) }), 0, ALT / 2, -P.z, 0, 0);
  plano(D, ALT, lam({ map: parede(D, '', true) }), -P.x, ALT / 2, 0, 0, Math.PI / 2);
  plano(D, ALT, lam({ map: parede(D, '', true) }), P.x, ALT / 2, 0, 0, -Math.PI / 2);
  const lado = P.x - 1, tl = parede(lado);
  for (const d of [-1, 1]) plano(lado, ALT, lam({ map: tl }), d * (1 + lado / 2), ALT / 2, P.z, 0, Math.PI);
  plano(2, .7, lam({ color: '#f4cf7c' }), 0, ALT - .35, P.z, 0, Math.PI);
  const rolo = unir([[new T.CylinderGeometry(.19, .19, 2, 14), '#a8b0b5', 0, 2.3, P.z - .1, 0, 0, Math.PI / 2], [new T.BoxGeometry(.06, 2.4, .08), '#7c868c', -1, 1.2, P.z - .02], [new T.BoxGeometry(.06, 2.4, .08), '#7c868c', 1, 1.2, P.z - .02], [new T.BoxGeometry(1.5, .02, .7), '#7a4a35', 0, .012, P.z - .6]]); sala.add(rolo); porta = rolo;
  sala.add(unir([[new T.BoxGeometry(L, P.palcoY, 2.9), (x, y) => (y > P.palcoY / 2 - .01 ? '#b57a48' : '#7d4d2b'), 0, P.palcoY / 2, -P.z + 1.45]]));
  const pu = pulpito(); pu.position.set(0, P.palcoY, P.pulpito.z); const me = mesa(); me.position.set(P.mesa.x + .3, 0, P.mesa.z); const ar = armario(); ar.position.set(P.armario.x - .2, 0, P.armario.z); sala.add(pu, me, ar);
  // varal de lâmpadas
  const fio = []; for (let i = 0; i <= 12; i++) { const k = i / 12, y = 2.95 - Math.sin(k * Math.PI) * .3; for (const z of [-P.z * .35, P.z * .35]) fio.push([new T.SphereGeometry(.055, 8, 6), '#fff6d0', -P.x + k * L, y, z]); }
  const lamp = unir(fio, new T.MeshBasicMaterial({ vertexColors: true })); lamp.castShadow = lamp.receiveShadow = false; sala.add(lamp);
  const R = Math.max(P.x, P.z) + 2; Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 40 }); sol.shadow.camera.updateProjectionMatrix(); sol.position.set(5, 13, 6);
  malhas.clear(); grupoItens.clear(); s.itens.forEach(porItem);
}
export function porItem(i) { const m = MOVEIS[i.t](); m.userData.item = i; malhas.set(i, m); grupoItens.add(m); mover(i); return m; }
export function mover(i) { const m = malhas.get(i); if (m) { m.position.set(i.x, altura(i.z), i.z); m.rotation.y = -i.r * Math.PI / 2; } }
export function tirarItem(i) { const m = malhas.get(i); if (m) { m.removeFromParent(); m.traverse(o => o.geometry?.dispose()); } malhas.delete(i); }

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
  for (const m of malhas.values()) { const t = m.userData.tela; if (!t) continue; const g = t.c.getContext('2d'), h = g.createLinearGradient(0, 0, 512, 310); h.addColorStop(0, '#14544f'); h.addColorStop(1, '#2f9a8c'); g.fillStyle = h; g.fillRect(0, 0, 512, 310);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 44px "Baloo 2", sans-serif'; const pal = linha.split(' '), ls = ['']; for (const p of pal) { if (g.measureText(ls.at(-1) + p).width > 440) ls.push(''); ls[ls.length - 1] += p + ' '; } ls.forEach((l, i) => g.fillText(l.trim(), 256, 170 + (i - (ls.length - 1) / 2) * 54)); t.tx.needsUpdate = true; }
}
export const fracoes = i => ITENS[i.t];
