// Modelos feitos por código: peças simples, unidas em uma malha por objeto para rodar leve no celular.
import * as T from '../vendor/three.js';

const mat = new T.MeshLambertMaterial({ vertexColors: true });
const matDois = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const cor = new T.Color(), v = new T.Vector3();

// peça: [geometria, cor ou função(x,y,z), x,y,z, rx,ry,rz]
export function unir(pecas, material = mat) {
  const pos = [], nor = [], cols = [];
  for (const [g0, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of pecas) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    const p0 = g.attributes.position.array.slice();
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 9) {
      if (typeof c === 'function') { v.set((p0[i] + p0[i + 3] + p0[i + 6]) / 3, (p0[i + 1] + p0[i + 4] + p0[i + 7]) / 3, (p0[i + 2] + p0[i + 5] + p0[i + 8]) / 3); cor.set(c(v.x, v.y, v.z)); } else cor.set(c);
      for (let k = 0; k < 3; k++) cols.push(cor.r, cor.g, cor.b);
    }
    for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const m = new T.Mesh(g, material); m.castShadow = true; m.receiveShadow = true;
  return m;
}
const B = (w, h, d) => new T.BoxGeometry(w, h, d);
const C = (r1, r2, h, n = 14) => new T.CylinderGeometry(r1, r2, h, n);
const S = (r, a = 14, b = 10, ...q) => new T.SphereGeometry(r, a, b, ...q);
const K = (r, l) => new T.CapsuleGeometry(r, l, 4, 10);
const madeira = '#9a6236', escura = '#6d4223', metal = '#2c2f36', claro = '#c9ced6';

