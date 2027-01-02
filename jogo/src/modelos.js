// Modelos feitos por código: peças simples, unidas em uma malha por objeto para rodar leve no celular.
import * as T from '../vendor/three.js';
import { materia, supDe } from './visual.js';
import { estampa } from './estampas.js';
import { PRODUTOS } from './lojinha.js';
import { ROUPAS } from './dados.js';
export { Pessoa, aparencia, vestir, camisetasDoPovo } from './gente.js';

const mat = materia(), folhas = materia({ side: T.DoubleSide });
const cor = new T.Color(), v = new T.Vector3();

// peça: [geometria, cor ou função(x,y,z), x,y,z, rx,ry,rz]
export function unir(pecas, material = mat) {
  const pos = [], nor = [], cols = [], sups = [], pls = []; let sorte = 1;
  for (const [g0, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sp] of pecas) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    const p0 = g.attributes.position.array.slice();
    // o veio da madeira corre no lado mais comprido da peça
    g.computeBoundingBox(); g.boundingBox.getSize(v); const e = v.x > v.y && v.x > v.z ? 0 : v.z > v.y ? 2 : 1, sorteado = (sorte = (sorte * 7.13 + 1.7) % 9);
    for (let i = 0; i < p0.length; i += 3) { const a = p0[i], b = p0[i + 1], d = p0[i + 2]; e === 0 ? pls.push(b + sorteado, a + sorteado, d) : e === 2 ? pls.push(a + sorteado, d + sorteado, b) : pls.push(a + sorteado, b + sorteado, d); }
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 9) {
      if (typeof c === 'function') { v.set((p0[i] + p0[i + 3] + p0[i + 6]) / 3, (p0[i + 1] + p0[i + 4] + p0[i + 7]) / 3, (p0[i + 2] + p0[i + 5] + p0[i + 8]) / 3); cor.set(c(v.x, v.y, v.z)); } else cor.set(c);
      const q = sp || supDe(typeof c === 'function' ? c(v.x, v.y, v.z) : c); for (let k = 0; k < 3; k++) { cols.push(cor.r, cor.g, cor.b); sups.push(q[0], q[1], q[2]); }
    }
    for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
    g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  g.setAttribute('sup', new T.Float32BufferAttribute(sups, 3)); g.setAttribute('pl', new T.Float32BufferAttribute(pls, 3));
  const m = new T.Mesh(g, material); m.castShadow = true; m.receiveShadow = true;
  return m;
}
// caixa com quinas arredondadas: é na quina que a luz aparece
export function B(w, h, d, r = Math.min(.014, w / 3, h / 3, d / 3)) {
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)].map((c, k) => { const s = Math.sign(c), i = s * (H[k] - r); return [i, Math.abs(c) > .4 ? s * r : 0]; }), l = Math.hypot(...a.map(x => x[1])) || 1; p.setXYZ(i, ...a.map(x => x[0] + x[1] / l * r)); n.setXYZ(i, ...a.map(x => x[1] / l)); }
  return g;
}
// contorno liso a partir de pontos, com espessura
const forma = (pts, e) => { const s = new T.Shape(); s.setFromPoints(new T.SplineCurve([...pts, pts[0]].map(a => new T.Vector2(...a))).getPoints(48)); return new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -e / 2); };
const C = (r1, r2, h, n = 14) => new T.CylinderGeometry(r1, r2, h, n);
const S = (r, a = 14, b = 10, ...q) => new T.SphereGeometry(r, a, b, ...q);
const K = (r, l) => new T.CapsuleGeometry(r, l, 4, 10);
const madeira = '#9a6236', escura = '#6d4223', metal = '#2c2f36', claro = '#c9ced6';