export const MOVEIS = {
  plastica: () => unir([[B(.44, .04, .42), '#fbfbf7', 0, .44, 0], [B(.42, .1, .03), '#fbfbf7', 0, .84, .22, .12], [B(.05, .42, .03), '#eef0ec', -.18, .64, .2, .12], [B(.05, .42, .03), '#eef0ec', .18, .64, .2, .12], [B(.05, .36, .03), '#eef0ec', 0, .64, .2, .12],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [B(.05, .44, .05), '#e6e9e4', a * .18, .22, b * .17])]),
  estofada: () => unir([[new T.CapsuleGeometry(.05, .38, 3, 8), '#c8472f', 0, .45, -.16, 0, 0, 1.57], [B(.46, .09, .42), '#c8472f', 0, .45, .02], [B(.46, .46, .07), '#b53d27', 0, .76, .24, .1],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [C(.018, .018, .42, 6), metal, a * .2, .21, b * .18])]),
  microfone: () => unir([[C(.15, .17, .03), metal, 0, .015, 0], [C(.013, .013, 1.3, 6), metal, 0, .66, 0], [C(.012, .012, .3, 6), metal, 0, 1.33, -.1, .9], [S(.05, 10, 8), claro, 0, 1.43, -.24]]),
  violao: () => unir([[B(.3, .03, .26), metal, 0, .05, 0], [B(.03, .5, .03), metal, 0, .28, .1], [C(.19, .19, .09, 20), '#d9913f', 0, .34, -.02, 1.45], [C(.145, .145, .09, 20), '#d9913f', 0, .6, .02, 1.45], [C(.055, .055, .095, 14), '#3a2314', 0, .5, -.005, 1.45], [B(.05, .55, .03), escura, 0, .93, .04, -.12], [B(.08, .14, .03), '#3a2314', 0, 1.25, .08, -.12]]),
  caixa: () => unir([[C(.012, .012, 1, 6), metal, 0, .5, 0], ...[0, 2.1, 4.2].map(a => [C(.01, .01, .5, 5), metal, Math.sin(a) * .13, .19, Math.cos(a) * .13, Math.cos(a) * -.75, 0, Math.sin(a) * .75]), [B(.38, .6, .34), '#23262c', 0, 1.3, 0], [C(.13, .13, .02, 20), '#4a4f59', 0, 1.2, .175, 1.57], [C(.05, .05, .025, 14), '#8e96a3', 0, 1.2, .18, 1.57], [B(.22, .1, .02), '#4a4f59', 0, 1.47, .172]]),
  teclado: () => unir([[B(1.1, .09, .32), '#22252b', 0, .88, 0], [B(.98, .02, .16), '#f7f7f2', 0, .935, -.06], ...Array.from({ length: 12 }, (_, i) => [B(.03, .03, .09), '#15171b', -.44 + i * .08, .945, -.03]), [B(.05, 1.02, .05), metal, 0, .44, 0, 0, 0, .95], [B(.05, 1.02, .05), metal, 0, .44, 0, 0, 0, -.95]]),
  bateria: () => unir([[C(.3, .3, .4, 22), '#b32e35', 0, .31, .1, 1.57], [C(.305, .305, .02, 22), '#f4f1e6', 0, .31, .31, 1.57], [C(.17, .17, .2, 18), '#b32e35', -.22, .78, .05, -.2], [C(.172, .172, .01, 18), '#f4f1e6', -.24, .885, .03, -.2], [C(.17, .17, .2, 18), '#b32e35', .22, .78, .05, -.2], [C(.172, .172, .01, 18), '#f4f1e6', .24, .885, .03, -.2],
    [C(.2, .2, .32, 18), '#b32e35', .5, .36, -.25], [C(.202, .202, .01, 18), '#f4f1e6', .5, .525, -.25], [C(.17, .17, .12, 18), claro, -.45, .58, -.25], [C(.172, .172, .01, 18), '#f4f1e6', -.45, .645, -.25], [C(.012, .012, .55, 6), metal, -.45, .27, -.25],
    [C(.24, .24, .012, 20), '#e0b04a', -.62, 1.15, .2, .2], [C(.012, .012, 1.1, 6), metal, -.62, .56, .2], [C(.26, .26, .012, 20), '#e0b04a', .62, 1.2, .2, .2], [C(.012, .012, 1.15, 6), metal, .62, .58, .2], [C(.15, .15, .08), '#23262c', 0, .5, -.45], [C(.02, .02, .48, 6), metal, 0, .24, -.45]]),
  refletor: () => { const g = unir([[C(.02, .02, 2, 6), metal, 0, 1, 0], [C(.18, .2, .03), metal, 0, .015, 0], [C(.1, .14, .26, 14), '#23262c', 0, 2.05, .05, 1.9]]);
    const l = new T.Mesh(new T.CircleGeometry(.12, 16), new T.MeshBasicMaterial({ color: '#ffe9a8' })); l.position.set(0, 2.01, .19); l.rotation.x = .33; g.add(l); return g; },
  cafe: () => unir([[B(1.15, .04, .55), '#f7efe0', 0, .76, 0], [B(1.17, .22, .57), '#d9543a', 0, .66, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [B(.05, .74, .05), escura, a * .5, .37, b * .22]),
    [C(.09, .1, .3), '#c9ced6', -.36, .93, 0], [C(.05, .09, .07), '#23262c', -.36, 1.1, 0], ...[0, 1, 2, 3].map(i => [C(.035, .028, .07, 10), '#ffffff', -.12 + (i % 2) * .1, .815, -.08 + (i >> 1) * .13]), [C(.19, .17, .03, 18), '#ffffff', .32, .795, 0], [C(.15, .15, .09, 18), '#e2a85a', .32, .85, 0], [C(.05, .05, .1, 12), '#b97a35', .32, .852, 0]]),
  ventilador: () => { const g = unir([[C(.18, .2, .04), metal, 0, .02, 0], [C(.018, .018, 1.2, 6), metal, 0, .62, 0], [S(.08, 10, 8), metal, 0, 1.3, .03]]);
    const a = unir([...[0, 1, 2].map(i => [B(.11, .26, .01), '#7fc4c0', Math.sin(i * 2.094) * .15, Math.cos(i * 2.094) * .15, 0, 0, 0, -i * 2.094]), [new T.TorusGeometry(.3, .012, 6, 24), claro], [C(.04, .04, .05), claro, 0, 0, 0, 1.57]]); a.position.set(0, 1.3, -.1); g.add(a); g.userData.gira = a; return g; },
  planta: () => { const f = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, t = .5 + (i % 4) * .22; f.push([new T.ConeGeometry(.06, .5, 4), i % 2 ? '#3f8f4c' : '#2f7a40', Math.sin(a) * .17 * t * 1.6, .6 + .1 * (2 - t), Math.cos(a) * .17 * t * 1.6, Math.cos(a) * t, 0, -Math.sin(a) * t]); }
    return unir([[C(.19, .14, .32), '#c2622f', 0, .16, 0], [C(.21, .21, .05), '#d0713b', 0, .32, 0], ...f]); },
  tapete: () => unir([[B(1.36, .015, 2.36), '#8f2f33', 0, .012, 0], [B(1.16, .016, 2.16), '#e3b96a', 0, .014, 0], [B(1.06, .017, 2.06), '#a83b3a', 0, .016, 0], ...[-.7, 0, .7].map(z => [B(.4, .018, .4), '#e3b96a', 0, .018, z, 0, .785])]),
  cruz: () => unir([[B(.5, .12, .34), escura, 0, .06, 0], [B(.13, 2, .1), madeira, 0, 1.1, 0], [B(.82, .13, .1), madeira, 0, 1.55, 0]]),
  telao: () => { const g = unir([[C(.018, .018, 2.3, 6), metal, 0, 1.15, -.08], [B(.7, .03, .05), metal, 0, .03, -.08], [B(.05, .03, .36), metal, 0, .03, 0], [B(1.76, 1.1, .03), '#22252b', 0, 1.75, -.03]]);
    const c = document.createElement('canvas'); c.width = 512; c.height = 310; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const t = new T.Mesh(new T.PlaneGeometry(1.66, 1), new T.MeshBasicMaterial({ map: tx })); t.position.set(0, 1.75, -.01); g.add(t); g.userData.tela = { c, tx }; return g; },
};

export function pulpito() { return unir([[B(.5, .06, .36), escura, 0, .03, 0], [B(.4, .95, .28), madeira, 0, .53, 0], [B(.32, .7, .02), '#b57a48', 0, .55, .145], [B(.05, .42, .02), '#f4e2b8', 0, .56, .158], [B(.24, .05, .02), '#f4e2b8', 0, .64, .158], [B(.62, .05, .44), escura, 0, 1.03, 0, .22], [B(.34, .03, .24), '#fbfaf3', 0, 1.085, -.01, .22]]); }
export function mesa() { return unir([[B(.72, .05, 1.5), madeira, 0, .75, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [B(.06, .74, .06), escura, a * .3, .37, b * .68]), [B(.25, .05, .33), '#7a1f2b', -.05, .8, -.1], [B(.3, .02, .22), '#fbfaf3', -.02, .785, .32, 0, .25], [C(.06, .08, .03), '#1f7a72', .2, .79, .55], [C(.012, .012, .35, 6), '#1f7a72', .2, .96, .55], [C(.05, .12, .13), '#e2552b', .15, 1.14, .55], [B(.05, .25, .18), '#3f6a98', .27, .9, -.5], [B(.05, .28, .18), '#e0a72e', .21, .92, -.5], [B(.05, .22, .18), '#b5402f', .15, .89, -.5]]); }
export function armario() { return unir([[B(.55, 1.9, 1.3), '#b57a48', 0, .97, 0], [B(.02, 1.7, .6), '#c98d58', .28, .98, -.32], [B(.02, 1.7, .6), '#c98d58', .28, .98, .32], [S(.03, 8, 6), '#e0b04a', .31, 1, -.06], [S(.03, 8, 6), '#e0b04a', .31, 1, .06], [B(.6, .06, 1.36), escura, 0, 1.94, 0]]); }

// ---------- pessoas ----------
const PELES = ['#f0c8a4', '#dcab86', '#c98f68', '#a9714b', '#8a5a3b', '#6e452c', '#54331f'];
const CABELOS = ['#1b1412', '#1d1613', '#2e1d16', '#4a3020', '#8b5a32', '#9b9792'];
const TONS = ['#d9543a', '#1f7a72', '#e0a72e', '#4c78a8', '#8d5a97', '#f1ede2', '#3f8f4c', '#d98aa0', '#30415d'];
// mesma semente, mesma pessoa: quem serve é reconhecível de um culto para o outro
export function aparencia(semente = Math.floor(Math.random() * 1e6) + 1, mulher) {
  let n = semente; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, um = a => a[Math.floor(r() * a.length)]; r(); r();
  const fixa = mulher !== undefined; mulher ??= r() < .55; const crianca = !fixa && r() < .14;
  return { pele: um(PELES), corCabelo: um(CABELOS), cabelo: mulher ? um(['longo', 'crespo', 'coque']) : um(['curto', 'curto', 'crespo', 'careca']), escala: crianca ? .68 : .94 + r() * .1,
    roupa: mulher && r() < .6 ? { tipo: 'vestido', a: um(TONS), b: '#fff', calca: um(TONS) } : { tipo: um(['camisa', 'polo', 'polo', 'xadrez']), a: um(TONS), b: '#f0e6d2', calca: um(['#3b4250', '#2f4a6d', '#57493c', '#25232b']) } };
}

function troncoCor(r) {
  if (r.tipo === 'xadrez') return (x, y, z) => { const a = Math.floor((Math.atan2(x, -z) + 9) * 4) % 2, b = Math.floor((y + 9) * 14) % 2; return a && b ? r.b : a || b ? r.a : '#7a2a20'; };
  if (r.tipo === 'polo') return (x, y) => (y > .24 ? r.b : r.a);
  return r.a;
}