let vitrine = {}; export const arrumarVitrine = e => { vitrine = e || {}; };
export const MOVEIS = {
  plastica: () => unir([[B(.44, .04, .42), '#fbfbf7', 0, .44, 0], [B(.42, .1, .03), '#fbfbf7', 0, .84, .22, .12], [B(.05, .42, .03), '#eef0ec', -.18, .64, .2, .12], [B(.05, .42, .03), '#eef0ec', .18, .64, .2, .12], [B(.05, .36, .03), '#eef0ec', 0, .64, .2, .12],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [B(.05, .44, .05), '#e6e9e4', a * .18, .22, b * .17])]),
  estofada: () => unir([[new T.CapsuleGeometry(.05, .38, 3, 8), '#c8472f', 0, .45, -.16, 0, 0, 1.57], [B(.46, .09, .42), '#c8472f', 0, .45, .02], [B(.46, .46, .07), '#b53d27', 0, .76, .24, .1],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [C(.018, .018, .42, 6), metal, a * .2, .21, b * .18])]),
  microfone: () => unir([[C(.15, .17, .03), metal, 0, .015, 0], [C(.013, .013, 1.3, 6), metal, 0, .66, 0], [C(.012, .012, .3, 6), metal, 0, 1.33, -.1, .9], [S(.05, 10, 8), claro, 0, 1.43, -.24]]),
  violao: () => { const c = [[0, -.24], [.13, -.22], [.19, -.11], [.16, 0], [.115, .07], [.135, .15], [.12, .225], [0, .25], [-.12, .225], [-.135, .15], [-.115, .07], [-.16, 0], [-.19, -.11], [-.13, -.22]], i = -.14;
    return unir([[C(.012, .012, .5, 8), metal, 0, .3, .14, i], ...[-1, 1].map(l => [C(.011, .011, .42, 8), metal, l * .12, .16, .03, -.9, 0, l * .3]), [B(.26, .03, .05), metal, 0, .25, .0], [forma(c, .085), '#d9913f', 0, .52, .03, i], [C(.045, .045, .004, 22), '#15171b', 0, .6, -.03, 1.57 + i], [new T.TorusGeometry(.05, .006, 6, 24), '#3a2314', 0, .6, -.031, i], [B(.11, .02, .012), '#3a2314', 0, .42, -.008, i], [B(.046, .6, .022), '#3a2314', 0, .95, .035, i], [B(.07, .15, .018), '#6d4223', 0, 1.3, .09, i - .15], ...[-1, 1].flatMap(l => [0, 1, 2].map(k => [C(.006, .006, .02, 6), claro, l * .042, 1.25 + k * .045, .084 + k * .008, 0, 0, 1.57])), ...[-2, -1, 0, 1, 2].map(k => [B(.0014, .84, .0014), claro, k * .007, .84, .0, i])]); },
  violaoNaMao: () => { const c = [[0, -.24], [.13, -.22], [.19, -.11], [.16, 0], [.115, .07], [.135, .15], [.12, .225], [0, .25], [-.12, .225], [-.135, .15], [-.115, .07], [-.16, 0], [-.19, -.11], [-.13, -.22]];
    return unir([[forma(c, .085), '#d9913f', 0, 0, .0425], [C(.045, .045, .004, 22), '#15171b', 0, .07, -.046, 1.57], [B(.11, .02, .012), '#3a2314', 0, -.1, -.048], [B(.046, .5, .022), '#3a2314', 0, .42, -.03], [B(.07, .15, .018), '#6d4223', 0, .74, -.02], ...[-1, 1].flatMap(l => [0, 1, 2].map(k => [C(.006, .006, .02, 6), claro, l * .042, .7 + k * .045, -.02, 0, 0, 1.57])), ...[-2, -1, 0, 1, 2].map(k => [B(.0014, .8, .0014), claro, k * .007, .3, -.052])]); },
  // o que a pessoa acabou de comprar, na mão
  compra: id => unir([[B(...({ caneca: [.08, .09, .08, .01], bone: [.17, .1, .2, .04] }[id] || [.05, .2, .15, .008])), ROUPAS[id]?.a || { biblia: '#241a17', livro: '#b5532f', caneca: '#f4efe4', bone: '#22335c' }[id], .03, -.34, -.02]]),
  baqueta: () => unir([[C(.009, .012, .36, 6), '#dcb37c', 0, 0, -.13, 1.57]]),
  caixa: () => unir([[C(.012, .012, 1, 6), metal, 0, .5, 0], ...[0, 2.1, 4.2].map(a => [C(.01, .01, .5, 5), metal, Math.sin(a) * .13, .19, Math.cos(a) * .13, Math.cos(a) * -.75, 0, Math.sin(a) * .75]), [B(.38, .6, .34), '#23262c', 0, 1.3, 0], [C(.13, .13, .02, 20), '#4a4f59', 0, 1.2, .175, 1.57], [C(.05, .05, .025, 14), '#8e96a3', 0, 1.2, .18, 1.57], [B(.22, .1, .02), '#4a4f59', 0, 1.47, .172]]),
  teclado: () => unir([[B(1.1, .09, .32), '#22252b', 0, .88, 0], [B(.98, .02, .16), '#f7f7f2', 0, .935, -.06], ...Array.from({ length: 12 }, (_, i) => [B(.03, .03, .09), '#15171b', -.44 + i * .08, .945, -.03]), [B(.05, 1.02, .05), metal, 0, .44, 0, 0, 0, .95], [B(.05, 1.02, .05), metal, 0, .44, 0, 0, 0, -.95]]),
  bateria: () => unir([[C(.3, .3, .4, 22), '#b32e35', 0, .31, .1, 1.57], [C(.305, .305, .02, 22), '#f4f1e6', 0, .31, .31, 1.57], [C(.17, .17, .2, 18), '#b32e35', -.22, .78, .05, -.2], [C(.172, .172, .01, 18), '#f4f1e6', -.24, .885, .03, -.2], [C(.17, .17, .2, 18), '#b32e35', .22, .78, .05, -.2], [C(.172, .172, .01, 18), '#f4f1e6', .24, .885, .03, -.2],
    ...[[.3, .31, .1, 0], [.3, .31, -.1, 0]].map(([r, y, z]) => [new T.TorusGeometry(r + .004, .012, 6, 28), claro, 0, y, z + .1]), ...Array.from({ length: 8 }, (_, i) => [C(.007, .007, .34, 5), claro, Math.cos(i * .785) * .315, .31 + Math.sin(i * .785) * .315, .1, 1.57]),
    ...[[-.22, .78, .05], [.22, .78, .05]].flatMap(([x, y, z]) => [-.1, .1].map(h => [new T.TorusGeometry(.173, .008, 6, 24), claro, x, y + h, z - h * .2, 1.37])), [new T.TorusGeometry(.203, .008, 6, 24), claro, .5, .52, -.25, 1.57], [new T.TorusGeometry(.172, .008, 6, 24), claro, -.45, .64, -.25, 1.57],
    [C(.2, .2, .32, 18), '#b32e35', .5, .36, -.25], [C(.202, .202, .01, 18), '#f4f1e6', .5, .525, -.25], [C(.17, .17, .12, 18), claro, -.45, .58, -.25], [C(.172, .172, .01, 18), '#f4f1e6', -.45, .645, -.25], [C(.012, .012, .55, 6), metal, -.45, .27, -.25],
    [C(.24, .24, .012, 20), '#e0b04a', -.62, 1.15, .2, .2], [C(.012, .012, 1.1, 6), metal, -.62, .56, .2], [C(.26, .26, .012, 20), '#e0b04a', .62, 1.2, .2, .2], [C(.012, .012, 1.15, 6), metal, .62, .58, .2], [C(.15, .15, .08), '#23262c', 0, .5, -.45], [C(.02, .02, .48, 6), metal, 0, .24, -.45]]),
  refletor: () => { const g = unir([[C(.02, .02, 2, 6), metal, 0, 1, 0], [C(.18, .2, .03), metal, 0, .015, 0], [C(.1, .14, .26, 14), '#23262c', 0, 2.05, .05, 1.9]]);
    const l = new T.Mesh(new T.CircleGeometry(.12, 16), new T.MeshBasicMaterial({ color: '#ffe9a8' })); l.position.set(0, 2.01, .19); l.rotation.x = .33; g.add(l); return g; },
  cafe: () => unir([[B(1.15, .04, .55), '#f7efe0', 0, .76, 0], [B(1.17, .22, .57), '#d9543a', 0, .66, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [B(.05, .74, .05), escura, a * .5, .37, b * .22]),
    [C(.09, .1, .3), '#c9ced6', -.36, .93, 0], [C(.05, .09, .07), '#23262c', -.36, 1.1, 0], ...[0, 1, 2, 3].map(i => [C(.035, .028, .07, 10), '#ffffff', -.12 + (i % 2) * .1, .815, -.08 + (i >> 1) * .13]), [C(.19, .17, .03, 18), '#ffffff', .32, .795, 0], [C(.15, .15, .09, 18), '#e2a85a', .32, .85, 0], [C(.05, .05, .1, 12), '#b97a35', .32, .852, 0]]),
  ventilador: () => { const g = unir([[C(.18, .2, .04), metal, 0, .02, 0], [C(.018, .018, 1.2, 6), metal, 0, .62, 0], [S(.08, 10, 8), metal, 0, 1.3, .03]]);
    const a = unir([...[0, 1, 2].map(i => [B(.11, .26, .01), '#7fc4c0', Math.sin(i * 2.094) * .15, Math.cos(i * 2.094) * .15, 0, 0, 0, -i * 2.094]), [new T.TorusGeometry(.3, .012, 6, 24), claro], [C(.04, .04, .05), claro, 0, 0, 0, 1.57]]); a.position.set(0, 1.3, -.1); g.add(a); g.userData.gira = a; return g; },
  planta: () => { const f = []; for (let i = 0; i < 22; i++) { const a = i * 2.4, ab = .25 + (i % 5) * .19, c = .55 + (i % 3) * .14, g = new T.PlaneGeometry(.15, c, 4, 7), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getY(k) / c + .5, x = p.getX(k) * Math.sin(Math.min(1, u * 1.02 + .04) * Math.PI) ** .7; p.setXYZ(k, x, c * u * Math.cos(ab * u), c * u * Math.sin(ab * u * 1.5) - Math.abs(x) * .35); } g.computeVertexNormals(); f.push([g, i % 2 ? '#3f8f4c' : '#2f7a40', Math.sin(a) * .03, .34, Math.cos(a) * .03, 0, a, 0], [C(.005, .006, .1, 5), '#2f7a40', Math.sin(a) * .03, .33, Math.cos(a) * .03]); }
    const m = unir([[C(.19, .14, .34, 24), '#c2622f', 0, .17, 0], [new T.TorusGeometry(.19, .018, 8, 28), '#d0713b', 0, .335, 0, 1.57], [C(.175, .175, .01, 20), '#2b1c14', 0, .33, 0]]), v = unir(f, folhas); m.add(v); return m; },
  tapete: () => unir([[B(1.36, .015, 2.36), '#8f2f33', 0, .012, 0], [B(1.16, .016, 2.16), '#e3b96a', 0, .014, 0], [B(1.06, .017, 2.06), '#a83b3a', 0, .016, 0], ...[-.7, 0, .7].map(z => [B(.4, .018, .4), '#e3b96a', 0, .018, z, 0, .785])]),
  // balcão com painel: mostra só o que há em estoque
  lojinha: () => {
    const q = id => vitrine[id] || 0, L = [[B(1.56, .05, .5), madeira, 0, .92, .04], [B(1.5, .86, .44), '#1f5a52', 0, .46, .04], [B(1.52, .06, .46), escura, 0, .03, .04], [B(1.56, 1.5, .04), escura, 0, 1.67, -.27], [B(1.5, 1.44, .02), '#e8dcc2', 0, 1.67, -.245]], artes = [];
    const cam = Object.keys(PRODUTOS).filter(id => ROUPAS[id] && q(id)).slice(0, 6), duas = cam.length > 3, k = duas ? 1.2 : 1.32, linhas = duas ? [cam.slice(0, 3), cam.slice(3)] : [cam]; // tamanho de camiseta de verdade, em até duas fileiras
    linhas.forEach((l, j) => L.push([C(.012, .012, 1.44, 8), metal, 0, (duas ? [2.06, 1.44][j] : 1.78) + .2 * k + .03, -.19, 0, 0, 1.57]));
    cam.forEach((id, i) => { const r = ROUPAS[id], j = duas ? Math.floor(i / 3) : 0, x = (i % 3 - (linhas[j].length - 1) / 2) * .5, y = duas ? [2.06, 1.44][j] : 1.78, z = -.19, m = a => a.map(([u, v]) => [u * k, v * k]);
      const s = new T.Shape(m([[-.07, .2], [-.19, .13], [-.15, .04], [-.115, .07], [-.115, -.22], [.115, -.22], [.115, .07], [.15, .04], [.19, .13], [.07, .2], [.03, .175], [-.03, .175]]).map(a => new T.Vector2(...a)));
      L.push([new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), r.a, x, y, z], [new T.TorusGeometry(.02, .004, 5, 12), metal, x, y + .2 * k + .012, z + .01]);
      artes.push([r, x, y - .03 * k, z + .029, .21 * k]);
      for (let n = 0; n < Math.min(4, Math.ceil(q(id) / 5)); n++) L.push([B(.2, .03, .2, .012), r.a, -.64 + i * .135 + (i > 2 ? .01 : 0), .96 + n * .032, -.06]); });
    for (let n = 0; n < Math.min(4, Math.ceil(q('bone') / 3)); n++) { const x = -.62 + n * .2; L.push([new T.SphereGeometry(.082, 16, 8, 0, 6.283, 0, 1.57).scale(1, .95, 1.12), n % 2 ? '#22335c' : '#1b1b1e', x, .947, .14], [C(.075, .075, .008, 18).scale(1, 1, .95), n % 2 ? '#22335c' : '#1b1b1e', x, .951, .215]); }
    for (let n = 0; n < Math.min(5, q('livro')); n++) L.push([B(.15, .028, .21, .004), ['#b5532f', '#c98a2e', '#2f6a62'][n % 3], .24, .96 + n * .03, .13, 0, n * .09 - .1]);
    for (let n = 0; n < Math.min(5, q('biblia')); n++) L.push([B(.14, .04, .2, .006), '#241a17', .43, .966 + n * .042, .13, 0, .08 - n * .07], [B(.13, .028, .196, .002), '#d8b457', .435, .966 + n * .042, .133, 0, .08 - n * .07]);
    for (let n = 0; n < Math.min(4, Math.ceil(q('caneca') / 3)); n++) { const x = .6 + (n % 2) * .11, z = .06 + (n >> 1) * .13; L.push([C(.036, .034, .09, 18), n % 2 ? '#f4efe4' : '#1f5a52', x, .99, z], [new T.TorusGeometry(.024, .006, 6, 14), n % 2 ? '#f4efe4' : '#1f5a52', x + .038, .99, z]); }
    const g = unir(L); for (const [r, x, y, z, l] of artes) { const a = new T.Mesh(new T.PlaneGeometry(l, l), estampa(r.arte, r.b)); a.position.set(x, y, z); g.add(a); } return g; },
  // cantinho das crianças: cercado baixo colorido, tapete, mesinha e brinquedos. O lado aberto é +z
  kids: () => { const c = ['#e2552b', '#f0b93a', '#3f8f4c', '#3f7fb5', '#8d5a97'], L = [[B(2.5, .02, 2), '#bfe0d4', 0, .012, 0]];
    for (let i = 0; i < 10; i++) L.push([B(.22, .78 + (i % 2) * .1, .05, .02), c[i % 5], -1.125 + i * .25, .41 + (i % 2) * .05, -.98]); for (const l of [-1, 1]) for (let i = 0; i < 7; i++) L.push([B(.05, .66 + (i % 2) * .08, .22, .02), c[(i + 2) % 5], l * 1.24, .35 + (i % 2) * .04, -.86 + i * .25]);
    for (let i = 0; i < 12; i++) L.push([B(.38, .012, .38), c[(i * 2) % 5], -.95 + (i % 4) * .4, .026, -.6 + (i >> 2) * .4]);
    L.push([C(.34, .34, .04, 24), '#f4efe4', .62, .46, -.35], [C(.03, .03, .44, 8), '#f0b93a', .62, .23, -.35], [C(.2, .2, .03, 18), '#f0b93a', .62, .03, -.35]); for (const [x, z, k] of [[.15, -.3, 0], [.95, .15, 3]]) L.push([C(.14, .12, .26, 16), c[k], x, .15, z]);
    for (const [x, y, z, k] of [[-.9, .1, -.7, 0], [-.72, .1, -.72, 3], [-.81, .26, -.71, 1], [-.4, .1, .5, 2]]) L.push([B(.15, .15, .15, .02), c[k], x, y, z, 0, k * .3]); L.push([S(.13, 16, 12), c[0], -.85, .15, .2], [B(.2, .015, .15), '#fbfaf3', .58, .49, -.4, 0, .3], [C(.008, .008, .12, 6), c[3], .76, .49, -.28, 1.57, .5]);
    for (const x of [-.6, .6]) L.push([C(.022, .022, 1.75, 8), '#f4efe4', x, .88, -1.0]); L.push([B(1.34, .36, .04, .02), '#f4efe4', 0, 1.72, -1.0]); const g = unir(L);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const q = cv.getContext('2d'); q.font = '800 104px "Baloo 2", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; [...'KIDS'].forEach((l, i) => { q.fillStyle = c[i]; q.fillText(l, 130 + i * 84, 70); }); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
    const p = new T.Mesh(new T.PlaneGeometry(1.24, .31), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .7 })); p.position.set(0, 1.72, -.975); g.add(p); return g; },
  // bancada de transmissão virada para o altar (−z): câmera no tripé, telas e mesa de som
  midia: () => { const L = [[B(1.6, .04, .5), '#2b2d33', 0, .78, .18], [B(1.6, .5, .03), '#1d1f24', 0, .52, -.05], ...[-1, 1].map(l => [B(.05, .76, .46), '#1d1f24', l * .76, .38, .18]), [B(.5, .05, .36, .01), '#3a3d45', -.45, .825, .2]];
    for (let i = 0; i < 8; i++) L.push([B(.03, .012, .05), i % 3 ? '#d8dadd' : '#e2552b', -.64 + i * .054, .856, .1 + (i * 3 % 5) * .045]); for (const x of [.12, .56]) L.push([B(.4, .26, .025, .006), '#15171b', x, 1.02, .04], [C(.02, .05, .1, 10), '#15171b', x, .84, .05]);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; L.push([C(.014, .018, 1.2, 8), '#22252b', Math.cos(a) * .17, .6, -.24 + Math.sin(a) * .14, Math.sin(a) * .26, 0, -Math.cos(a) * -.28]); } L.push([C(.03, .03, .22, 10), '#22252b', 0, 1.25, -.24], [B(.13, .15, .26, .015), '#1a1c20', 0, 1.42, -.24], [C(.05, .058, .13, 18), '#101114', 0, 1.42, -.42, 1.57], [B(.1, .07, .012), '#15171b', .12, 1.46, -.2]);
    const g = unir(L); for (const [x, k] of [[.12, '#4fb3a5'], [.56, '#e8b64a']]) { const t = new T.Mesh(new T.PlaneGeometry(.37, .23), new T.MeshBasicMaterial({ color: k })); t.position.set(x, 1.02, .054); g.add(t); } const v = new T.Mesh(new T.SphereGeometry(.012, 8, 6), new T.MeshBasicMaterial({ color: '#ff3b2f' })); v.position.set(.03, 1.51, -.36); g.add(v); return g; },
  cruz: () => unir([[B(.5, .12, .34), escura, 0, .06, 0], [B(.13, 2, .1), madeira, 0, 1.1, 0], [B(.82, .13, .1), madeira, 0, 1.55, 0]]),
  telao: () => { const g = unir([[C(.018, .018, 2.3, 6), metal, 0, 1.15, -.08], [B(.7, .03, .05), metal, 0, .03, -.08], [B(.05, .03, .36), metal, 0, .03, 0], [B(1.76, 1.1, .03), '#22252b', 0, 1.75, -.03]]);
    const c = document.createElement('canvas'); c.width = 512; c.height = 310; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const t = new T.Mesh(new T.PlaneGeometry(1.66, 1), new T.MeshBasicMaterial({ map: tx })); t.position.set(0, 1.75, -.01); g.add(t); g.userData.tela = { c, tx }; return g; },
};

export function pulpito() { return unir([[B(.6, .07, .44), escura, 0, .035, 0], [B(.54, .05, .38), escura, 0, .095, 0], [B(.46, .88, .3), madeira, 0, .55, 0], ...[-1, 1].map(l => [B(.05, .88, .34), escura, l * .225, .55, 0]), [B(.34, .72, .015), '#b57a48', 0, .55, .155], [B(.38, .03, .03), escura, 0, .92, .16], [B(.38, .03, .03), escura, 0, .17, .16], [B(.035, .36, .018), '#c9a45a', 0, .58, .168], [B(.2, .035, .018), '#c9a45a', 0, .65, .168], [B(.66, .035, .48), escura, 0, 1.03, 0, .22], [B(.6, .03, .02), escura, 0, 1.0, .235, .22], [B(.16, .018, .24), '#fbfaf3', -.085, 1.075, -.01, .22, 0, .05], [B(.16, .018, .24), '#fbfaf3', .085, 1.075, -.01, .22, 0, -.05], [B(.36, .012, .26), '#3a2314', 0, 1.058, -.006, .22], [C(.006, .006, .3, 6), metal, .24, 1.17, -.05, -.5], [S(.018, 10, 8), '#15171b', .24, 1.3, -.12]]); }
export function mesa() { return unir([[B(.72, .05, 1.5), madeira, 0, .75, 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [B(.06, .74, .06), escura, a * .3, .37, b * .68]), [B(.25, .05, .33), '#7a1f2b', -.05, .8, -.1], [B(.3, .02, .22), '#fbfaf3', -.02, .785, .32, 0, .25], [C(.06, .08, .03), '#1f7a72', .2, .79, .55], [C(.012, .012, .35, 6), '#1f7a72', .2, .96, .55], [C(.05, .12, .13), '#e2552b', .15, 1.14, .55], [B(.05, .25, .18), '#3f6a98', .27, .9, -.5], [B(.05, .28, .18), '#e0a72e', .21, .92, -.5], [B(.05, .22, .18), '#b5402f', .15, .89, -.5]]); }
export function armario() { return unir([[B(.55, 1.9, 1.3), '#b57a48', 0, .97, 0], [B(.02, 1.7, .6), '#c98d58', .28, .98, -.32], [B(.02, 1.7, .6), '#c98d58', .28, .98, .32], [S(.03, 8, 6), '#e0b04a', .31, 1, -.06], [S(.03, 8, 6), '#e0b04a', .31, 1, .06], [B(.6, .06, 1.36), escura, 0, 1.94, 0]]); }