// faixa que acompanha a frente do tronco: abertura do paletó, gravata, botões
function faixa(larg, raio, y0, y1) { const pts = []; for (let i = 0; i <= 10; i++) { const y = y0 + (y1 - y0) * i / 10, d = Math.max(0, Math.abs(y) - .13); pts.push(new T.Vector2(Math.sqrt(Math.max(.0004, raio * raio - d * d)), y)); } return new T.LatheGeometry(pts, 4, Math.PI - larg / 2, larg); }
function frente(r) {
  if (r.tipo === 'terno') return [[faixa(.62, .189, -.1, .29), r.b, 0, 1, 0], [faixa(.2, .194, -.08, .27), r.c, 0, 1, 0]];
  if (r.tipo === 'jaqueta') return [[faixa(.62, .189, -.2, .29), r.b, 0, 1, 0]];
  if (r.tipo === 'camisa') return [[faixa(.14, .188, -.22, .29), r.b, 0, 1, 0]];
  return [];
}

export class Pessoa {
  constructor(ap) {
    this.g = new T.Group(); this.corpo = new T.Group(); this.g.add(this.corpo); this.g.scale.setScalar(ap.escala || 1);
    const sombra = new T.Mesh(new T.CircleGeometry(.27, 18), new T.MeshBasicMaterial({ color: '#1a2420', transparent: true, opacity: .25, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = .022; this.g.add(sombra); this.sombra = sombra;
    this.modo = 'parado'; this.fase = Math.random() * 9; this.ap = ap; this.montar(ap.roupa);
  }
  montar(r) {
    const ap = this.ap, s = ap.pele, h = ap.corCabelo;
    this.corpo.traverse(o => o.geometry?.dispose()); this.corpo.clear();
    const saia = r.tipo === 'vestido' || r.tipo === 'tunica' || r.tipo === 'noiva';
    const tr = new T.CapsuleGeometry(.185, .26, 8, 28);
    const t = unir([[tr, troncoCor(r), 0, 1.0, 0], ...frente(r), [C(.06, .07, .1, 10), s, 0, 1.33, 0], ...(saia ? [[C(.19, r.tipo === 'noiva' ? .46 : .3, r.tipo === 'vestido' ? .46 : .78, 20), r.a, 0, r.tipo === 'vestido' ? .66 : .5, 0]] : [[B(.3, .12, .2), r.calca, 0, .78, 0]]), ...(ap.cracha ? [[B(.13, .17, .02), ap.cracha, .0, 1.0, -.195], [B(.09, .05, .022), '#ffffff', 0, 1.02, -.197], [B(.018, .2, .02), ap.cracha, -.05, 1.17, -.165, -.3, 0, -.25], [B(.018, .2, .02), ap.cracha, .05, 1.17, -.165, -.3, 0, .25]] : [])]);
    const cab = [[S(.215, 20, 14), s, 0, .17, 0], [S(.026, 8, 6), '#201815', -.075, .18, -.2], [S(.026, 8, 6), '#201815', .075, .18, -.2], [S(.028, 8, 6), s, 0, .13, -.217], [new T.TorusGeometry(.055, .009, 5, 10, Math.PI), '#7c3b33', 0, .1, -.2, .2, 0, Math.PI], [S(.04, 8, 6), s, -.21, .16, 0], [S(.04, 8, 6), s, .21, .16, 0]];
    const calota = [S(.232, 20, 10, 0, Math.PI * 2, 0, 1.45), h, 0, .19, .025, .32];
    if (ap.cabelo !== 'careca') cab.push(calota);
    if (ap.cabelo === 'longo') cab.push([K(.15, .2), h, 0, .03, .12], [K(.055, .22), h, -.19, .04, .03], [K(.055, .22), h, .19, .04, .03]);
    if (ap.cabelo === 'crespo') for (let i = 0; i < 12; i++) { const a = i * 2.4, k = i / 12; cab.push([S(.1, 8, 6), h, Math.cos(a) * .19 * (1 - k * .6), .25 + k * .17, .05 + Math.sin(a) * .15 * (1 - k * .5)]); }
    if (ap.cabelo === 'coque') cab.push([S(.1, 10, 8), h, 0, .34, .17]);
    if (r.tipo === 'noiva') cab.push([S(.25, 18, 10, 0, Math.PI * 2, 0, 1.2), '#ffffff', 0, .2, .05, .5], [new T.CylinderGeometry(.2, .36, .75, 16, 1, true, -.9, 1.8), '#ffffff', 0, -.1, .1], [new T.TorusGeometry(.2, .02, 6, 20), '#f6c650', 0, .33, 0, 1.45]);
    this.cab = unir(cab, r.tipo === 'noiva' ? matDois : mat); this.cab.position.y = 1.36;
    const longa = r.tipo !== 'polo' && r.tipo !== 'vestido', x = [];
    const braco = l => { const o = new T.Group(); o.position.set(l * .225, 1.16, 0); o.add(unir([[K(.056, longa ? .3 : .1), r.tipo === 'xadrez' ? r.a : r.a, 0, longa ? -.18 : -.07, 0], [K(.045, .3), s, 0, -.24, 0], [S(.058, 8, 6), s, 0, -.45, 0]])); this.corpo.add(o); return o; };
    const perna = l => { const o = new T.Group(), b = new T.Group(); o.position.set(l * .088, .76, 0); const c = r.tipo === 'vestido' ? s : r.calca;
      o.add(unir([[K(.075, .26), c, 0, -.18, 0]])); b.position.y = -.37; b.add(unir([[K(.066, .22), c, 0, -.15, 0], [B(.12, .08, .25), r.sapato || (r.tipo === 'vestido' ? '#8c4a3a' : '#2b211c'), 0, -.345, -.045]])); o.add(b); this.corpo.add(o); return [o, b]; };
    this.bD = braco(1); this.bE = braco(-1); [this.pD, this.jD] = perna(1); [this.pE, this.jE] = perna(-1);
    this.corpo.add(t, this.cab); this.tronco = t;
  }
  anima(t, dt) {
    const f = t + this.fase, k = Math.min(1, dt * 12), m = this.modo;
    let aD = 0, aE = 0, j = 0, bD = Math.sin(f * 1.6) * .04, bE = -bD, zD = .1, zE = -.1, y = 0, cx = 0, cz = 0, rz = 0;
    if (m === 'andar') { const w = (this.passo = (this.passo || 0) + dt * (this.vel || 1.6) * 4.4), a = Math.sin(w); aD = a * .65; aE = -a * .65; bD = -a * .6; bE = a * .6; j = .25; y = Math.abs(Math.cos(w)) * .035; }
    if (m === 'sentado') { aD = aE = 1.5; j = 1.5; y = -.28; bD = bE = .62; cx = Math.sin(f * .7) * .05; }
    if (m === 'louvar') { const a = Math.sin(t * 4.2) * .5 + .5; rz = Math.sin(t * 2.1) * .05; y = a * .02; const alto = this.fase > 4.5; bD = bE = alto ? 2.6 + a * .15 : 1.25 + a * .25; zD = alto ? .35 : -.25; zE = -zD; cx = alto ? .15 : 0; }
    if (m === 'orar') { bD = bE = 1; zD = -.42; zE = .42; cx = -.38; }
    if (m === 'servir') { bD = 1.15; bE = 1.15; zD = -.2; zE = .2; cx = -.12; }
    if (m === 'orarSentado') { aD = aE = 1.5; j = 1.5; y = -.28; bD = bE = 1.1; zD = -.4; zE = .4; cx = -.42; }
    if (m === 'pregar') { bD = .9 + Math.sin(f * 2.3) * .5; bE = .55 + Math.sin(f * 1.7 + 2) * .4; cz = Math.sin(f * .9) * .25; y = Math.abs(Math.sin(f * 2.3)) * .01; }
    if (m === 'tocar') { bD = .95 + Math.sin(t * 8.4) * .13; bE = .95; zD = -.3; zE = .25; cx = -.2; rz = Math.sin(t * 2.1) * .03; }
    if (m === 'acenar') { bD = 2.7; zD = .2 + Math.sin(t * 11) * .3; }
    const q = (o, p, v) => { o[p] += (v - o[p]) * k; };
    q(this.pD.rotation, 'x', aD); q(this.pE.rotation, 'x', aE); q(this.jD.rotation, 'x', -(m === 'andar' ? Math.max(0, -aD) * 1.3 + .1 : j)); q(this.jE.rotation, 'x', -(m === 'andar' ? Math.max(0, -aE) * 1.3 + .1 : j));
    q(this.bD.rotation, 'x', bD); q(this.bE.rotation, 'x', bE); q(this.bD.rotation, 'z', zD); q(this.bE.rotation, 'z', zE);
    q(this.corpo.position, 'y', y); q(this.corpo.rotation, 'z', rz); q(this.cab.rotation, 'x', cx); q(this.cab.rotation, 'y', cz);
    this.sombra.visible = m !== 'sentado' && m !== 'orarSentado';
  }
  some() { this.g.removeFromParent(); this.g.traverse(o => o.geometry?.dispose()); }
}
